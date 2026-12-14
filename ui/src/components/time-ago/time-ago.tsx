import React, { useState } from 'react'
import { differenceInSeconds, formatDistanceToNowStrict } from 'date-fns'
import { useInterval } from '~/src/hooks/use-interval'

interface Props {
  time: string
  interval?: number
  /** Short units with no "ago": 5m, 2h, 3d, 2w, 4mo, 1y. */
  compact?: boolean
}

// Each unit in seconds, largest first; a distance is shown in the largest unit it reaches.
const COMPACT_UNITS: [label: string, seconds: number][] = [
  ['y', 365 * 24 * 60 * 60],
  ['mo', 30 * 24 * 60 * 60],
  ['w', 7 * 24 * 60 * 60],
  ['d', 24 * 60 * 60],
  ['h', 60 * 60],
  ['m', 60]
]

const formatCompact = (date: Date) => {
  const seconds = differenceInSeconds(new Date(), date)
  const unit = COMPACT_UNITS.find(([, size]) => seconds >= size)
  return unit ? `${Math.floor(seconds / unit[1])}${unit[0]}` : 'now'
}

const format = (time: string, compact: boolean) =>
  compact ? formatCompact(new Date(time)) : `${formatDistanceToNowStrict(new Date(time))} ago`

const TimeAgo: React.FC<Props> = ({ time, interval = 1000 * 60, compact = false }) => {
  const [timeAgo, setTimeAgo] = useState(() => format(time, compact))

  useInterval(() => {
    setTimeAgo(format(time, compact))
  }, interval)

  return <span>{timeAgo}</span>
}

export { TimeAgo }
