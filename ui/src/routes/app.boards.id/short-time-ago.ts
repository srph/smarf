const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** How long ago, in its largest whole unit: "1m" (the least), "5h", "3d", "2mo", "1y". */
function shortTimeAgo(time: string, now = Date.now()) {
  const elapsed = Math.max(0, now - new Date(time).getTime())

  if (elapsed < HOUR) return `${Math.max(1, Math.floor(elapsed / MINUTE))}m`
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)}h`

  const days = Math.floor(elapsed / DAY)
  if (days < 30) return `${days}d`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months}mo`
  return `${Math.max(1, Math.floor(days / 365))}y`
}

export { shortTimeAgo }
