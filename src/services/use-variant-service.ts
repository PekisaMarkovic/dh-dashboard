import { useMemo } from 'react'
import VariantApis from '@/src/api/variants'
import { useApi } from '@/src/hooks/use-api'
import { IProductType, IVariant, IVariantType } from '@/src/interfaces'

export type VariantBody = { value: string; isReturnable?: boolean; productIds?: number[] }

export const useVariantService = () => {
  const api = useApi()

  return useMemo(() => {
    // the types of variants and the variants of the company
    const getVariants = async () => {
      const { data } = await api.get<{ types: IVariantType[]; variants: IVariant[] }>(VariantApis.getVariants())

      return data
    }

    // only a type and a value: the existing one when the company already has it
    const createVariant = async (body: VariantBody & { variantTypeId: number }) => {
      const { data } = await api.post<IVariant>(VariantApis.createVariant(), body)

      return data
    }

    const updateVariant = async (variantId: number, body: VariantBody) => {
      await api.patch(VariantApis.updateVariant(variantId), body)
    }

    // the products with the variants each of them has
    const getProductOptions = async () => {
      const { data } = await api.get<{ productId: number; name: string; variantIds: number[] }[]>(VariantApis.getProductOptions())

      return data
    }

    // the types of products the company has, one tab each
    const getProductTypes = async () => {
      const { data } = await api.get<IProductType[]>(VariantApis.getProductTypes())

      return data
    }

    return { getVariants, createVariant, updateVariant, getProductOptions, getProductTypes }
  }, [api])
}
