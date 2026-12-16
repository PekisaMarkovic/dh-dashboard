import { useMemo } from 'react'
import PackagingApis from '@/src/api/packaging'
import { useApi } from '@/src/hooks/use-api'
import { IPackaging, IPackagingBalance } from '@/src/interfaces'

export const usePackagingService = () => {
  const api = useApi()

  return useMemo(() => {
    const getPackaging = async () => {
      const { data } = await api.get<IPackaging[]>(PackagingApis.getPackaging())

      return data
    }

    // what each customer has to bring back
    const getBalances = async () => {
      const { data } = await api.get<IPackagingBalance[]>(PackagingApis.getBalances())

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

    return { getPackaging, getBalances, getOptions, createPackaging, deletePackaging, createReturn }
  }, [api])
}
