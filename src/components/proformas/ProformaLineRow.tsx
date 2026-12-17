import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import DecimalInput from '@/src/components/core/input/DecimalInput'
import QuantityInput from '@/src/components/core/input/QuantityInput'
import ProductImage from '@/src/components/products/ProductImage'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ClampedText from '@/src/components/core/typography/ClampedText'
import TableCell from '@/src/components/table/TableCell'
import { IProduct } from '@/src/interfaces'
import { formatCents } from '@/src/utils/money'
import { getStockLevel, STOCK_ROW_CLASS } from '@/src/utils/stock'

type Props = {
  product: IProduct
  quantity: number
  price: number
  discount: number
  lineCents: number
  onQuantityChange: (productId: number, value: number) => void
  onPriceChange: (productId: number, value: number) => void
  onDiscountChange: (productId: number, value: number) => void
  onRemove: (productId: number) => void
}

// a product that is on the proforma, its quantity, price and discount can still be changed
const ProformaLineRow = ({ product, quantity, price, discount, lineCents, onQuantityChange, onPriceChange, onDiscountChange, onRemove }: Props) => {
  const { t } = useTranslation(['proforma'])
  const { productId } = product
  const handleQuantityChange = useCallback((value: number) => onQuantityChange(productId, value), [onQuantityChange, productId])
  const handlePriceChange = useCallback((value: number) => onPriceChange(productId, value), [onPriceChange, productId])
  const handleDiscountChange = useCallback((value: number) => onDiscountChange(productId, value), [onDiscountChange, productId])
  const handleRemove = useCallback(() => onRemove(productId), [onRemove, productId])

  return (
    <div
      className={`grid grid-cols-2 gap-x-3 gap-y-3 md:grid-cols-[minmax(0,1fr)_150px_120px_100px_110px_80px] md:gap-x-4 items-center px-2 py-3 md:py-2 border-b-1 border-b-light-grey-alt border-solid last:border-b-0 ${STOCK_ROW_CLASS[getStockLevel(product)]}`}
    >
      <TableCell isDense className="col-span-2 md:col-span-1">
        <div className="flex items-center gap-x-3">
          <ProductImage src={product.image?.url} alt={product.image?.altText || product.name} />
          <ClampedText text={product.name} />
        </div>
      </TableCell>
      <TableCell isDense label={t('proforma:table.quantity')}>
        <QuantityInput ariaLabel={product.name} value={quantity} min={1} onChange={handleQuantityChange} />
      </TableCell>
      <TableCell isDense label={t('proforma:table.unitPrice')}>
        <DecimalInput
          ariaLabel={`${t('proforma:table.unitPrice')} ${product.name}`}
          value={price}
          decimals={3}
          isPrice
          onChange={handlePriceChange}
        />
      </TableCell>
      <TableCell isDense label={t('proforma:table.discount')}>
        <DecimalInput
          ariaLabel={`${t('proforma:table.discount')} ${product.name}`}
          value={discount}
          max={100}
          suffix="%"
          onChange={handleDiscountChange}
        />
      </TableCell>
      <TableCell isDense label={t('proforma:table.lineTotal')} className="md:flex md:justify-end">
        <Paragraph text={formatCents(lineCents)} size="sm" color="black" />
      </TableCell>
      <div className="flex justify-end">
        <button type="button" className="font-poppins text-sm text-red hover:underline py-1 px-2" onClick={handleRemove}>
          {t('proforma:remove')}
        </button>
      </div>
    </div>
  )
}

export default ProformaLineRow
