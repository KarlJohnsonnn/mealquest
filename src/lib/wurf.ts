import constraintsJson from '../data/constraints.json'
import {
  COOLDOWN_WEEKS,
  type AppPrefs,
  type CookLog,
  type Ingredient,
  type Recipe,
  type WeekPlan,
  type WurfFilters,
} from '../types'
import { addDays, parseISODate, recipeById, weekdayMon0 } from './planner'

const PERISHABLE_IDS = new Set(['rucola', 'lachs'])

export function isPickupDay(iso: string, pickupWeekdays: number[]): boolean {
  return pickupWeekdays.includes(weekdayMon0(iso))
}

export function cooldownCutoff(fromIso: string, weeks = COOLDOWN_WEEKS): string {
  return addDays(fromIso, -(weeks * 7))
}

export function inCooldown(
  recipeId: string,
  cookLog: CookLog[],
  onDate: string,
): boolean {
  const cut = cooldownCutoff(onDate)
  return cookLog.some((e) => e.recipeId === recipeId && e.date >= cut && e.date <= onDate)
}

function weekRecipeIds(plan: WeekPlan): string[] {
  return plan.slots
    .filter((s) => s.slot === 'abend' && s.kind === 'recipe' && s.recipeId)
    .map((s) => s.recipeId as string)
}

function hasOilyFish(recipe: Recipe, ingredients: Ingredient[]): boolean {
  return recipe.ingredients.some((ri) => {
    const ing = ingredients.find((i) => i.id === ri.ingredientId)
    return ing?.tags?.includes('fish_oily')
  })
}

function hasLegume(recipe: Recipe, ingredients: Ingredient[]): boolean {
  return recipe.ingredients.some((ri) => {
    const ing = ingredients.find((i) => i.id === ri.ingredientId)
    return ing?.tags?.includes('legume')
  })
}

function hasFreshPerishable(recipe: Recipe): boolean {
  return recipe.ingredients.some((ri) => PERISHABLE_IDS.has(ri.ingredientId))
}

export function openWeekNeeds(
  plan: WeekPlan,
  recipes: Recipe[],
  ingredients: Ingredient[],
): { fish: boolean; legume: boolean } {
  const minFish = constraintsJson.weekly.oily_fish_portions.min
  const minLegume = constraintsJson.weekly.legume_portions.min
  let fish = 0
  let legume = 0
  for (const id of weekRecipeIds(plan)) {
    const r = recipeById(recipes, id)
    if (!r) continue
    if (hasOilyFish(r, ingredients)) fish += 1
    if (hasLegume(r, ingredients)) legume += 1
  }
  return { fish: fish < minFish, legume: legume < minLegume }
}

function weekdayAllowsRecipe(recipe: Recipe, date: string): boolean {
  const dow = weekdayMon0(date)
  if (recipe.leftoverQuality === 'schlecht' && dow !== 4) return false
  if (hasFreshPerishable(recipe) && dow > 2) return false
  return true
}

export function scoreRecipe(
  recipe: Recipe,
  args: {
    date: string
    plan: WeekPlan
    recipes: Recipe[]
    ingredients: Ingredient[]
    prefs: AppPrefs
    cookLog: CookLog[]
    filters: WurfFilters
    rng: () => number
  },
): number {
  const { date, plan, recipes, ingredients, prefs, cookLog, filters, rng } = args

  if (prefs.neverAgain.includes(recipe.id)) return 0
  if (inCooldown(recipe.id, cookLog, date)) return 0
  if (weekRecipeIds(plan).includes(recipe.id)) return 0
  if (!weekdayAllowsRecipe(recipe, date)) return 0

  if (filters.effort && recipe.effort !== filters.effort) return 0
  if (filters.vibe && !recipe.vibe.includes(filters.vibe)) return 0

  const pickup = isPickupDay(date, prefs.pickupWeekdays)
  if (pickup && recipe.effort !== 'schnell') return 0

  let score = 0.15 + rng()
  const needs = openWeekNeeds(plan, recipes, ingredients)
  if ((needs.fish && hasOilyFish(recipe, ingredients)) || (needs.legume && hasLegume(recipe, ingredients))) {
    score *= 1.6
  }
  if (pickup && recipe.effort === 'schnell') score *= 1.3
  const skips = prefs.skipCount[recipe.id] ?? 0
  if (skips >= 2) score *= 0.5
  return score
}

export function drawCandidates(
  count: number,
  recipes: Recipe[],
  args: {
    date: string
    plan: WeekPlan
    ingredients: Ingredient[]
    prefs: AppPrefs
    cookLog: CookLog[]
    filters: WurfFilters
    exclude?: string[]
    rng: () => number
  },
): Recipe[] {
  const exclude = new Set(args.exclude ?? [])
  const scored = recipes
    .filter((r) => r.mealSlot.includes('abend') && !exclude.has(r.id))
    .map((recipe) => ({
      recipe,
      score: scoreRecipe(recipe, {
        date: args.date,
        plan: args.plan,
        recipes,
        ingredients: args.ingredients,
        prefs: args.prefs,
        cookLog: args.cookLog,
        filters: args.filters,
        rng: args.rng,
      }),
    }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)

  const picked: Recipe[] = []
  for (const row of scored) {
    if (picked.length >= count) break
    picked.push(row.recipe)
  }
  return picked
}

export function bumpSkips(prefs: AppPrefs, recipeIds: string[]): AppPrefs {
  const skipCount = { ...prefs.skipCount }
  for (const id of recipeIds) {
    skipCount[id] = (skipCount[id] ?? 0) + 1
  }
  return { ...prefs, skipCount }
}

export function markNeverAgain(prefs: AppPrefs, recipeId: string): AppPrefs {
  if (prefs.neverAgain.includes(recipeId)) return prefs
  return { ...prefs, neverAgain: [...prefs.neverAgain, recipeId] }
}

export function appendCookLog(
  log: CookLog[],
  recipeId: string,
  date: string,
): CookLog[] {
  const withoutDup = log.filter((e) => !(e.recipeId === recipeId && e.date === date))
  return [...withoutDup, { recipeId, date }]
}

export function weekdayNameMon0(dow: number): string {
  const names = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
  return names[dow] ?? String(dow)
}

export function isoWeekdayLabel(iso: string): string {
  return parseISODate(iso).toLocaleDateString('de-DE', { weekday: 'long' })
}
