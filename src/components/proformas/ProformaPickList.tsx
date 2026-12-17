import { useTranslation } from 'react-i18next'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ProformaPickRow from '@/src/components/proformas/ProformaPickRow'
import { IProduct } from '@/src/interfaces'

type Props = {
  products: IProduct[]
  // the chosen quantity of every product (by productId)
  quantities: Record<number, number>
  priceOf: (product: IProduct) => number
  lineCentsOf: (product: IProduct, quantity: number) => number
  onQuantityChange: (productId: number, value: number) => void
}

// the "pick products" step: a table of the products of the warehouse with a quantity for each
const ProformaPickList = ({ products, quantities, priceOf, lineCentsOf, onQuantityChange }: Props) => {
  const { t } = useTranslation(['proforma', 'product'])

  return (
    <div>
      <div className="hidden md:block sticky top-0 z-2 bg-white border-b-1 border-b-light-grey-alt border-solid px-2 pb-3">
        <div className="grid grid-cols-[minmax(0,1fr)_110px_130px_150px_140px] gap-x-4">
          <div>
            <Heading text={t('proforma:table.name')} variant="2" size="sm" color="grey" weight="medium" />
          </div>
          <Heading text={t('proforma:table.inStock')} variant="2" size="sm" color="grey" weight="medium" />
          <Heading text={t('proforma:table.unitPrice')} variant="2" size="sm" color="grey" weight="medium" />
          <Heading text={t('proforma:table.quantity')} variant="2" size="sm" color="grey" weight="medium" />
          <div className="flex justify-end">
            <Heading text={t('proforma:table.lineTotal')} variant="2" size="sm" color="grey" weight="medium" />
          </div>
        </div>
      </div>

      {products.map((product) => {
        const quantity = quantities[product.productId] || 0

        return (
          <ProformaPickRow
            key={product.productId}
            product={product}
            price={priceOf(product)}
            quantity={quantity}
            lineCents={lineCentsOf(product, quantity)}
            onQuantityChange={onQuantityChange}
          />
        )
      })}

      {!products.length && <Paragraph text={t('product:empty')} size="sm" color="grey" className="py-4" />}
    </div>
  )
}

export default ProformaPickList
