import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { PageParams } from '@/src/interfaces'
import { BalanceParams, usePackagingService } from '@/src/services/use-packaging-service'

export const usePackagingQuery = (params: PageParams) => {
  const { getPackaging } = usePackagingService()

  return useQuery({
    queryKey: [...QUERY_KEYS.packaging, 'list', params],
    queryFn: () => getPackaging(params),
    placeholderData: keepPreviousData,
  })
}

export const usePackagingBalancesQuery = (params: BalanceParams) => {
  const { getBalances } = usePackagingService()

  return useQuery({
    queryKey: [...QUERY_KEYS.packagingBalances, params],
    queryFn: () => getBalances(params),
    placeholderData: keepPreviousData,
  })
}

export const usePackagingBuyersQuery = (params: BalanceParams) => {
  const { getBuyers } = usePackagingService()

  return useQuery({
    queryKey: [...QUERY_KEYS.packagingBalances, 'buyers', params],
    queryFn: () => getBuyers(params),
    placeholderData: keepPreviousData,
  })
}

export const usePackagingFiltersQuery = () => {
  const { getBalanceFilters } = usePackagingService()

  return useQuery({ queryKey: [...QUERY_KEYS.packagingBalances, 'filters'], queryFn: getBalanceFilters })
}

export const usePackagingOptionsQuery = () => {
  const { getOptions } = usePackagingService()

  return useQuery({ queryKey: QUERY_KEYS.packagingOptions, queryFn: getOptions })
}
