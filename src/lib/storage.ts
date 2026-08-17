import { get, set } from 'idb-keyval'
import {
  DEFAULT_PREFS,
  type AppPrefs,
  type CookLog,
  type LunchboxDay,
  type ShoppingList,
  type WeekPlan,
} from '../types'
import { addDays, createEmptyWeekPlan, startOfWeek } from './planner'
import { generateWeekLunchboxes, pruneLunchboxes } from './lunchbox'

const KEYS = {
  weekPlan: 'mq:weekPlan',
  shopping: 'mq:shopping',
  homescreenDismissed: 'mq:homescreenDismissed',
  lunchboxes: 'mq:lunchboxes',
  cookLog: 'mq:cookLog',
  prefs: 'mq:prefs',
} as const

export interface AppBackup {
  version: 1 | 2
  exportedAt: string
  weekPlan: WeekPlan | null
  shopping: ShoppingList | null
  lunchboxes?: LunchboxDay[]
  cookLog?: CookLog[]
  prefs?: AppPrefs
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

export async function loadLunchboxes(weekStart: string): Promise<LunchboxDay[]> {
  const stored = (await get<LunchboxDay[]>(KEYS.lunchboxes)) ?? []
  const keepAfter = addDays(weekStart, -28)
  const pruned = pruneLunchboxes(stored, keepAfter)
  const week = generateWeekLunchboxes(weekStart, pruned)
  const merged = mergeLunchboxes(pruned, week)
  await saveLunchboxes(merged)
  return merged
}

function mergeLunchboxes(a: LunchboxDay[], b: LunchboxDay[]): LunchboxDay[] {
  const map = new Map<string, LunchboxDay>()
  for (const d of a) map.set(d.date, d)
  for (const d of b) {
    if (!map.has(d.date)) map.set(d.date, d)
  }
  return [...map.values()].sort((x, y) => x.date.localeCompare(y.date))
}

export async function saveLunchboxes(days: LunchboxDay[]): Promise<void> {
  await set(KEYS.lunchboxes, days)
}

export async function loadCookLog(): Promise<CookLog[]> {
  return (await get<CookLog[]>(KEYS.cookLog)) ?? []
}

export async function saveCookLog(log: CookLog[]): Promise<void> {
  await set(KEYS.cookLog, log)
}

export async function loadPrefs(): Promise<AppPrefs> {
  const stored = await get<Partial<AppPrefs>>(KEYS.prefs)
  return { ...DEFAULT_PREFS, ...stored, skipCount: stored?.skipCount ?? {} }
}

export async function savePrefs(prefs: AppPrefs): Promise<void> {
  await set(KEYS.prefs, prefs)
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
  lunchboxes: LunchboxDay[] = [],
  cookLog: CookLog[] = [],
  prefs: AppPrefs = DEFAULT_PREFS,
): Promise<string> {
  const backup: AppBackup = {
    version: 2,
    exportedAt: new Date().toISOString(),
    weekPlan,
    shopping,
    lunchboxes,
    cookLog,
    prefs,
  }
  return JSON.stringify(backup, null, 2)
}

export async function importBackup(json: string): Promise<AppBackup> {
  const data = JSON.parse(json) as AppBackup
  if (data.version !== 1 && data.version !== 2) {
    throw new Error('Unbekanntes Backup-Format')
  }
  if (data.weekPlan) await saveWeekPlan(data.weekPlan)
  if (data.shopping) await saveShopping(data.shopping)
  if (data.lunchboxes) await saveLunchboxes(data.lunchboxes)
  if (data.cookLog) await saveCookLog(data.cookLog)
  if (data.prefs) await savePrefs({ ...DEFAULT_PREFS, ...data.prefs })
  return data
}
