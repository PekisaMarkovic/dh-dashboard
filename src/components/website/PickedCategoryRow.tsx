import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import IconButton from '@/src/components/core/buttons/IconButton'
import { ICONS } from '@/src/components/core/icons/paths'
import Badge from '@/src/components/core/indicators/Badge'
import Paragraph from '@/src/components/core/typography/Paragraph'

type Props = {
  categoryId: number
  name: string
  // a category without products is not shown on the site
  isEmpty: boolean
  index: number
  isFirst: boolean
  isLast: boolean
  onMove: (index: number, step: -1 | 1) => void
  onRemove: (categoryId: number) => void
}

// a picked category: its place and name, with up, down and remove
const PickedCategoryRow = ({ categoryId, name, isEmpty, index, isFirst, isLast, onMove, onRemove }: Props) => {
  const { t } = useTranslation(['website'])
  const handleUp = useCallback(() => onMove(index, -1), [onMove, index])
  const handleDown = useCallback(() => onMove(index, 1), [onMove, index])
  const handleRemove = useCallback(() => onRemove(categoryId), [onRemove, categoryId])

  return (
    <li className="flex items-center gap-3 rounded-lg border-1 border-solid border-light-grey-alt bg-white p-2 pr-3">
      <Badge text={String(index + 1)} tone="green" />
      <div className="min-w-0 flex-1">
        <Paragraph text={name} size="sm" color="black" weight="medium" noWrap />
        {isEmpty && <Paragraph text={t('website:categories.noProducts')} color="red" />}
      </div>
      <span className="flex shrink-0 items-center gap-1.5">
        <IconButton label={t('website:categories.up')} icon={ICONS.up} disabled={isFirst} onClick={handleUp} />
        <IconButton label={t('website:categories.down')} icon={ICONS.down} disabled={isLast} onClick={handleDown} />
        <IconButton danger label={t('website:categories.remove')} icon={ICONS.close} onClick={handleRemove} />
      </span>
    </li>
  )
}

export default PickedCategoryRow
