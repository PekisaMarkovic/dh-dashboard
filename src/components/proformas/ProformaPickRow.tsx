import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import ProductImage from '@/src/components/products/ProductImage'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ClampedText from '@/src/components/core/typography/ClampedText'
import QuantityInput from '@/src/components/core/input/QuantityInput'
import TableCell from '@/src/components/table/TableCell'
import { IProduct } from '@/src/interfaces'
import { formatCents, formatPrice } from '@/src/utils/money'
import { getStockLevel, STOCK_ROW_CLASS, STOCK_TEXT_CLASS } from '@/src/utils/stock'

type Props = {
  product: IProduct
  price: number
  quantity: number
  lineCents: number
  onQuantityChange: (productId: number, value: number) => void
}

// a product in the "pick products" step: how many of it should go on the proforma
const ProformaPickRow = ({ product, price, quantity, lineCents, onQuantityChange }: Props) => {
  const { t } = useTranslation(['proforma'])
  const level = getStockLevel(product)
  const handleQuantityChange = useCallback((value: number) => onQuantityChange(product.productId, value), [onQuantityChange, product.productId])

  return (
    <div
      className={`grid grid-cols-2 gap-x-3 gap-y-2 md:grid-cols-[minmax(0,1fr)_110px_130px_150px_140px] md:gap-x-4 items-center px-2 py-3 md:py-1 border-b-1 border-b-light-grey-alt border-solid last:border-b-0 ${STOCK_ROW_CLASS[level]}`}
    >
      <TableCell isDense className="col-span-2 md:col-span-1">
        <div className="flex items-center gap-x-3">
          <ProductImage src={product.image?.url} alt={product.image?.altText || product.name} />
          <ClampedText text={product.name} />
        </div>
      </TableCell>
      <TableCell isDense label={t('proforma:table.inStock')}>
        <p className={`font-poppins text-sm ${level === 'ok' && product.quantity === 0 ? 'text-red' : STOCK_TEXT_CLASS[level]}`}>
          {product.quantity === 0 ? t('proforma:outOfStock') : product.quantity}
        </p>
      </TableCell>
      <TableCell isDense label={t('proforma:table.unitPrice')}>
        <Paragraph text={formatPrice(price)} size="sm" color="black" />
      </TableCell>
      <TableCell isDense label={t('proforma:table.quantity')}>
        <QuantityInput ariaLabel={product.name} value={quantity} onChange={handleQuantityChange} />
      </TableCell>
      <TableCell isDense label={t('proforma:table.lineTotal')} className="md:flex md:justify-end">
        <Paragraph text={quantity ? formatCents(lineCents) : '-'} size="sm" color="black" />
      </TableCell>
    </div>
  )
}

export default ProformaPickRow
