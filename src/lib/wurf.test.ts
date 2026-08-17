import { describe, expect, it } from 'vitest'
import { createEmptyWeekPlan, setEveningRecipe } from './planner'
import { drawCandidates, inCooldown, isPickupDay, scoreRecipe } from './wurf'
import { DEFAULT_PREFS, type CookLog, type Ingredient, type Recipe } from '../types'
import recipesJson from '../data/recipes.json'
import ingredientsJson from '../data/ingredients.json'
import { mulberry32 } from './lunchbox'

const recipes = recipesJson as Recipe[]
const ingredients = ingredientsJson as Ingredient[]

const baseArgs = {
  date: '2026-08-03', // Monday cook, not pickup (Wed/Fri)
  plan: createEmptyWeekPlan('2026-08-03'),
  recipes,
  ingredients,
  prefs: DEFAULT_PREFS,
  cookLog: [] as CookLog[],
  filters: {},
  rng: mulberry32(42),
}

describe('pickup days', () => {
  it('defaults to Wed and Fri', () => {
    expect(isPickupDay('2026-08-05', DEFAULT_PREFS.pickupWeekdays)).toBe(true)
    expect(isPickupDay('2026-08-07', DEFAULT_PREFS.pickupWeekdays)).toBe(true)
    expect(isPickupDay('2026-08-03', DEFAULT_PREFS.pickupWeekdays)).toBe(false)
  })

  it('only scores schnell recipes on pickup days', () => {
    const dal = recipes.find((r) => r.id === 'linsen-dal')!
    const lachs = recipes.find((r) => r.id === 'lachs-ofen-kartoffel')!
    expect(dal.effort).not.toBe('schnell')
    expect(lachs.effort).toBe('schnell')
    const pickup = {
      ...baseArgs,
      date: '2026-08-05',
      rng: mulberry32(7),
    }
    expect(scoreRecipe(dal, pickup)).toBe(0)
    expect(scoreRecipe(lachs, pickup)).toBeGreaterThan(0)
  })
})

describe('cooldown', () => {
  it('blocks recipes cooked within 4 weeks', () => {
    expect(
      inCooldown('linsen-dal', [{ recipeId: 'linsen-dal', date: '2026-07-13' }], '2026-08-03'),
    ).toBe(true)
    expect(
      inCooldown('linsen-dal', [{ recipeId: 'linsen-dal', date: '2026-06-01' }], '2026-08-03'),
    ).toBe(false)
  })

  it('never-again scores zero', () => {
    const dal = recipes.find((r) => r.id === 'linsen-dal')!
    const score = scoreRecipe(dal, {
      ...baseArgs,
      prefs: { ...DEFAULT_PREFS, neverAgain: ['linsen-dal'] },
    })
    expect(score).toBe(0)
  })
})

describe('drawCandidates', () => {
  it('returns up to 3 distinct recipes', () => {
    const drawn = drawCandidates(3, recipes, {
      date: '2026-08-03',
      plan: createEmptyWeekPlan('2026-08-03'),
      ingredients,
      prefs: DEFAULT_PREFS,
      cookLog: [],
      filters: {},
      rng: mulberry32(99),
    })
    expect(drawn.length).toBe(3)
    expect(new Set(drawn.map((r) => r.id)).size).toBe(3)
  })

  it('excludes a recipe already on the week plan', () => {
    let plan = createEmptyWeekPlan('2026-08-03')
    plan = setEveningRecipe(plan, '2026-08-03', 'linsen-dal')
    const drawn = drawCandidates(6, recipes, {
      date: '2026-08-05',
      plan,
      ingredients,
      prefs: DEFAULT_PREFS,
      cookLog: [],
      filters: {},
      rng: mulberry32(3),
    })
    expect(drawn.map((r) => r.id)).not.toContain('linsen-dal')
  })
})
