import { useTranslation } from 'react-i18next'
import Heading from '@/src/components/core/typography/Heading'
import ProformaLineRow from '@/src/components/proformas/ProformaLineRow'
import { IProduct } from '@/src/interfaces'

type Props = {
  products: IProduct[]
  // the quantity of every product that is on the proforma (by productId)
  quantities: Record<number, number>
  priceOf: (product: IProduct) => number
  discountOf: (product: IProduct) => number
  lineCentsOf: (product: IProduct, quantity: number) => number
  onQuantityChange: (productId: number, value: number) => void
  onPriceChange: (productId: number, value: number) => void
  onDiscountChange: (productId: number, value: number) => void
  onRemove: (productId: number) => void
}

// the products that are on the proforma, with their quantity, price and discount
const ProformaLinesList = ({
  products,
  quantities,
  priceOf,
  discountOf,
  lineCentsOf,
  onQuantityChange,
  onPriceChange,
  onDiscountChange,
  onRemove,
}: Props) => {
  const { t } = useTranslation(['proforma'])

  return (
    <div>
      <div className="hidden md:block sticky top-0 z-2 bg-white border-b-1 border-b-light-grey-alt border-solid px-2 pb-3">
        <div className="grid grid-cols-[minmax(0,1fr)_150px_120px_100px_110px_80px] gap-x-4">
          <div>
            <Heading text={t('proforma:table.name')} variant="2" size="sm" color="grey" weight="medium" />
          </div>
          <Heading text={t('proforma:table.quantity')} variant="2" size="sm" color="grey" weight="medium" />
          <Heading text={t('proforma:table.unitPrice')} variant="2" size="sm" color="grey" weight="medium" />
          <Heading text={t('proforma:table.discount')} variant="2" size="sm" color="grey" weight="medium" />
          <div className="flex justify-end">
            <Heading text={t('proforma:table.lineTotal')} variant="2" size="sm" color="grey" weight="medium" />
          </div>
          <span />
        </div>
      </div>

      {products.map((product) => (
        <ProformaLineRow
          key={product.productId}
          product={product}
          quantity={quantities[product.productId]}
          price={priceOf(product)}
          discount={discountOf(product)}
          lineCents={lineCentsOf(product, quantities[product.productId])}
          onQuantityChange={onQuantityChange}
          onPriceChange={onPriceChange}
          onDiscountChange={onDiscountChange}
          onRemove={onRemove}
        />
      ))}
    </div>
  )
}

export default ProformaLinesList
