import {
  AISLE_LABELS,
  AISLE_ORDER,
  type Ingredient,
  type LunchboxDay,
  type Recipe,
  type ShoppingLine,
  type ShoppingList,
  type Unit,
  type WeekPlan,
} from '../types'
import { BREAD_PER_KITA_DAY, optionByIngredient } from './lunchbox'
import { addDays, recipeById, scaleFactor } from './planner'

function ceilToPack(qty: number, packSize?: number): number {
  if (!packSize || packSize <= 0) return Math.ceil(qty * 100) / 100
  return Math.ceil(qty / packSize) * packSize
}

function addNeed(
  acc: Map<string, { qty: number; unit: Unit; fromRecipes: Set<string> }>,
  ingredientId: string,
  qty: number,
  unit: Unit,
  source: string,
) {
  const prev = acc.get(ingredientId) ?? {
    qty: 0,
    unit,
    fromRecipes: new Set<string>(),
  }
  prev.qty += qty
  prev.fromRecipes.add(source)
  acc.set(ingredientId, prev)
}

export function buildShoppingList(
  plan: WeekPlan,
  recipes: Recipe[],
  ingredients: Ingredient[],
  pantryCovered: Record<string, number> = {},
  lunchboxes: LunchboxDay[] = [],
): ShoppingList {
  const byId = new Map(ingredients.map((i) => [i.id, i]))
  const acc = new Map<
    string,
    { qty: number; unit: Unit; fromRecipes: Set<string> }
  >()

  for (const slot of plan.slots) {
    if (slot.slot !== 'abend' || slot.kind !== 'recipe' || !slot.recipeId) continue
    const recipe = recipeById(recipes, slot.recipeId)
    if (!recipe) continue
    const factor = scaleFactor(recipe)

    for (const ri of recipe.ingredients) {
      if (ri.optional) continue
      addNeed(acc, ri.ingredientId, ri.qty * factor, ri.unit, recipe.title)
    }
  }

  const weekEnd = addDays(plan.weekStart, 6)
  for (const day of lunchboxes) {
    if (day.date < plan.weekStart || day.date > weekEnd) continue
    addNeed(
      acc,
      BREAD_PER_KITA_DAY.ingredientId,
      BREAD_PER_KITA_DAY.qty,
      BREAD_PER_KITA_DAY.unit,
      'Brotdose',
    )
    for (const slot of day.items) {
      if (slot.kind === 'extra') continue
      const opt = optionByIngredient(slot.ingredientId, slot.kind)
      if (!opt) continue
      addNeed(acc, opt.ingredientId, opt.qtyPerDay, opt.unit, 'Brotdose')
    }
  }

  const main: ShoppingLine[] = []

  for (const [ingredientId, row] of acc) {
    const ing = byId.get(ingredientId)
    if (!ing) continue
    const covered = pantryCovered[ingredientId] ?? 0
    const open = Math.max(0, row.qty - covered)
    if (open <= 0) continue

    main.push({
      ingredientId,
      name: ing.name,
      aisle: ing.aisle,
      qty: ceilToPack(open, ing.packSize),
      unit: ing.defaultUnit,
      fromRecipes: [...row.fromRecipes],
      coveredByPantry: covered,
    })
  }

  main.sort((a, b) => {
    const ai = AISLE_ORDER.indexOf(a.aisle)
    const bi = AISLE_ORDER.indexOf(b.aisle)
    if (ai !== bi) return ai - bi
    return a.name.localeCompare(b.name, 'de')
  })

  return {
    weekStart: plan.weekStart,
    main,
    freshTopUp: [],
    checked: [],
  }
}

export function formatShoppingShareText(list: ShoppingList): string {
  const week = new Date(list.weekStart + 'T12:00:00').toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
  })
  const lines: string[] = [`EINKAUF Woche ab ${week}`, '']

  let currentAisle = ''

  for (const line of list.main) {
    if (line.aisle !== currentAisle) {
      currentAisle = line.aisle
      lines.push(AISLE_LABELS[line.aisle].toUpperCase())
    }
    const qty =
      line.unit === 'stk' || line.unit === 'bund' || line.unit === 'dose'
        ? `${line.qty} ${line.unit === 'stk' ? 'Stk' : line.unit}`
        : `${formatQty(line.qty)} ${line.unit}`
    lines.push(`  [ ] ${line.name} ${qty}`)
  }

  if (list.main.length === 0) {
    lines.push('(Liste noch leer)')
  }

  return lines.join('\n')
}

function formatQty(n: number): string {
  if (Number.isInteger(n)) return String(n)
  return n.toFixed(n < 10 ? 1 : 0)
}

export function lineKey(line: ShoppingLine): string {
  return line.ingredientId
}
