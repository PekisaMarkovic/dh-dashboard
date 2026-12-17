import { IVariant } from '@/src/interfaces/variant'
export interface IProduct {
  productTypeId: number
  // the name without the variants, null = never taken apart
  baseName: string | null
  variants?: IVariant[]
  productId: number
  code: string
  name: string
  // a short text for the detail of the product on the site (at most 150 characters)
  description: string | null
  price: number
  quantity: number
  // below this quantity the product is orange (0 = off)
  warningQuantity: number
  // below this quantity the product has to be bought again and is red (0 = off)
  criticalQuantity: number
  warehouseId: number
  companyId: number
  // not shown on the site
  isHiddenOnWeb: boolean
  // the image of the product (WebP, at most 1200x1200), null = no image
  image: IImage | null
  // the categories of the product (the lists and the detail load them)
  categories?: ICategory[]
}

// a category of products of the company (Pivo, Vino...), a product can be in several
export interface ICategory {
  categoryId: number
  name: string
  // only in the list of the categories: how many products are in it
  productsCount?: number
}

// a product with returnable packaging, or one that can get it
export interface IPackaging {
  productId: number
  code: string
  name: string
}

// the options of the filters of what is owed
export interface IPackagingFilters {
  buyers: string[]
  products: { productId: number; name: string }[]
}

// what a customer has to bring back
export interface IPackagingBalance {
  // null: the buyer is not a saved customer, then the proforma owes and the name is the typed one or "-"
  customerId: number | null
  proformaId: number | null
  customerName: string
  productId: number
  productName: string
  quantity: number
}

export interface IImage {
  imageId: number
  // public address of the file
  url: string
  mimeType: string
  // bytes
  size: number
  width: number
  height: number
  altText: string | null
}

export interface IWarehouse {
  warehouseId: number
  name: string
  companyId: number
  // the preselected warehouse of the company, only one is default
  isDefault: boolean
  // how many products it has and what they are worth in cents, calculated by the api
  productsCount: number
  totalValueCents: number
}
