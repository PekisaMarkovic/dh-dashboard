import { FeatureEnum } from '@/src/enum'

export interface IVariantType {
  variantTypeId: number
  code: string
  name: string
  position: number
}

export interface IVariant {
  variantId: number
  variantTypeId: number
  value: string
  // a product with it is tracked under the returnable packaging
  isReturnable: boolean
  variantType?: IVariantType
}

export interface IProductType {
  productTypeId: number
  code: FeatureEnum
  name: string
}
