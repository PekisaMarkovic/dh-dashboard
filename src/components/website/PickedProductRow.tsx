import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import IconButton from '@/src/components/core/buttons/IconButton'
import { ICONS } from '@/src/components/core/icons/paths'
import Badge from '@/src/components/core/indicators/Badge'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ProductImage from '@/src/components/products/ProductImage'
import { IWebsiteSection } from '@/src/interfaces'

type Props = {
  product: IWebsiteSection['products'][number]
  // the place of the product on the site, from 0
  index: number
  isFirst: boolean
  isLast: boolean
  onMove: (index: number, step: -1 | 1) => void
  onRemove: (productId: number) => void
}

// a picked recommended product: its place, image and name, with up, down and remove
const PickedProductRow = ({ product, index, isFirst, isLast, onMove, onRemove }: Props) => {
  const { t } = useTranslation(['website'])
  const handleUp = useCallback(() => onMove(index, -1), [onMove, index])
  const handleDown = useCallback(() => onMove(index, 1), [onMove, index])
  const handleRemove = useCallback(() => onRemove(product.productId), [onRemove, product.productId])

  return (
    <li className="flex items-center gap-3 rounded-lg border-1 border-solid border-light-grey-alt bg-white p-2 pr-3 transition-shadow hover:shadow-md">
      <Badge text={String(index + 1)} tone="green" />
      <ProductImage src={product.imageUrl} alt={product.name} size="md" />
      <div className="min-w-0 flex-1">
        <Paragraph text={product.name} size="sm" color="black" weight="medium" noWrap />
      </div>
      <span className="flex shrink-0 items-center gap-1.5">
        <IconButton label={t('website:featured.up')} icon={ICONS.up} disabled={isFirst} onClick={handleUp} />
        <IconButton label={t('website:featured.down')} icon={ICONS.down} disabled={isLast} onClick={handleDown} />
        <IconButton danger label={t('website:featured.remove')} icon={ICONS.close} onClick={handleRemove} />
      </span>
    </li>
  )
}

export default PickedProductRow
