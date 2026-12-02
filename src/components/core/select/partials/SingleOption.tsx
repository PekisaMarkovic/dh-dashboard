import { useCallback } from 'react'
import { SelectOption } from '@/src/interfaces'
import GeneralIcons from '@/src/icons/general'
import Paragraph from '@/src/components/core/typography/Paragraph'

type Props = {
  checked: boolean
  onSelect: (option: SelectOption) => void
  option: SelectOption
  noWrap?: boolean
}

const SingleOption = ({ checked, onSelect, option, noWrap }: Props) => {
  const handleClick = useCallback(() => onSelect(option), [onSelect, option])

  return (
    <div className="flex items-center gap-x-1 px-4 py-2.5 hover:bg-light-grey-transparent" onClick={handleClick}>
      <div>
        <GeneralIcons type={checked ? 'Check' : 'UnCheck'} />
      </div>
      <div className="w-full overflow-hidden">
        <Paragraph size="sm" color="dark-grey" text={option.name} noWrap={noWrap} />
      </div>
    </div>
  )
}

export default SingleOption
