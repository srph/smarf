const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** How long ago, in its largest whole unit: "1m" (the least), "5h", "3d", "2mo", "1y". */
function formatTimeAgo(time: string, now = Date.now()) {
  const elapsed = Math.max(0, now - new Date(time).getTime())

  if (elapsed < HOUR) return `${Math.max(1, Math.floor(elapsed / MINUTE))}m`
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)}h`

  const days = Math.floor(elapsed / DAY)
  if (days < 30) return `${days}d`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months}mo`
  return `${Math.max(1, Math.floor(days / 365))}y`
}

// The GMT+8 formats read dates in the admin's time, whatever the browser's time zone.
const GMT8_OFFSET = 8 * HOUR

/** The date shifted to GMT+8, to read with the getUTC* methods. */
const inGmt8 = (date: Date) => new Date(date.getTime() + GMT8_OFFSET)

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * How long ago, by GMT+8 calendar days: "Today", then "3d ago", "2wk ago", "5mo ago" and "1y ago". Each step rounds
 * down, so 13 days is "1wk ago".
 */
function formatDaysAgoGmt8(time: string, now = new Date()) {
  const then = inGmt8(new Date(time))
  const today = inGmt8(now)

  const days = Math.floor(today.getTime() / DAY) - Math.floor(then.getTime() / DAY)
  if (days <= 0) return 'Today'
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}wk ago`

  // Whole calendar months, less one when the day of the month hasn't come round yet.
  const months =
    (today.getUTCFullYear() - then.getUTCFullYear()) * 12 +
    (today.getUTCMonth() - then.getUTCMonth()) -
    (today.getUTCDate() < then.getUTCDate() ? 1 : 0)
  if (months < 12) return `${Math.max(1, months)}mo ago`
  return `${Math.floor(months / 12)}y ago`
}

/** The full date and time in GMT+8, on a 24-hour clock: "(GMT+8) Nov 23, 2026 14:05:09". */
function formatDateTimeGmt8(time: string) {
  const date = inGmt8(new Date(time))
  const day = `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`
  const clock = `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`
  return `(GMT+8) ${day} ${clock}`
}

export { formatDateTimeGmt8, formatDaysAgoGmt8, formatTimeAgo }
