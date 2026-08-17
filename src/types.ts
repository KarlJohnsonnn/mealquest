export type Unit = 'g' | 'ml' | 'stk' | 'el' | 'tl' | 'prise' | 'bund' | 'dose'

export type Aisle =
  | 'obst_gemuese'
  | 'kuehlregal'
  | 'fleisch_fisch'
  | 'trockenware'
  | 'konserven'
  | 'tiefkuehl'
  | 'backwaren'
  | 'gewuerze'
  | 'getraenke'
  | 'sonstiges'

export interface Ingredient {
  id: string
  name: string
  aisle: Aisle
  perishable: boolean
  pantryStaple: boolean
  defaultUnit: Unit
  packSize?: number
  tags?: ('protein' | 'legume' | 'fish_oily' | 'nuts' | 'veg' | 'wholegrain' | 'meat')[]
}

export interface RecipeIngredient {
  ingredientId: string
  qty: number
  unit: Unit
  optional?: boolean
}

export interface Recipe {
  id: string
  title: string
  servings: number
  minutesActive: number
  minutesTotal: number
  effort: 'schnell' | 'normal' | 'projekt'
  vibe: string[]
  comfort: 'leicht' | 'deftig'
  origin: string
  kid: {
    spicy: 'nein' | 'anpassbar' | 'scharf'
    saltLevel: 'niedrig' | 'anpassbar' | 'hoch'
    sugarAdded: boolean
    verdict: 'ok' | 'mit_anpassung' | 'nur_erwachsene'
  }
  mealSlot: ('mittag' | 'abend')[]
  batchable: boolean
  leftoverQuality: 'gut' | 'ok' | 'schlecht'
  freezable: boolean
  ingredients: RecipeIngredient[]
  steps: string[]
  nutrition?: { kcal: number; protein_g: number; fiber_g: number }
  source?: string
}

export interface PantryItem {
  ingredientId: string
  qty: number
  unit: Unit
  updatedAt: string
}

export type PlanSlotKind = 'recipe' | 'brot' | 'reste' | 'schnitten' | 'auswaerts'

export interface PlanSlot {
  date: string
  slot: 'mittag' | 'abend'
  kind: PlanSlotKind
  autoDerived?: boolean
  recipeId?: string
  locked?: boolean
}

export interface WeekPlan {
  weekStart: string
  slots: PlanSlot[]
  generatedAt: string
}

export interface ShoppingLine {
  ingredientId: string
  name: string
  aisle: Aisle
  qty: number
  unit: Unit
  fromRecipes: string[]
  coveredByPantry: number
}

export interface ShoppingList {
  weekStart: string
  main: ShoppingLine[]
  freshTopUp: ShoppingLine[]
  checked: string[]
}

export interface CookLog {
  recipeId: string
  date: string
  rating?: 1 | 2 | 3
  note?: string
}

export type LunchboxKind = 'schnitte' | 'gemuese' | 'obst' | 'extra'

export interface LunchboxSlot {
  kind: LunchboxKind
  ingredientId: string
}

export interface LunchboxDay {
  date: string
  items: LunchboxSlot[]
  packed: boolean
}

export type Effort = Recipe['effort']
export type Vibe = string

export interface WurfFilters {
  effort?: Effort
  vibe?: string
}

export interface AppPrefs {
  pickupWeekdays: number[]
  neverAgain: string[]
  skipCount: Record<string, number>
}

export const DEFAULT_PREFS: AppPrefs = {
  pickupWeekdays: [2, 4],
  neverAgain: [],
  skipCount: {},
}

export const COOLDOWN_WEEKS = 4
export const LUNCHBOX_COOLDOWN_DAYS = 3
export const KITA_WEEKDAYS = [0, 1, 2, 3, 4] as const

/** Kochabend: 2 Erwachsene + 1 Kind + 2 Erwachsenen-Reste */
export const COOKED_DINNER_PORTIONS = 4.5

export const AISLE_ORDER: Aisle[] = [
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
]

export const AISLE_LABELS: Record<Aisle, string> = {
  obst_gemuese: 'Obst & Gemüse',
  kuehlregal: 'Kühlregal',
  fleisch_fisch: 'Fleisch & Fisch',
  trockenware: 'Trockenware',
  konserven: 'Konserven',
  tiefkuehl: 'Tiefkühl',
  backwaren: 'Backwaren',
  gewuerze: 'Gewürze',
  getraenke: 'Getränke',
  sonstiges: 'Sonstiges',
}

/** Mon=0 … Sun=6. Standard: Di / Do / Sa = Brot, Mo / Mi / Fr / So = kochen */
export const DEFAULT_BREAD_WEEKDAYS = [1, 3, 5] as const
