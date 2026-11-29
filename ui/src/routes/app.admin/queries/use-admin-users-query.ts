import { queryOptions, useQuery } from '@tanstack/react-query'
import { http } from '~/src/lib/api/http'
import { adminKeys } from '~/src/queries/query-keys'
import { type AdminUser } from '~/src/types/api'

/** The newest users, newest first. Admin only. */
const adminUsersQueryOptions = () =>
  queryOptions({
    queryKey: adminKeys.users(),
    queryFn: async ({ signal }) => (await http<{ users: AdminUser[] }>('admin/users', { signal })).users
  })

const useAdminUsersQuery = () => useQuery(adminUsersQueryOptions())

export { useAdminUsersQuery }
