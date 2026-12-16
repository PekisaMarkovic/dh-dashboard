export interface IDrink {
  drinkId: number
  code: string
  name: string
  // a short text for the detail of the drink on the site (at most 150 characters)
  description: string | null
  price: number
  quantity: number
  // below this quantity the drink is orange (0 = off)
  warningQuantity: number
  // below this quantity the drink has to be bought again and is red (0 = off)
  criticalQuantity: number
  warehouseId: number
  companyId: number
  // not shown on the site
  isHiddenOnWeb: boolean
  // the image of the drink (WebP, at most 1200x1200), null = no image
  image: IImage | null
  // the categories of the drink (the lists and the detail load them)
  categories?: ICategory[]
}

// a category of drinks of the company (Pivo, Vino...), a drink can be in several
export interface ICategory {
  categoryId: number
  name: string
  // only in the list of the categories: how many drinks are in it
  drinksCount?: number
}

// a drink with returnable packaging, or one that can get it
export interface IPackaging {
  drinkId: number
  code: string
  name: string
}

// the options of the filters of what is owed
export interface IPackagingFilters {
  buyers: string[]
  drinks: { drinkId: number; name: string }[]
}

// a buyer with everything it has to bring back
export interface IPackagingBuyer {
  customerId: number | null
  proformaId: number | null
  customerName: string
  drinks: { drinkId: number; drinkName: string; drinkCode: string | null; quantity: number }[]
}

// what a customer has to bring back
export interface IPackagingBalance {
  // null: the buyer is not a saved customer, then the proforma owes and the name is the typed one or "-"
  customerId: number | null
  proformaId: number | null
  customerName: string
  drinkId: number
  drinkName: string
  drinkCode: string | null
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
  // how many drinks it has and what they are worth in cents, calculated by the api
  drinksCount: number
  totalValueCents: number
}
