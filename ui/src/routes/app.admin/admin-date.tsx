import React from 'react'
import { Tooltip } from '~/src/components/tooltip/tooltip'
import { fullDate, relativeDay } from './admin-dates'

interface Props {
  time: string
}

/** "1wk ago", with the full GMT+8 date and time in a tooltip. */
const AdminDate: React.FC<Props> = ({ time }) => (
  <Tooltip label={fullDate(time)}>
    <time dateTime={time} className="cursor-default">
      {relativeDay(time)}
    </time>
  </Tooltip>
)

export { AdminDate }
