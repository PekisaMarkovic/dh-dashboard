import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { usePackagingService } from '@/src/services/use-packaging-service'

export const usePackagingQuery = () => {
  const { getPackaging } = usePackagingService()

  return useQuery({
    queryKey: QUERY_KEYS.packaging,
    queryFn: getPackaging,
  })
}

export const usePackagingBalancesQuery = () => {
  const { getBalances } = usePackagingService()

  return useQuery({ queryKey: QUERY_KEYS.packagingBalances, queryFn: getBalances })
}

export const usePackagingOptionsQuery = () => {
  const { getOptions } = usePackagingService()

  return useQuery({ queryKey: QUERY_KEYS.packagingOptions, queryFn: getOptions })
}
