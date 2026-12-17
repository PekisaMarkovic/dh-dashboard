import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { STALE_TIMES } from '@/src/constatns/stale-times'
import { ProductListParams, useProductService } from '@/src/services/use-product-service'

/**
 * One page of products, of one warehouse or of all of them, optionally searched by name or code.
 * Every page and every search has its own cached entry; the previous page stays on the screen
 * while the next one loads.
 */
export const useProductsQuery = (params: ProductListParams, enabled = true) => {
  const { getProducts } = useProductService()

  return useQuery({
    queryKey: [...QUERY_KEYS.products, params],
    queryFn: () => getProducts(params),
    enabled,
    staleTime: STALE_TIMES.stock,
    placeholderData: keepPreviousData,
  })
}
