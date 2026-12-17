import WarehouseIcon from '@/src/icons/navigation/WarehouseIcon'
import ProductIcon from '@/src/icons/navigation/ProductIcon'
import CategoryIcon from '@/src/icons/navigation/CategoryIcon'
import PackagingIcon from '@/src/icons/navigation/PackagingIcon'
import OrderIcon from '@/src/icons/navigation/OrderIcon'
import ProformaIcon from '@/src/icons/navigation/ProformaIcon'
import CompanyIcon from '@/src/icons/navigation/CompanyIcon'
import ImportIcon from '@/src/icons/navigation/ImportIcon'
import CustomerIcon from '@/src/icons/navigation/CustomerIcon'
import WebsiteIcon from '@/src/icons/navigation/WebsiteIcon'
import VariantIcon from '@/src/icons/navigation/VariantIcon'
import CatalogIcon from '@/src/icons/navigation/CatalogIcon'
import HomeIcon from '@/src/icons/navigation/HomeIcon'

export type NavigationIconType =
  | 'Warehouse'
  | 'Product'
  | 'Category'
  | 'Packaging'
  | 'Order'
  | 'Customer'
  | 'Proforma'
  | 'Company'
  | 'Import'
  | 'Website'
  | 'Home'
  | 'Catalog'
  | 'Variant'

interface Props extends React.SVGProps<SVGSVGElement> {
  type: NavigationIconType
}

const NavigationIcons = ({ type, ...rest }: Props) => {
  switch (type) {
    case 'Warehouse':
      return <WarehouseIcon {...rest} />
    case 'Product':
      return <ProductIcon {...rest} />
    case 'Category':
      return <CategoryIcon {...rest} />
    case 'Packaging':
      return <PackagingIcon {...rest} />
    case 'Order':
      return <OrderIcon {...rest} />
    case 'Customer':
      return <CustomerIcon {...rest} />
    case 'Proforma':
      return <ProformaIcon {...rest} />
    case 'Import':
      return <ImportIcon {...rest} />
    case 'Company':
      return <CompanyIcon {...rest} />
    case 'Home':
      return <HomeIcon {...rest} />
    case 'Variant':
      return <VariantIcon {...rest} />
    case 'Catalog':
      return <CatalogIcon {...rest} />
    case 'Website':
      return <WebsiteIcon {...rest} />

    default:
      return null
  }
}

export default NavigationIcons
