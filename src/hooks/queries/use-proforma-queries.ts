import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { STALE_TIMES } from '@/src/constatns/stale-times'
import { ProformaListParams, useProformaService } from '@/src/services/use-proforma-service'

export const useProformasQuery = (params: ProformaListParams) => {
  const { getProformas } = useProformaService()

  return useQuery({
    queryKey: [...QUERY_KEYS.proformas, params],
    queryFn: () => getProformas(params),
    staleTime: STALE_TIMES.proformas,
    placeholderData: keepPreviousData,
  })
}

export const useProformaQuery = (proformaId?: number) => {
  const { getProforma } = useProformaService()

  return useQuery({
    queryKey: [...QUERY_KEYS.proforma, proformaId],
    queryFn: () => getProforma(proformaId as number),
    enabled: !!proformaId,
    staleTime: STALE_TIMES.proformaDetail,
  })
}

export const useProformaPaymentsQuery = (proformaId?: number) => {
  const { getProformaPayments } = useProformaService()

  return useQuery({
    queryKey: [...QUERY_KEYS.proformaPayments, proformaId],
    queryFn: () => getProformaPayments(proformaId as number),
    enabled: !!proformaId,
  })
}
