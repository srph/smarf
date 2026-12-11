import { useEffect, useRef, useState } from 'react'
import { type Slug } from '~/src/types/api'
import { useBoardSaveStatus, type BoardSaveStatus } from './queries/use-board-save-status'

type ToolbarSaveStatus = BoardSaveStatus

// How long "saving" shows at least, so quick saves don't flicker. Counted from when the save starts, not ends.
const MIN_SAVING_MS = 1000

/**
 * The board's save status for the toolbar. "Saving" shows for at least a second, then ends with the save.
 * A save that starts while the status is hidden (a card is open, which shows its own progress) isn't held.
 */
const useToolbarSaveStatus = (boardSlug: Slug, hidden: boolean): ToolbarSaveStatus => {
  const saveStatus = useBoardSaveStatus(boardSlug)

  const [status, setStatus] = useState<ToolbarSaveStatus>(saveStatus)

  const previousRef = useRef(saveStatus)

  // When the shown save started, or 0 when it started hidden: then there's nothing to hold.
  const savingSinceRef = useRef(0)

  useEffect(() => {
    const started = saveStatus === 'saving' && previousRef.current !== 'saving'
    previousRef.current = saveStatus
    if (started) savingSinceRef.current = hidden ? 0 : Date.now()

    const wait = savingSinceRef.current + MIN_SAVING_MS - Date.now()
    if (saveStatus === 'saving' || hidden || wait <= 0) return setStatus(saveStatus)

    const timer = setTimeout(() => setStatus(saveStatus), wait)
    return () => clearTimeout(timer)
  }, [saveStatus, hidden])

  return status
}

export { useToolbarSaveStatus, type ToolbarSaveStatus }
