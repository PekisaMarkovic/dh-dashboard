import { useMemo } from 'react'
import ProformaApis from '@/src/api/proformas'
import { useApi } from '@/src/hooks/use-api'
import { IProforma, PageParams, Paginated } from '@/src/interfaces'
import { ProformaStatus } from '@/src/interfaces/proforma'

type ProformaItemBody = {
  productId: number
  quantity: number
  // the price for this proforma only, the price of the product is used when it is missing
  unitPrice?: number
  // 0 - 100, lowers the price of this product
  discountPercent?: number
}

type CreateProformaBody = {
  warehouseId?: number
  // the buyer, can be left out
  customerId?: number
  // a buyer typed by hand, when customerId is left out
  customerName?: string
  items: ProformaItemBody[]
}

type UpdateProformaBody = {
  // left out = unchanged, null = no buyer
  customerId?: number | null
  // a buyer typed by hand, used when customerId is null
  customerName?: string | null
  // all the items, they replace the old ones
  items: ProformaItemBody[]
}

export type ProformaListParams = PageParams & { customerId?: number; status?: ProformaStatus }

export const useProformaService = () => {
  const api = useApi()

  return useMemo(() => {
    const getProformas = async ({ search, ...paging }: ProformaListParams) => {
      const { data } = await api.get<Paginated<IProforma>>(ProformaApis.getProformas(), { params: { ...paging, search: search || undefined } })

      return data
    }

    const getProforma = async (proformaId: number) => {
      const { data } = await api.get<IProforma>(ProformaApis.getProforma(proformaId))

      return data
    }

    const createProforma = async (body: CreateProformaBody) => {
      const { data } = await api.post<IProforma>(ProformaApis.createProforma(), body)

      return data
    }

    const updateProforma = async (proformaId: number, body: UpdateProformaBody) => {
      const { data } = await api.patch<IProforma>(ProformaApis.patchProforma(proformaId), body)

      return data
    }

    // puts the products of the proforma back on the stock
    const returnProforma = async (proformaId: number) => {
      await api.post(ProformaApis.returnProforma(proformaId))
    }

    // the buyer paid, the products stay off the stock
    const payProforma = async (proformaId: number) => {
      await api.post(ProformaApis.payProforma(proformaId))
    }

    const getProformaPdf = async (proformaId: number) => {
      const { data } = await api.get<Blob>(ProformaApis.getProformaPdf(proformaId), { responseType: 'blob' })

      return data
    }

    return { getProformas, getProforma, createProforma, updateProforma, returnProforma, payProforma, getProformaPdf }
  }, [api])
}
