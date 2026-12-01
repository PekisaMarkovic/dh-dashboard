import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { STALE_TIMES } from '@/src/constatns/stale-times'
import { useUserService } from '@/src/services/use-user-service'

// the logged in user as the api has it now (the token can be stale), with the profile picture
export const useProfileQuery = () => {
  const { getProfile } = useUserService()

  return useQuery({
    queryKey: QUERY_KEYS.profile,
    queryFn: getProfile,
    staleTime: STALE_TIMES.rarelyChanges,
  })
}
