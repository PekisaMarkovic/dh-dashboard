import { useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { STALE_TIMES } from '@/src/constatns/stale-times'
import { FeatureEnum } from '@/src/enum'
import { useFeatureService } from '@/src/services/use-feature-service'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectAuthUser } from '@/src/state/user/authSlice'

/** What the company of the user has: the menu, the routes and the home page show only that */
export const useFeatures = () => {
  const { getFeatures } = useFeatureService()
  const { isAuthenticated } = useAppSelector(selectAuthUser)
  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.features,
    queryFn: getFeatures,
    enabled: isAuthenticated,
    staleTime: STALE_TIMES.rarelyChanges,
  })
  const hasFeature = useCallback((feature: FeatureEnum) => !!data?.includes(feature), [data])

  return { hasFeature, isLoading }
}
