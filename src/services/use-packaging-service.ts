import { useMemo } from 'react'
import PackagingApis from '@/src/api/packaging'
import { useApi } from '@/src/hooks/use-api'
import { IPackaging, IPackagingBalance, IPackagingFilters, PageParams, Paginated } from '@/src/interfaces'

export type BalanceParams = PageParams & { customerName?: string; productId?: string; customerId?: number }

export const usePackagingService = () => {
  const api = useApi()

  return useMemo(() => {
    const getPackaging = async (params: PageParams) => {
      const { data } = await api.get<Paginated<IPackaging>>(PackagingApis.getPackaging(), { params })

      return data
    }

    // what each customer has to bring back
    const getBalances = async (params: BalanceParams) => {
      const { data } = await api.get<Paginated<IPackagingBalance>>(PackagingApis.getBalances(), { params })

      return data
    }

    const getBalanceFilters = async () => {
      const { data } = await api.get<IPackagingFilters>(PackagingApis.getBalanceFilters())

      return data
    }

    const deletePackaging = async (productId: number) => {
      await api.delete(PackagingApis.deletePackaging(productId))
    }

    const createReturn = async (body: { customerId: number | null; proformaId: number | null; productId: number; quantity: number }) => {
      await api.post(PackagingApis.createReturn(), body)
    }

    return { getPackaging, getBalances, getBalanceFilters, deletePackaging, createReturn }
  }, [api])
}
