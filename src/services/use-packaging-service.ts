import { useMemo } from 'react'
import PackagingApis from '@/src/api/packaging'
import { useApi } from '@/src/hooks/use-api'
import { IPackaging, IPackagingBalance, IPackagingBuyer, IPackagingFilters, PageParams, Paginated } from '@/src/interfaces'

export type BalanceParams = PageParams & { customerName?: string; drinkId?: string; customerId?: number }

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

    const getBuyers = async (params: BalanceParams) => {
      const { data } = await api.get<Paginated<IPackagingBuyer>>(PackagingApis.getBuyers(), { params })

      return data
    }

    const getBalanceFilters = async () => {
      const { data } = await api.get<IPackagingFilters>(PackagingApis.getBalanceFilters())

      return data
    }

    // the drinks that can still be added
    const getOptions = async () => {
      const { data } = await api.get<IPackaging[]>(PackagingApis.getOptions())

      return data
    }

    const createPackaging = async (drinkId: number) => {
      await api.post(PackagingApis.createPackaging(), { drinkId })
    }

    const deletePackaging = async (drinkId: number) => {
      await api.delete(PackagingApis.deletePackaging(drinkId))
    }

    const createReturn = async (body: { customerId: number | null; proformaId: number | null; drinkId: number; quantity: number }) => {
      await api.post(PackagingApis.createReturn(), body)
    }

    return { getPackaging, getBalances, getBalanceFilters, getBuyers, getOptions, createPackaging, deletePackaging, createReturn }
  }, [api])
}
