import { describe, expect, it } from 'vitest'
import {
  comboKey,
  generateWeekLunchboxes,
  isKitaDay,
  lunchboxDatePackedTonight,
  mulberry32,
  packingDateFor,
  rollLunchboxDay,
} from './lunchbox'

describe('kita days', () => {
  it('treats Mon–Fri as Kita, not weekend', () => {
    expect(isKitaDay('2026-08-03')).toBe(true) // Mon
    expect(isKitaDay('2026-08-07')).toBe(true) // Fri
    expect(isKitaDay('2026-08-08')).toBe(false) // Sat
    expect(isKitaDay('2026-08-09')).toBe(false) // Sun
  })

  it('packs the evening before', () => {
    expect(packingDateFor('2026-08-03')).toBe('2026-08-02')
    expect(lunchboxDatePackedTonight('2026-08-02')).toBe('2026-08-03')
    expect(lunchboxDatePackedTonight('2026-08-07')).toBe(null) // Fri → Sat
  })
})

describe('generateWeekLunchboxes', () => {
  it('creates 5 Kita days', () => {
    const week = generateWeekLunchboxes('2026-08-03')
    expect(week).toHaveLength(5)
    expect(week.map((d) => d.date)).toEqual([
      '2026-08-03',
      '2026-08-04',
      '2026-08-05',
      '2026-08-06',
      '2026-08-07',
    ])
    expect(week.every((d) => d.items.length === 3)).toBe(true)
  })

  it('avoids repeating a combo in the last 3 days', () => {
    const week = generateWeekLunchboxes('2026-08-03')
    for (let i = 0; i < week.length; i++) {
      const prev = week.slice(Math.max(0, i - 3), i).map(comboKey)
      expect(prev).not.toContain(comboKey(week[i]))
    }
  })

  it('uses marmalade at most once per week', () => {
    const week = generateWeekLunchboxes('2026-08-03')
    const jam = week.filter((d) =>
      d.items.some((i) => i.ingredientId === 'marmelade'),
    )
    expect(jam.length).toBeLessThanOrEqual(1)
  })

  it('does not reuse a topping within 3 days', () => {
    const history: ReturnType<typeof rollLunchboxDay>[] = []
    for (const date of [
      '2026-08-03',
      '2026-08-04',
      '2026-08-05',
      '2026-08-06',
      '2026-08-07',
    ]) {
      const day = rollLunchboxDay(date, history, '2026-08-03', mulberry32(1))
      history.push(day)
    }
    for (let i = 1; i < history.length; i++) {
      const topping = history[i].items.find((s) => s.kind === 'schnitte')
      const recent = history.slice(Math.max(0, i - 3), i).map(
        (d) => d.items.find((s) => s.kind === 'schnitte')?.ingredientId,
      )
      if (topping) expect(recent).not.toContain(topping.ingredientId)
    }
  })
})
