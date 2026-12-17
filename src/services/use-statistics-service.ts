import { useMemo } from 'react'
import StatisticsApis from '@/src/api/statistics'
import { useApi } from '@/src/hooks/use-api'
import { ILowStock, IProformaStats, ISalesTrend, ITopProduct } from '@/src/interfaces/proforma'

export const useStatisticsService = () => {
  const api = useApi()

  return useMemo(() => {
    // from and to are YYYY-MM-DD, both days are included
    const getProformaStats = async (from: string, to: string) => {
      const { data } = await api.get<IProformaStats>(StatisticsApis.getProformaStats(), { params: { from, to } })

      return data
    }

    const getSalesTrend = async (from: string, to: string) => {
      const { data } = await api.get<ISalesTrend>(StatisticsApis.getSalesTrend(), { params: { from, to } })

      return data
    }

    const getTopProducts = async (from: string, to: string) => {
      const { data } = await api.get<ITopProduct[]>(StatisticsApis.getTopProducts(), { params: { from, to } })

      return data
    }

    const getLowStock = async () => {
      const { data } = await api.get<ILowStock>(StatisticsApis.getLowStock())

      return data
    }

    return { getProformaStats, getSalesTrend, getTopProducts, getLowStock }
  }, [api])
}
