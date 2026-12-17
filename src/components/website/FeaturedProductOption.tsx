import { MouseEvent, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import LineIcon from '@/src/components/core/icons/LineIcon'
import { ICONS } from '@/src/components/core/icons/paths'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ProductImage from '@/src/components/products/ProductImage'
import { IProduct } from '@/src/interfaces'

type Props = {
  product: IProduct
  // the place in the list
  index: number
  // already picked: a click takes it out
  isAdded: boolean
  // the list is full and this one is not picked
  isDisabled: boolean
  // the arrow keys are on it
  isActive: boolean
  onToggle: (product: IProduct) => void
  onHover: (index: number) => void
}

// keeps the focus in the search so the list stays open
const keepFocus = (event: MouseEvent) => event.preventDefault()

// a product in the list of the product picker: its image, name and code, and whether it is added
const FeaturedProductOption = ({ product, index, isAdded, isDisabled, isActive, onToggle, onHover }: Props) => {
  const { t } = useTranslation(['website'])
  const handleClick = useCallback(() => {
    if (!isDisabled) onToggle(product)
  }, [isDisabled, onToggle, product])
  const handleHover = useCallback(() => onHover(index), [onHover, index])

  return (
    <li
      role="option"
      aria-selected={isAdded}
      aria-disabled={isDisabled}
      onMouseDown={keepFocus}
      onClick={handleClick}
      onMouseEnter={handleHover}
      className={`flex items-center gap-3 px-3 py-2 transition-colors ${isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${
        isActive && !isDisabled ? 'bg-green-transparent' : ''
      }`}
    >
      <ProductImage src={product.image?.url} alt={product.name} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Paragraph text={product.name} size="sm" color="black" weight="medium" noWrap />
        <Paragraph text={product.code} color="dark-grey" noWrap />
      </div>
      {isAdded ? (
        <Paragraph text={t('website:featured.added')} color="green" weight="medium" leftIcon={<LineIcon d={ICONS.check} strokeWidth={2.5} />} />
      ) : (
        !isDisabled && <Paragraph text={`+ ${t('website:featured.add')}`} color="green" weight="medium" />
      )}
    </li>
  )
}

export default FeaturedProductOption
