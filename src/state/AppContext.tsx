import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Ingredient, Recipe, ShoppingList, WeekPlan } from '../types'
import recipesJson from '../data/recipes.json'
import ingredientsJson from '../data/ingredients.json'
import {
  clearEveningRecipe,
  createEmptyWeekPlan,
  setEveningBread,
  setEveningRecipe,
  startOfWeek,
} from '../lib/planner'
import { buildShoppingList } from '../lib/shopping'
import {
  exportBackup,
  importBackup,
  loadShopping,
  loadWeekPlan,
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
  assignRecipe: (date: string, recipeId: string) => void
  clearRecipe: (date: string) => void
  makeBread: (date: string) => void
  newWeek: () => void
  toggleChecked: (ingredientId: string) => void
  rebuildShopping: () => void
  markShoppingDone: () => void
  exportJson: () => Promise<string>
  importJson: (json: string) => Promise<void>
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [plan, setPlan] = useState<WeekPlan>(() => createEmptyWeekPlan())
  const [shopping, setShopping] = useState<ShoppingList>(() =>
    buildShoppingList(createEmptyWeekPlan(), recipes, ingredients),
  )

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const loaded = await loadWeekPlan()
      const existingShop = await loadShopping()
      if (cancelled) return
      setPlan(loaded)
      const list =
        existingShop && existingShop.weekStart === loaded.weekStart
          ? {
              ...buildShoppingList(loaded, recipes, ingredients),
              checked: existingShop.checked,
            }
          : buildShoppingList(loaded, recipes, ingredients)
      setShopping(list)
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const persist = useCallback(async (next: WeekPlan) => {
    setPlan(next)
    const list = buildShoppingList(next, recipes, ingredients)
    setShopping((prev) => {
      const merged = {
        ...list,
        checked:
          prev.weekStart === list.weekStart
            ? prev.checked.filter((id) =>
                list.main.some((l) => l.ingredientId === id),
              )
            : [],
      }
      void saveWeekPlan(next)
      void saveShopping(merged)
      return merged
    })
  }, [])

  const assignRecipe = useCallback(
    (date: string, recipeId: string) => {
      void persist(setEveningRecipe(plan, date, recipeId))
    },
    [plan, persist],
  )

  const clearRecipe = useCallback(
    (date: string) => {
      void persist(clearEveningRecipe(plan, date))
    },
    [plan, persist],
  )

  const makeBread = useCallback(
    (date: string) => {
      void persist(setEveningBread(plan, date))
    },
    [plan, persist],
  )

  const newWeek = useCallback(() => {
    void persist(createEmptyWeekPlan(startOfWeek()))
  }, [persist])

  const toggleChecked = useCallback(
    (ingredientId: string) => {
      setShopping((prev) => {
        const checked = prev.checked.includes(ingredientId)
          ? prev.checked.filter((id) => id !== ingredientId)
          : [...prev.checked, ingredientId]
        const next = { ...prev, checked }
        void saveShopping(next)
        return next
      })
    },
    [],
  )

  const rebuildShopping = useCallback(() => {
    const list = buildShoppingList(plan, recipes, ingredients)
    setShopping(list)
    void saveShopping(list)
  }, [plan])

  const markShoppingDone = useCallback(() => {
    const next = {
      ...shopping,
      checked: shopping.main.map((l) => l.ingredientId),
    }
    setShopping(next)
    void saveShopping(next)
  }, [shopping])

  const exportJson = useCallback(async () => {
    return exportBackup(plan, shopping)
  }, [plan, shopping])

  const importJson = useCallback(async (json: string) => {
    const data = await importBackup(json)
    if (data.weekPlan) {
      setPlan(data.weekPlan)
      const list =
        data.shopping ?? buildShoppingList(data.weekPlan, recipes, ingredients)
      setShopping(list)
    }
  }, [])

  const value = useMemo(
    () => ({
      ready,
      plan,
      shopping,
      recipes,
      ingredients,
      assignRecipe,
      clearRecipe,
      makeBread,
      newWeek,
      toggleChecked,
      rebuildShopping,
      markShoppingDone,
      exportJson,
      importJson,
    }),
    [
      ready,
      plan,
      shopping,
      assignRecipe,
      clearRecipe,
      makeBread,
      newWeek,
      toggleChecked,
      rebuildShopping,
      markShoppingDone,
      exportJson,
      importJson,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp outside AppProvider')
  return ctx
}
