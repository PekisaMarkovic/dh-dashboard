export interface IProformaItem {
  proformaItemId: number
  // empty when the product was deleted after the proforma was made
  productId?: number | null
  code?: string | null
  name: string
  unitPrice: number
  quantity: number
  discountPercent: number
  lineTotal: number
}

export type ProformaStatus = 'active' | 'returned' | 'paid'

// the amounts include VAT
export interface IProformaStats {
  issued: number
  paid: number
  unpaid: number
  topDebtors: { customerId: number; name: string; amount: number }[]
}

// issued and paid per day (week or month for a long period), with VAT
export interface ISalesTrend {
  step: 'day' | 'week' | 'month'
  points: { date: string; issued: number; paid: number }[]
  issued: number
  // the same number of days just before
  previousIssued: number
}

export interface ITopProduct {
  name: string
  quantity: number
  amount: number
}

export interface ILowStockProduct {
  name: string
  code: string
  warehouseName: string
  quantity: number
  // the quantity it fell below
  threshold: number
}

export interface ILowStock {
  critical: ILowStockProduct[]
  warning: ILowStockProduct[]
}

export interface IProforma {
  proformaId: number
  number: string
  warehouseId: number
  warehouseName: string
  customerId?: number | null
  customerName?: string | null
  // the amount without VAT, the VAT and what is to be paid
  total: number
  vatAmount: number
  totalWithVat: number
  createdAt: string
  status: ProformaStatus
  returnedAt?: string | null
  paidAt?: string | null
  // what the buyer brought so far (partial payments, with VAT)
  paidAmount?: number
  createdByName?: string
  items?: IProformaItem[]
}

// the partial payments of a proforma, the amounts include VAT
export interface IProformaPayment {
  proformaPaymentId: number
  amount: number
  // YYYY-MM-DD
  paidOn: string
}

export interface IProformaPayments {
  total: number
  paidAmount: number
  payments: IProformaPayment[]
}
