import { describe, expect, it } from 'vitest'
import { formatDateTimeGmt8, formatDaysAgoGmt8, formatTimeAgo } from '~/src/utils/formatter'

// 9:00 on Nov 29, 2026 in GMT+8.
const NOW = new Date('2026-11-29T01:00:00Z')

describe('formatDaysAgoGmt8', () => {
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
    expect(formatDaysAgoGmt8(time, NOW)).toBe(expected)
  })
})

describe('formatDateTimeGmt8', () => {
  it('reads the full date and time in GMT+8 on a 24-hour clock', () => {
    expect(formatDateTimeGmt8('2026-11-23T06:05:09.000000Z')).toBe('(GMT+8) Nov 23, 2026 14:05:09')
    expect(formatDateTimeGmt8('2026-12-31T16:00:00Z')).toBe('(GMT+8) Jan 1, 2027 00:00:00')
  })
})

describe('formatTimeAgo', () => {
  it.each([
    ['2026-11-29T00:59:55Z', '1m'],
    ['2026-11-29T00:58:59Z', '1m'],
    ['2026-11-29T00:01:00Z', '59m'],
    ['2026-11-29T00:00:00Z', '1h'],
    ['2026-11-28T01:00:01Z', '23h'],
    ['2026-11-28T01:00:00Z', '1d'],
    ['2026-10-31T01:00:00Z', '29d'],
    ['2026-10-30T01:00:00Z', '1mo'],
    ['2025-12-05T01:00:00Z', '11mo'],
    ['2025-12-04T01:00:00Z', '1y'],
    ['2024-11-29T01:00:00Z', '2y'],
    // A clock a little ahead of the browser's.
    ['2026-11-29T01:00:30Z', '1m']
  ])('%s is %s', (time, expected) => {
    expect(formatTimeAgo(time, NOW.getTime())).toBe(expected)
  })
})
