import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { STALE_TIMES } from '@/src/constatns/stale-times'
import { useStatisticsService } from '@/src/services/use-statistics-service'

// under the proformas key, so every change of a proforma reloads it too
export const useProformaStatsQuery = (from: string, to: string, enabled: boolean) => {
  const { getProformaStats } = useStatisticsService()

  return useQuery({
    queryKey: [...QUERY_KEYS.proformas, 'stats', from, to],
    queryFn: () => getProformaStats(from, to),
    enabled,
    staleTime: STALE_TIMES.proformas,
    placeholderData: keepPreviousData,
  })
}
