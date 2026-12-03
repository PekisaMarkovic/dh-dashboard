import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import IconButton from '@/src/components/core/buttons/IconButton'
import { ICONS } from '@/src/components/core/icons/paths'
import InputText from '@/src/components/core/input/InputText'
import InputTextarea from '@/src/components/core/input/InputTextarea'
import Badge from '@/src/components/core/indicators/Badge'
import { IFaqItem } from '@/src/interfaces'

type Props = {
  index: number
  initValue: IFaqItem
  isFirst: boolean
  isLast: boolean
  onMove: (index: number, step: -1 | 1) => void
  onRemove: (index: number) => void
}

// one question of a FAQ with its answer, with up, down and remove
const FaqItemFields = ({ index, initValue, isFirst, isLast, onMove, onRemove }: Props) => {
  const { t } = useTranslation(['website'])
  const handleUp = useCallback(() => onMove(index, -1), [onMove, index])
  const handleDown = useCallback(() => onMove(index, 1), [onMove, index])
  const handleRemove = useCallback(() => onRemove(index), [onRemove, index])

  return (
    <li className="flex flex-col gap-3 rounded-lg border-1 border-solid border-light-grey-alt bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <Badge text={String(index + 1)} tone="green" />
        <span className="flex gap-1.5">
          <IconButton label={t('website:faq.up')} icon={ICONS.up} disabled={isFirst} onClick={handleUp} />
          <IconButton label={t('website:faq.down')} icon={ICONS.down} disabled={isLast} onClick={handleDown} />
          <IconButton danger label={t('website:faq.remove')} icon={ICONS.close} onClick={handleRemove} />
        </span>
      </div>
      <InputText
        isRequired
        name={`faq.${index}.question`}
        initValue={initValue.question}
        label={t('website:faq.question')}
        placeholder={t('website:faq.questionPlaceholder')}
      />
      <InputTextarea
        isRequired
        name={`faq.${index}.answer`}
        initValue={initValue.answer}
        label={t('website:faq.answer')}
        placeholder={t('website:faq.answerPlaceholder')}
        maxChar={1000}
      />
    </li>
  )
}

export default FaqItemFields
