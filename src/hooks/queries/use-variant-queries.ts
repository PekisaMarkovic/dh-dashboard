import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { STALE_TIMES } from '@/src/constatns/stale-times'
import { useVariantService } from '@/src/services/use-variant-service'

export const useVariantsQuery = () => {
  const { getVariants } = useVariantService()

  return useQuery({ queryKey: QUERY_KEYS.variants, queryFn: getVariants, staleTime: STALE_TIMES.rarelyChanges })
}

export const useProductTypesQuery = () => {
  const { getProductTypes } = useVariantService()

  return useQuery({ queryKey: QUERY_KEYS.productTypes, queryFn: getProductTypes, staleTime: STALE_TIMES.rarelyChanges })
}

export const useProductOptionsQuery = () => {
  const { getProductOptions } = useVariantService()

  // under the products, so every change of them reloads it
  return useQuery({ queryKey: [...QUERY_KEYS.products, 'options'], queryFn: getProductOptions })
}
