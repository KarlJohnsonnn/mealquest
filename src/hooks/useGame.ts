import { useEffect, useState } from 'react'
import { FOODS } from '../data/foods'
import { dayKey, loadState, saveState, yesterdayKey } from '../storage'
import type { FoodItem, GameState, MealLog, MealSlot } from '../types'
import { DAILY_QUEST_SLOTS } from '../types'

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function withStreak(state: GameState, today: string): GameState {
  if (state.lastActiveDay === today) return state
  if (state.lastActiveDay === yesterdayKey()) {
    return { ...state, streak: state.streak + 1, lastActiveDay: today }
  }
  return { ...state, streak: 1, lastActiveDay: today }
}

export function useGame() {
  const [state, setState] = useState<GameState>(() => loadState())
  const today = dayKey()

  useEffect(() => {
    saveState(state)
  }, [state])

  const todayLogs = state.logs.filter((l) => l.dayKey === today)
  const clearedSlots = new Set(todayLogs.map((l) => l.slot))
  const questDone = DAILY_QUEST_SLOTS.every((s) => clearedSlots.has(s))
  const questProgress = DAILY_QUEST_SLOTS.filter((s) => clearedSlots.has(s)).length

  function logFood(food: FoodItem, slot: MealSlot = food.slot) {
    const log: MealLog = {
      id: uid(),
      foodId: food.id,
      foodName: food.name,
      slot,
      xp: food.xp,
      loggedAt: new Date().toISOString(),
      dayKey: today,
    }
    setState((prev) =>
      withStreak(
        {
          ...prev,
          xp: prev.xp + food.xp,
          logs: [log, ...prev.logs].slice(0, 200),
        },
        today,
      ),
    )
  }

  function setName(name: string) {
    const trimmed = name.trim().slice(0, 24) || 'Adventurer'
    setState((prev) => ({ ...prev, name: trimmed }))
  }

  function resetProgress() {
    setState((prev) => ({
      ...prev,
      xp: 0,
      streak: 0,
      lastActiveDay: null,
      logs: [],
    }))
  }

  return {
    state,
    today,
    todayLogs,
    clearedSlots,
    questDone,
    questProgress,
    foods: FOODS,
    logFood,
    setName,
    resetProgress,
  }
}

export type GameApi = ReturnType<typeof useGame>
