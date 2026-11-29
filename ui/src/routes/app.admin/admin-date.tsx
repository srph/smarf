import React from 'react'
import { Tooltip } from '~/src/components/tooltip/tooltip'
import { formatDateTimeGmt8, formatAgo } from '~/src/utils/formatter'

interface Props {
  time: string
}

/** "1wk ago", with the full GMT+8 date and time in a tooltip. */
const AdminDate: React.FC<Props> = ({ time }) => (
  <Tooltip label={formatDateTimeGmt8(time)}>
    <time dateTime={time} className="cursor-default">
      {formatAgo(time)}
    </time>
  </Tooltip>
)

export { AdminDate }
