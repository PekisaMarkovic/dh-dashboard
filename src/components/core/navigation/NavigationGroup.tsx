import { PropsWithChildren, ReactNode, useState } from 'react'
import LineIcon from '@/src/components/core/icons/LineIcon'
import { ICONS } from '@/src/components/core/icons/paths'

type Props = {
  text: string
  leftIcon?: ReactNode
  // open from the start, e.g. while one of its pages is shown
  defaultOpen?: boolean
}

// a side menu button that opens and closes the links of its group
const NavigationGroup = ({ text, leftIcon, defaultOpen = false, children }: PropsWithChildren<Props>) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="flex flex-col">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-x-1 py-2.5 px-1 rounded-sm border-1 border-solid border-light-grey-alt font-poppins text-sm font-medium text-grey-secondary transition-colors hover:border-green ${isOpen ? 'bg-light-grey-transparent' : ''}`}
      >
        {leftIcon}
        {text}
        <span
          className={`ml-auto mr-1 flex h-6 w-6 items-center justify-center rounded-full ${isOpen ? 'bg-green-transparent text-green' : 'bg-light-grey-transparent text-dark-grey'}`}
        >
          <LineIcon d={ICONS.down} className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} strokeWidth={3} />
        </span>
      </button>

      {/* the height grows from 0 (rows 0fr -> 1fr) while the links slide down and fade in; the line shows what belongs to the group */}
      <div
        aria-hidden={!isOpen}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out ${isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div
            className={`mt-1 ml-4 pl-2 flex flex-col gap-y-1 border-l-2 border-solid border-light-grey-alt transition-transform duration-300 ease-out ${isOpen ? 'translate-y-0' : '-translate-y-3'}`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default NavigationGroup
