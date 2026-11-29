import { describe, expect, it } from 'vitest'
import { fullDate, relativeDay } from '~/src/routes/app.admin/admin-dates'

// 9:00 on Nov 29, 2026 in GMT+8.
const NOW = new Date('2026-11-29T01:00:00Z')

describe('admin dates', () => {
  it.each([
    ['2026-11-29T00:00:00Z', 'Today'],
    // 7:59 on Nov 29 in GMT+8, though it's still Nov 28 in UTC.
    ['2026-11-28T23:59:00Z', 'Today'],
    ['2026-11-28T15:59:00Z', '1d ago'],
    ['2026-11-23T01:00:00Z', '6d ago'],
    ['2026-11-22T01:00:00Z', '1wk ago'],
    ['2026-11-16T01:00:00Z', '1wk ago'],
    ['2026-11-01T01:00:00Z', '4wk ago'],
    ['2026-10-29T01:00:00Z', '1mo ago'],
    ['2026-05-01T01:00:00Z', '6mo ago'],
    ['2025-11-30T01:00:00Z', '11mo ago'],
    ['2025-11-29T01:00:00Z', '1y ago'],
    ['2023-06-01T01:00:00Z', '3y ago']
  ])('%s is %s', (time, expected) => {
    expect(relativeDay(time, NOW)).toBe(expected)
  })

  it('reads the full date and time in GMT+8 on a 24-hour clock', () => {
    expect(fullDate('2026-11-23T06:05:09.000000Z')).toBe('(GMT+8) Nov 23, 2026 14:05:09')
    expect(fullDate('2026-12-31T16:00:00Z')).toBe('(GMT+8) Jan 1, 2027 00:00:00')
  })
})
