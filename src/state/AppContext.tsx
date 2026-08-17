import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_PREFS,
  type AppPrefs,
  type CookLog,
  type Ingredient,
  type LunchboxDay,
  type Recipe,
  type ShoppingList,
  type WeekPlan,
} from '../types'
import recipesJson from '../data/recipes.json'
import ingredientsJson from '../data/ingredients.json'
import {
  clearEveningRecipe,
  createEmptyWeekPlan,
  setEveningBread,
  setEveningRecipe,
  startOfWeek,
} from '../lib/planner'
import { rerollLunchboxDay, setPacked, generateWeekLunchboxes } from '../lib/lunchbox'
import { buildShoppingList } from '../lib/shopping'
import { appendCookLog } from '../lib/wurf'
import {
  exportBackup,
  importBackup,
  loadCookLog,
  loadLunchboxes,
  loadPrefs,
  loadShopping,
  loadWeekPlan,
  saveCookLog,
  saveLunchboxes,
  savePrefs,
  saveShopping,
  saveWeekPlan,
} from '../lib/storage'

const recipes = recipesJson as Recipe[]
const ingredients = ingredientsJson as Ingredient[]

interface AppState {
  ready: boolean
  plan: WeekPlan
  shopping: ShoppingList
  recipes: Recipe[]
  ingredients: Ingredient[]
  lunchboxes: LunchboxDay[]
  cookLog: CookLog[]
  prefs: AppPrefs
  assignRecipe: (date: string, recipeId: string) => void
  clearRecipe: (date: string) => void
  makeBread: (date: string) => void
  newWeek: () => void
  toggleChecked: (ingredientId: string) => void
  rebuildShopping: () => void
  markShoppingDone: () => void
  exportJson: () => Promise<string>
  importJson: (json: string) => Promise<void>
  rerollLunchbox: (date: string) => void
  markPacked: (date: string, packed: boolean) => void
  markCooked: (date: string, recipeId: string) => void
  setPrefs: (next: AppPrefs) => void
}

const AppContext = createContext<AppState | null>(null)

