import { describe, expect, it } from 'vitest'
import { createEmptyWeekPlan, setEveningRecipe } from './planner'
import { buildShoppingList, formatShoppingShareText } from './shopping'
import { generateWeekLunchboxes } from './lunchbox'
import type { Ingredient, Recipe } from '../types'
import recipesJson from '../data/recipes.json'
import ingredientsJson from '../data/ingredients.json'

const recipes = recipesJson as Recipe[]
const ingredients = ingredientsJson as Ingredient[]

describe('createEmptyWeekPlan', () => {
  it('preloads exactly 3 bread dinners', () => {
    const plan = createEmptyWeekPlan('2026-08-03')
    const bread = plan.slots.filter((s) => s.slot === 'abend' && s.kind === 'brot')
    expect(bread).toHaveLength(3)
    expect(bread.map((b) => b.date)).toEqual([
      '2026-08-04',
      '2026-08-06',
      '2026-08-08',
    ])
  })

  it('derives parent lunches automatically', () => {
    const plan = createEmptyWeekPlan('2026-08-03', 'brot')
    const lunches = plan.slots.filter((s) => s.slot === 'mittag')
    expect(lunches).toHaveLength(7)
    expect(lunches.every((l) => l.autoDerived)).toBe(true)
    // Mon after prev Sunday bread → schnitten
    expect(lunches.find((l) => l.date === '2026-08-03')?.kind).toBe('schnitten')
    // Wed after Tue bread → schnitten
    expect(lunches.find((l) => l.date === '2026-08-05')?.kind).toBe('schnitten')
    // Tue after Mon cook (empty recipe still reste intent)
    expect(lunches.find((l) => l.date === '2026-08-04')?.kind).toBe('reste')
  })
})

describe('setEveningRecipe', () => {
  it('updates next-day lunch to reste', () => {
    let plan = createEmptyWeekPlan('2026-08-03')
    plan = setEveningRecipe(plan, '2026-08-03', 'lachs-ofen-kartoffel')
    const tueLunch = plan.slots.find(
      (s) => s.date === '2026-08-04' && s.slot === 'mittag',
    )
    expect(tueLunch?.kind).toBe('reste')
    expect(tueLunch?.autoDerived).toBe(true)
  })
})

describe('buildShoppingList', () => {
  it('scales to 4.5 portions and sorts by aisle', () => {
    let plan = createEmptyWeekPlan('2026-08-03')
    plan = setEveningRecipe(plan, '2026-08-03', 'lachs-ofen-kartoffel')
    const list = buildShoppingList(plan, recipes, ingredients)
    const lachs = list.main.find((l) => l.ingredientId === 'lachs')
    // recipe 350g @ 2.5 servings → ×1.8 = 630 → pack 250 → 750
    expect(lachs?.qty).toBe(750)
    const aisles = list.main.map((l) => l.aisle)
    const sorted = [...aisles].sort(
      (a, b) =>
        [
          'obst_gemuese',
          'kuehlregal',
          'fleisch_fisch',
          'trockenware',
          'konserven',
          'tiefkuehl',
          'backwaren',
          'gewuerze',
          'getraenke',
          'sonstiges',
        ].indexOf(a) -
        [
          'obst_gemuese',
          'kuehlregal',
          'fleisch_fisch',
          'trockenware',
          'konserven',
          'tiefkuehl',
          'backwaren',
          'gewuerze',
          'getraenke',
          'sonstiges',
        ].indexOf(b),
    )
    expect(aisles).toEqual(sorted)
  })

  it('formats share text in German', () => {
    let plan = createEmptyWeekPlan('2026-08-03')
    plan = setEveningRecipe(plan, '2026-08-03', 'linsen-dal')
    const list = buildShoppingList(plan, recipes, ingredients)
    const text = formatShoppingShareText(list)
    expect(text).toContain('EINKAUF Woche ab')
    expect(text).toContain('[ ]')
    expect(text).toMatch(/TROCKENWARE|OBST/)
  })

  it('includes lunchbox bread and produce for the week', () => {
    const plan = createEmptyWeekPlan('2026-08-03')
    const boxes = generateWeekLunchboxes('2026-08-03')
    const list = buildShoppingList(plan, recipes, ingredients, {}, boxes)
    const bread = list.main.find((l) => l.ingredientId === 'vollkornbrot')
    expect(bread).toBeTruthy()
    expect(bread?.fromRecipes).toContain('Brotdose')
    expect((bread?.qty ?? 0) >= 400).toBe(true)
  })
})

describe('bread → next lunch', () => {
  it('maps bread evening to schnitten lunch next day', () => {
    const plan = createEmptyWeekPlan('2026-08-03')
    const wed = plan.slots.find((s) => s.date === '2026-08-05' && s.slot === 'mittag')
    expect(wed?.kind).toBe('schnitten')
  })
})
