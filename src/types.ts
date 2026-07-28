export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export type FoodItem = {
  id: string
  name: string
  slot: MealSlot
  xp: number
  tags: string[]
}

export type MealLog = {
  id: string
  foodId: string
  foodName: string
  slot: MealSlot
  xp: number
  loggedAt: string // ISO
  dayKey: string // YYYY-MM-DD local
}

export type GameState = {
  xp: number
  streak: number
  lastActiveDay: string | null
  logs: MealLog[]
  name: string
}

export type View = 'hub' | 'log' | 'trail'

export const MEAL_SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack']

export const SLOT_LABEL: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

export const DAILY_QUEST_SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner']
