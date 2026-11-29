import { queryOptions, useQuery } from '@tanstack/react-query'
import { http } from '~/src/lib/api/http'
import { adminKeys } from '~/src/queries/query-keys'
import { type AdminBoard } from '~/src/types/api'

/** Everyone's newest boards, private ones too, newest first. Admin only. */
const adminBoardsQueryOptions = () =>
  queryOptions({
    queryKey: adminKeys.boards(),
    queryFn: async ({ signal }) => (await http<{ boards: AdminBoard[] }>('admin/boards', { signal })).boards
  })

const useAdminBoardsQuery = () => useQuery(adminBoardsQueryOptions())

export { useAdminBoardsQuery }
