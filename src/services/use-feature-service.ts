import { useMemo } from 'react'
import FeatureApis from '@/src/api/features'
import { FeatureEnum } from '@/src/enum'
import { useApi } from '@/src/hooks/use-api'
import { IFeatureCatalogItem } from '@/src/interfaces'

export const useFeatureService = () => {
  const api = useApi()

  return useMemo(() => {
    const getFeatures = async () => {
      const { data } = await api.get<FeatureEnum[]>(FeatureApis.getFeatures())

      return data
    }

    // every offered feature, with what the company has and asked for (admins only)
    const getCatalog = async () => {
      const { data } = await api.get<IFeatureCatalogItem[]>(FeatureApis.getCatalog())

      return data
    }

    const requestFeature = async (code: FeatureEnum) => {
      await api.post(FeatureApis.postRequest(code))
    }

    return { getFeatures, getCatalog, requestFeature }
  }, [api])
}
