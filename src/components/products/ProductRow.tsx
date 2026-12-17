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
import Tag from '@/src/components/core/indicators/Tag'

type Props = {
  product: IProduct
  warehouseName: string
  dropdownOptions: CustomDropdown[]
}

const ProductRow = ({ product, warehouseName, dropdownOptions }: Props) => {
  const { t } = useTranslation(['product'])
  const level = getStockLevel(product)

  return (
    <DefaultTableRowContainer isCentered cols={6} className={STOCK_ROW_CLASS[level]} dropdownOptions={dropdownOptions}>
      <TableCell label={t('product:table.code')}>
        {/* the image first, then the code */}
        <div className="flex items-center gap-x-3">
          <ProductImage src={product.image?.url} alt={product.image?.altText || product.name} />
          <Paragraph text={product.code || '-'} size="sm" color="black" noWrap />
        </div>
      </TableCell>
      <TableCell isTitle label={t('product:table.name')} className="col-span-2 order-first md:order-none">
        <ClampedText text={product.name} />
        {product.isHiddenOnWeb && <Badge text={t('product:hiddenOnWeb')} tone="grey" />}
        {!!product.categories?.length && (
          <div className="mt-1 flex flex-wrap gap-1">
            {[...product.categories]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((category) => (
                <Tag key={category.categoryId} text={category.name} />
              ))}
          </div>
        )}
      </TableCell>
      <TableCell label={t('product:table.warehouse')}>
        <Paragraph text={warehouseName} size="sm" color="black" />
      </TableCell>
      <TableCell label={t('product:table.price')}>
        <Paragraph text={formatPrice(product.price)} size="sm" color="black" noWrap />
      </TableCell>
      <TableCell label={t('product:table.quantity')}>
        <p className={`font-poppins text-sm whitespace-nowrap ${level === 'ok' && product.quantity === 0 ? 'text-red' : STOCK_TEXT_CLASS[level]}`}>
          {product.quantity === 0 ? t('product:lowStock') : product.quantity}
        </p>
      </TableCell>
    </DefaultTableRowContainer>
  )
}

export default ProductRow
