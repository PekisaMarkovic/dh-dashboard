import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { STALE_TIMES } from '@/src/constatns/stale-times'
import { useStatisticsService } from '@/src/services/use-statistics-service'

// the stats of proformas are under the proformas key, so every change of a proforma reloads them too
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

export const useSalesTrendQuery = (from: string, to: string, enabled: boolean) => {
  const { getSalesTrend } = useStatisticsService()

  return useQuery({
    queryKey: [...QUERY_KEYS.proformas, 'sales-trend', from, to],
    queryFn: () => getSalesTrend(from, to),
    enabled,
    staleTime: STALE_TIMES.proformas,
    placeholderData: keepPreviousData,
  })
}

export const useTopDrinksQuery = (from: string, to: string, enabled: boolean) => {
  const { getTopDrinks } = useStatisticsService()

  return useQuery({
    queryKey: [...QUERY_KEYS.proformas, 'top-drinks', from, to],
    queryFn: () => getTopDrinks(from, to),
    enabled,
    staleTime: STALE_TIMES.proformas,
    placeholderData: keepPreviousData,
  })
}

// under the drinks key: a proforma, an import or a change of a drink reloads it
export const useLowStockQuery = () => {
  const { getLowStock } = useStatisticsService()

  return useQuery({
    queryKey: [...QUERY_KEYS.drinks, 'low-stock'],
    queryFn: getLowStock,
    staleTime: STALE_TIMES.stock,
  })
}
