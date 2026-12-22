import { useMemo } from 'react'
import ProductApis from '@/src/api/products'
import { useApi } from '@/src/hooks/use-api'
import { IProduct, PageParams, Paginated } from '@/src/interfaces'

type UpdateProductBody = {
  code: string
  name: string
  // empty removes it
  description: string
  price: number
  quantity: number
  warningQuantity: number
  criticalQuantity: number
  isHiddenOnWeb: boolean
  // the sent list replaces the categories of the product
  categoryIds: number[]
  variantIds: number[]
}

type CreateProductBody = UpdateProductBody & {
  warehouseId: number
  productTypeId?: number
}

export type ProductStockFilter = 'warning' | 'critical'

export type ProductSort = 'price_asc' | 'price_desc'

export type ProductListParams = PageParams & {
  warehouseId?: number
  stockLevel?: ProductStockFilter
  categoryIds?: string
  sort?: ProductSort
  productTypeId?: number
}

export type StockDigestResult = { critical: number; warning: number; recipients: number }

export const useProductService = () => {
  const api = useApi()

  return useMemo(() => {
    // one page of products; without a warehouse it is the products of all warehouses
    // categoryIds: "1,4" = the products in any of these categories
    const getProducts = async ({ search, ...params }: ProductListParams) => {
      const { data } = await api.get<Paginated<IProduct>>(ProductApis.getProducts(), {
        params: { ...params, search: search || undefined },
      })

      return data
    }

    // the first free article code of the company of the warehouse
    const getNextCode = async (warehouseId: number) => {
      const { data } = await api.get<{ code: string }>(ProductApis.nextCode(), { params: { warehouseId } })

      return data.code
    }

    const createProduct = async (body: CreateProductBody) => {
      const { data } = await api.post<IProduct>(ProductApis.createProduct(), body)

      return data
    }

    const updateProduct = async (productId: number, body: UpdateProductBody) => {
      const { data } = await api.patch<IProduct>(ProductApis.patchProduct(productId), body)

      return data
    }

    // the api makes a WebP (at most 1200x1200) of any jpg / png / webp and replaces the old image
    const uploadProductImage = async (productId: number, file: File) => {
      const body = new FormData()
      body.append('file', file)
      // the api sends json by default, which would turn the form data into json and lose the file
      const { data } = await api.put<IProduct>(ProductApis.productImage(productId), body, { headers: { 'Content-Type': 'multipart/form-data' } })

      return data
    }

    const deleteProductImage = async (productId: number) => {
      await api.delete(ProductApis.productImage(productId))
    }

    const deleteProduct = async (productId: number) => {
      await api.delete(ProductApis.deleteProduct(productId))
    }

    // not used by any button right now (the button on the products page was taken away, it can come back).
    // Sends the overview of the low stock to all employees right now (the same email as the one at 8:00)
    const sendStockDigest = async () => {
      const { data } = await api.post<StockDigestResult>(ProductApis.sendStockDigest())

      return data
    }

    return { getProducts, getNextCode, createProduct, updateProduct, uploadProductImage, deleteProductImage, deleteProduct, sendStockDigest }
  }, [api])
}
