import { NavigationIconType } from '@/src/icons/navigation'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { FeatureEnum } from '@/src/enum'

interface IMenuLink {
  text: string
  icon: NavigationIconType
  link: string
  adminOnly?: boolean
  // shown only when the company has it
  feature?: FeatureEnum
}

// the home page first, then the most used: proforma, drinks, customers, then the warehouses that are set up once
export const LEFT_SIDE_MENU_LINKS: IMenuLink[] = [
  { text: 'home', icon: 'Home', link: ROUTE_NAMES.home },
  { text: 'proformas', icon: 'Proforma', link: ROUTE_NAMES.proformas, feature: FeatureEnum.PROFORMAS },
  { text: 'orders', icon: 'Order', link: ROUTE_NAMES.orders, feature: FeatureEnum.ORDERS },
  { text: 'drinks', icon: 'Drink', link: ROUTE_NAMES.drinks, feature: FeatureEnum.DRINKS },
  { text: 'packaging', icon: 'Packaging', link: ROUTE_NAMES.packaging, feature: FeatureEnum.PACKAGING },
  { text: 'categories', icon: 'Category', link: ROUTE_NAMES.categories, feature: FeatureEnum.CATEGORIES },
  { text: 'purchaseImport', icon: 'Import', link: ROUTE_NAMES.purchaseImport, adminOnly: true, feature: FeatureEnum.PURCHASE_IMPORT },
  { text: 'customers', icon: 'Customer', link: ROUTE_NAMES.customers, feature: FeatureEnum.PROFORMAS },
  { text: 'warehouses', icon: 'Warehouse', link: ROUTE_NAMES.warehouses, feature: FeatureEnum.WAREHOUSES },
  { text: 'company', icon: 'Company', link: ROUTE_NAMES.company, adminOnly: true },
  { text: 'website', icon: 'Website', link: ROUTE_NAMES.website, adminOnly: true, feature: FeatureEnum.WEBSITE },
]

export const TOP_MENU_LINKS_FOR_TRANSLATIONS = [...LEFT_SIDE_MENU_LINKS.map((e) => e.link), ROUTE_NAMES.profile]
