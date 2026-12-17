import { FeatureEnum } from '@/src/enum'

export interface IFeatureCatalogItem {
  code: FeatureEnum
  isEnabled: boolean
  isRequested: boolean
  // comes along with it
  requires: FeatureEnum[]
}
