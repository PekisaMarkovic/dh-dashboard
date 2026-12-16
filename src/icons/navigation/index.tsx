import WarehouseIcon from '@/src/icons/navigation/WarehouseIcon'
import DrinkIcon from '@/src/icons/navigation/DrinkIcon'
import CategoryIcon from '@/src/icons/navigation/CategoryIcon'
import PackagingIcon from '@/src/icons/navigation/PackagingIcon'
import OrderIcon from '@/src/icons/navigation/OrderIcon'
import ProformaIcon from '@/src/icons/navigation/ProformaIcon'
import CompanyIcon from '@/src/icons/navigation/CompanyIcon'
import ImportIcon from '@/src/icons/navigation/ImportIcon'
import CustomerIcon from '@/src/icons/navigation/CustomerIcon'
import WebsiteIcon from '@/src/icons/navigation/WebsiteIcon'
import HomeIcon from '@/src/icons/navigation/HomeIcon'

export type NavigationIconType =
  | 'Warehouse'
  | 'Drink'
  | 'Category'
  | 'Packaging'
  | 'Order'
  | 'Customer'
  | 'Proforma'
  | 'Company'
  | 'Import'
  | 'Website'
  | 'Home'

interface Props extends React.SVGProps<SVGSVGElement> {
  type: NavigationIconType
}

const NavigationIcons = ({ type, ...rest }: Props) => {
  switch (type) {
    case 'Warehouse':
      return <WarehouseIcon {...rest} />
    case 'Drink':
      return <DrinkIcon {...rest} />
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
    case 'Website':
      return <WebsiteIcon {...rest} />

    default:
      return null
  }
}

export default NavigationIcons
