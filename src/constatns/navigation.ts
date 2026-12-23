import { NavigationIconType } from '@/src/icons/navigation'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { FeatureEnum } from '@/src/enum'

export interface IMenuLink {
  text: string
  icon: NavigationIconType
  link: string
  adminOnly?: boolean
  // shown only when the company has it
  feature?: FeatureEnum
  // under "Proizvodi", which opens and closes; the grouped links stand next to each other
  isInProducts?: boolean
}

// the home page first, then the most used: proforma, products, customers, then the warehouses that are set up once
export const LEFT_SIDE_MENU_LINKS: IMenuLink[] = [
  { text: 'home', icon: 'Home', link: ROUTE_NAMES.home },
  { text: 'proformas', icon: 'Proforma', link: ROUTE_NAMES.proformas, feature: FeatureEnum.PROFORMAS },
  { text: 'orders', icon: 'Order', link: ROUTE_NAMES.orders, feature: FeatureEnum.ORDERS },
  { text: 'products', icon: 'Product', link: ROUTE_NAMES.products, feature: FeatureEnum.PRODUCTS, isInProducts: true },
  { text: 'variants', icon: 'Variant', link: ROUTE_NAMES.variants, feature: FeatureEnum.PRODUCTS, isInProducts: true },
  { text: 'packaging', icon: 'Packaging', link: ROUTE_NAMES.packaging, feature: FeatureEnum.PACKAGING, isInProducts: true },
  { text: 'categories', icon: 'Category', link: ROUTE_NAMES.categories, feature: FeatureEnum.CATEGORIES, isInProducts: true },
  { text: 'purchaseImport', icon: 'Import', link: ROUTE_NAMES.purchaseImport, adminOnly: true, feature: FeatureEnum.PURCHASE_IMPORT },
  { text: 'customers', icon: 'Customer', link: ROUTE_NAMES.customers, feature: FeatureEnum.PROFORMAS },
  { text: 'warehouses', icon: 'Warehouse', link: ROUTE_NAMES.warehouses, feature: FeatureEnum.WAREHOUSES },
  { text: 'company', icon: 'Company', link: ROUTE_NAMES.company, adminOnly: true },
  { text: 'website', icon: 'Website', link: ROUTE_NAMES.website, adminOnly: true, feature: FeatureEnum.WEBSITE },
]

// a link, or the links that open and close together
export type MenuItem = IMenuLink | IMenuLink[]

// the grouped links (they stand next to each other) become one item; a group of one would only be one click more
export const groupMenuLinks = (links: IMenuLink[]) =>
  links
    .reduce<MenuItem[]>((items, link) => {
      if (!link.isInProducts) return [...items, link]

      const last = items[items.length - 1]
      if (Array.isArray(last)) last.push(link)
      else items.push([link])

      return items
    }, [])
    .map((item) => (Array.isArray(item) && item.length === 1 ? item[0] : item))

export const TOP_MENU_LINKS_FOR_TRANSLATIONS = [...LEFT_SIDE_MENU_LINKS.map((e) => e.link), ROUTE_NAMES.profile]
