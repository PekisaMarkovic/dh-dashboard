import { MouseEvent, useCallback } from 'react'
import { SelectOption } from '@/src/interfaces'

type Props = {
  option: SelectOption
  onRemove?: (option: SelectOption) => void
}

const MultySelectedOption = ({ option, onRemove }: Props) => {
  // the chip is inside the select: the click removes the option and does not open the list
  const handleRemove = useCallback(
    (event: MouseEvent) => {
      event.stopPropagation()
      onRemove?.(option)
    },
    [onRemove, option],
  )

  return (
    <p className="font-poppins text-sm flex flex-wrap gap-1.5 items-center bg-light-grey-transparent border-1 border-lighy-grey border-solid rounded-xxl px-2.5 py-0.5">
      {option.name}
      {onRemove && (
        <button type="button" aria-label={option.name} onClick={handleRemove} className="text-grey hover:text-red">
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </p>
  )
}

export default MultySelectedOption
