import { useTranslation } from 'react-i18next'
import ProductImage from '@/src/components/products/ProductImage'
import Badge from '@/src/components/core/indicators/Badge'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ClampedText from '@/src/components/core/typography/ClampedText'
import DefaultTableRowContainer from '@/src/components/table/DefaultTableRowContainer'
import TableCell from '@/src/components/table/TableCell'
import { CustomDropdown, IProduct } from '@/src/interfaces'
import { formatPrice } from '@/src/utils/money'
import { getStockLevel, STOCK_ROW_CLASS, STOCK_TEXT_CLASS } from '@/src/utils/stock'

type Props = {
  product: IProduct
  dropdownOptions: CustomDropdown[]
}

const WarehouseProductRow = ({ product, dropdownOptions }: Props) => {
  const { t } = useTranslation(['warehouse'])
  const level = getStockLevel(product)

  return (
    <DefaultTableRowContainer isCentered cols={5} className={STOCK_ROW_CLASS[level]} dropdownOptions={dropdownOptions}>
      <TableCell label={t('warehouse:table.code')}>
        <Paragraph text={product.code || '-'} size="sm" color="black" noWrap />
      </TableCell>
      <TableCell isTitle label={t('warehouse:table.name')} className="col-span-2 order-first md:order-none">
        <div className="flex items-center gap-x-3">
          <ProductImage src={product.image?.url} alt={product.image?.altText || product.name} />
          <ClampedText text={product.name} />
          {product.isHiddenOnWeb && <Badge text={t('warehouse:hiddenOnWeb')} tone="grey" />}
        </div>
      </TableCell>
      <TableCell label={t('warehouse:table.price')}>
        <Paragraph text={formatPrice(product.price)} size="sm" color="black" noWrap />
      </TableCell>
      <TableCell label={t('warehouse:table.quantity')}>
        <p className={`font-poppins text-sm whitespace-nowrap ${level === 'ok' && product.quantity === 0 ? 'text-red' : STOCK_TEXT_CLASS[level]}`}>
          {product.quantity}
        </p>
      </TableCell>
    </DefaultTableRowContainer>
  )
}

export default WarehouseProductRow
