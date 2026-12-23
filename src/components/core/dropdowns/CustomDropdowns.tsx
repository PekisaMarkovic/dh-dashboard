import { CustomDropdown } from '@/src/interfaces'
import SingleCustomDropdownOption from '@/src/components/core/dropdowns/partials/SingleCustomDropdownOption'

type Props = {
  dropdownOptions: CustomDropdown[]
  position?: string
}

const CustomDropdowns = ({ dropdownOptions, position }: Props) => {
  const defaultPosition = position || 'top-full right-0'

  return (
    <div className={`bg-white absolute ${defaultPosition} origin-top-right animate-dropdown-in py-1.5 border-1 border-lighy-grey rounded-sm z-5 w-max min-w-36 whitespace-nowrap border-solid`}>
      {dropdownOptions.map(({ textColor, content }, index) => {
        return <SingleCustomDropdownOption textColor={textColor} content={content} key={index} />
      })}
    </div>
  )
}

export default CustomDropdowns
