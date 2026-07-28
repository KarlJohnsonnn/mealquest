import { get, set } from 'idb-keyval'
import type { ShoppingList, WeekPlan } from '../types'
import { createEmptyWeekPlan, startOfWeek } from './planner'

const KEYS = {
  weekPlan: 'mq:weekPlan',
  shopping: 'mq:shopping',
  homescreenDismissed: 'mq:homescreenDismissed',
} as const

export interface AppBackup {
  version: 1
  exportedAt: string
  weekPlan: WeekPlan | null
  shopping: ShoppingList | null
}

export async function loadWeekPlan(): Promise<WeekPlan> {
  const stored = await get<WeekPlan>(KEYS.weekPlan)
  if (stored?.weekStart && Array.isArray(stored.slots)) {
    return stored
  }
  const plan = createEmptyWeekPlan(startOfWeek())
  await saveWeekPlan(plan)
  return plan
}

export async function saveWeekPlan(plan: WeekPlan): Promise<void> {
  await set(KEYS.weekPlan, plan)
}

export async function loadShopping(): Promise<ShoppingList | null> {
  return (await get<ShoppingList>(KEYS.shopping)) ?? null
}

export async function saveShopping(list: ShoppingList): Promise<void> {
  await set(KEYS.shopping, list)
}

export async function isHomescreenDismissed(): Promise<boolean> {
  return (await get<boolean>(KEYS.homescreenDismissed)) === true
}

export async function dismissHomescreen(): Promise<void> {
  await set(KEYS.homescreenDismissed, true)
}

export async function exportBackup(
  weekPlan: WeekPlan,
  shopping: ShoppingList | null,
): Promise<string> {
  const backup: AppBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    weekPlan,
    shopping,
  }
  return JSON.stringify(backup, null, 2)
}

export async function importBackup(json: string): Promise<AppBackup> {
  const data = JSON.parse(json) as AppBackup
  if (data.version !== 1) {
    throw new Error('Unbekanntes Backup-Format')
  }
  if (data.weekPlan) await saveWeekPlan(data.weekPlan)
  if (data.shopping) await saveShopping(data.shopping)
  return data
}
