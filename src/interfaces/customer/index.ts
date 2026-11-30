export interface ICustomer {
  customerId: number
  // older customers may have no code
  code?: string | null
  name: string
  companyId: number
  createdAt: string
  updatedAt: string
  // the sum of the active proformas and of the sold ones, with VAT (only in the list)
  inProformas?: number
  paid?: number
}

// only what a select needs
export interface ICustomerOption {
  customerId: number
  name: string
}