function listFrom(
  plan: WeekPlan,
  lunchboxes: LunchboxDay[],
  prevChecked: string[] = [],
  prevWeek?: string,
): ShoppingList {
  const list = buildShoppingList(plan, recipes, ingredients, {}, lunchboxes)
  if (prevWeek === list.weekStart) {
    return {
      ...list,
      checked: prevChecked.filter((id) =>
        list.main.some((l) => l.ingredientId === id),
      ),
    }
  }
  return list
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [plan, setPlan] = useState<WeekPlan>(() => createEmptyWeekPlan())
  const [shopping, setShopping] = useState<ShoppingList>(() =>
    buildShoppingList(createEmptyWeekPlan(), recipes, ingredients),
  )
  const [lunchboxes, setLunchboxes] = useState<LunchboxDay[]>([])
  const [cookLog, setCookLog] = useState<CookLog[]>([])
  const [prefs, setPrefsState] = useState<AppPrefs>(DEFAULT_PREFS)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const loaded = await loadWeekPlan()
      const existingShop = await loadShopping()
      const boxes = await loadLunchboxes(loaded.weekStart)
      const log = await loadCookLog()
      const loadedPrefs = await loadPrefs()
      if (cancelled) return
      setPlan(loaded)
      setLunchboxes(boxes)
      setCookLog(log)
      setPrefsState(loadedPrefs)
      const list = listFrom(
        loaded,
        boxes,
        existingShop?.checked ?? [],
        existingShop?.weekStart,
      )
      setShopping(list)
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const persistPlan = useCallback(
    async (next: WeekPlan, boxes: LunchboxDay[] = lunchboxes) => {
      setPlan(next)
      const list = listFrom(next, boxes, shopping.checked, shopping.weekStart)
      setShopping(list)
      void saveWeekPlan(next)
      void saveShopping(list)
    },
    [lunchboxes, shopping.checked, shopping.weekStart],
  )

  const persistBoxes = useCallback(
    (nextBoxes: LunchboxDay[]) => {
      setLunchboxes(nextBoxes)
      void saveLunchboxes(nextBoxes)
      const list = listFrom(plan, nextBoxes, shopping.checked, shopping.weekStart)
      setShopping(list)
      void saveShopping(list)
    },
    [plan, shopping.checked, shopping.weekStart],
  )

  const assignRecipe = useCallback(
    (date: string, recipeId: string) => {
      void persistPlan(setEveningRecipe(plan, date, recipeId))
    },
    [plan, persistPlan],
  )

  const clearRecipe = useCallback(
    (date: string) => {
      void persistPlan(clearEveningRecipe(plan, date))
    },
    [plan, persistPlan],
  )

  const makeBread = useCallback(
    (date: string) => {
      void persistPlan(setEveningBread(plan, date))
    },
    [plan, persistPlan],
  )

  const newWeek = useCallback(() => {
    const next = createEmptyWeekPlan(startOfWeek())
    void (async () => {
      const boxes = await loadLunchboxes(next.weekStart)
      setLunchboxes(boxes)
      void persistPlan(next, boxes)
    })()
  }, [persistPlan])

  const toggleChecked = useCallback((ingredientId: string) => {
    setShopping((prev) => {
      const checked = prev.checked.includes(ingredientId)
        ? prev.checked.filter((id) => id !== ingredientId)
        : [...prev.checked, ingredientId]
      const next = { ...prev, checked }
      void saveShopping(next)
      return next
    })
  }, [])

  const rebuildShopping = useCallback(() => {
    const list = listFrom(plan, lunchboxes)
    setShopping(list)
    void saveShopping(list)
  }, [plan, lunchboxes])

  const markShoppingDone = useCallback(() => {
    const next = {
      ...shopping,
      checked: shopping.main.map((l) => l.ingredientId),
    }
    setShopping(next)
    void saveShopping(next)
  }, [shopping])

  const exportJson = useCallback(async () => {
    return exportBackup(plan, shopping, lunchboxes, cookLog, prefs)
  }, [plan, shopping, lunchboxes, cookLog, prefs])

  const importJson = useCallback(async (json: string) => {
    const data = await importBackup(json)
    if (data.weekPlan) {
      setPlan(data.weekPlan)
      const boxes =
        data.lunchboxes ??
        (data.weekPlan
          ? generateWeekLunchboxes(data.weekPlan.weekStart, lunchboxes)
          : lunchboxes)
      setLunchboxes(boxes)
      const list =
        data.shopping ?? listFrom(data.weekPlan, boxes)
      setShopping(list)
    }
    if (data.cookLog) setCookLog(data.cookLog)
    if (data.prefs) setPrefsState({ ...DEFAULT_PREFS, ...data.prefs })
  }, [lunchboxes])

  const rerollLunchbox = useCallback(
    (date: string) => {
      persistBoxes(rerollLunchboxDay(date, lunchboxes, plan.weekStart))
    },
    [lunchboxes, plan.weekStart, persistBoxes],
  )

  const markPacked = useCallback(
    (date: string, packed: boolean) => {
      persistBoxes(setPacked(lunchboxes, date, packed))
    },
    [lunchboxes, persistBoxes],
  )

  const markCooked = useCallback(
    (date: string, recipeId: string) => {
      const next = appendCookLog(cookLog, recipeId, date)
      setCookLog(next)
      void saveCookLog(next)
    },
    [cookLog],
  )

  const setPrefs = useCallback((next: AppPrefs) => {
    setPrefsState(next)
    void savePrefs(next)
  }, [])

  const value = useMemo(
    () => ({
      ready,
      plan,
      shopping,
      recipes,
      ingredients,
      lunchboxes,
      cookLog,
      prefs,
      assignRecipe,
      clearRecipe,
      makeBread,
      newWeek,
      toggleChecked,
      rebuildShopping,
      markShoppingDone,
      exportJson,
      importJson,
      rerollLunchbox,
      markPacked,
      markCooked,
      setPrefs,
    }),
    [
      ready,
      plan,
      shopping,
      lunchboxes,
      cookLog,
      prefs,
      assignRecipe,
      clearRecipe,
      makeBread,
      newWeek,
      toggleChecked,
      rebuildShopping,
      markShoppingDone,
      exportJson,
      importJson,
      rerollLunchbox,
      markPacked,
      markCooked,
      setPrefs,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp outside AppProvider')
  return ctx
}
