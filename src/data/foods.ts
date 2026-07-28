import type { FoodItem } from '../types'

export const FOODS: FoodItem[] = [
  { id: 'oats', name: 'Oats + berries', slot: 'breakfast', xp: 12, tags: ['fiber'] },
  { id: 'eggs', name: 'Eggs + toast', slot: 'breakfast', xp: 14, tags: ['protein'] },
  { id: 'yogurt', name: 'Yogurt bowl', slot: 'breakfast', xp: 10, tags: ['protein'] },
  { id: 'salad', name: 'Big salad', slot: 'lunch', xp: 14, tags: ['veg'] },
  { id: 'bowl', name: 'Grain bowl', slot: 'lunch', xp: 16, tags: ['balanced'] },
  { id: 'soup', name: 'Soup + bread', slot: 'lunch', xp: 12, tags: ['warm'] },
  { id: 'fish', name: 'Fish + veg', slot: 'dinner', xp: 18, tags: ['protein'] },
  { id: 'pasta', name: 'Pasta + greens', slot: 'dinner', xp: 15, tags: ['comfort'] },
  { id: 'stir', name: 'Stir-fry', slot: 'dinner', xp: 16, tags: ['veg'] },
  { id: 'fruit', name: 'Fruit', slot: 'snack', xp: 6, tags: ['fresh'] },
  { id: 'nuts', name: 'Nuts', slot: 'snack', xp: 7, tags: ['fat'] },
  { id: 'hummus', name: 'Hummus + veg', slot: 'snack', xp: 8, tags: ['protein'] },
]
