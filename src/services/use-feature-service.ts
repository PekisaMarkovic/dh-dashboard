import { useMemo } from 'react'
import FeatureApis from '@/src/api/features'
import { FeatureEnum } from '@/src/enum'
import { useApi } from '@/src/hooks/use-api'

export const useFeatureService = () => {
  const api = useApi()

  return useMemo(() => {
    const getFeatures = async () => {
      const { data } = await api.get<FeatureEnum[]>(FeatureApis.getFeatures())

      return data
    }

    return { getFeatures }
  }, [api])
}
