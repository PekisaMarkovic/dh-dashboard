import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import LineIcon from '@/src/components/core/icons/LineIcon'
import { ICONS } from '@/src/components/core/icons/paths'
import { CustomDropdown, CustomDropdownButton, Color } from '@/src/interfaces'

const withIcon = (icon: CustomDropdownButton['icon'], text: ReactNode) =>
  icon ? (
    <span className="flex items-center gap-x-2">
      <LineIcon d={ICONS[icon]} />
      {text}
    </span>
  ) : (
    text
  )

const SingleCustomDropdownOption = ({ content, textColor = 'black' }: CustomDropdown) => {
  const checkColor = (textColor: Color) => {
    switch (textColor) {
      case 'red':
        return `${textColor} bg-light-grey-transparent`

      default:
        return textColor
    }
  }

  switch (content.type) {
    case 'link':
      return (
        <Link
          className={`block font-poppins text-${checkColor(textColor)} py-2 px-2.5 cursor-pointer`}
          to={content.href}
          download={content.download}
          target={content.target}
        >
          {withIcon(content.icon, content.text)}
        </Link>
      )

    case 'button':
      return (
        <p className={`font-poppins text-${checkColor(textColor)} py-2 px-2.5  cursor-pointer`} onClick={content.onClick}>
          {withIcon(content.icon, content.text)}
        </p>
      )
  }
}

export default SingleCustomDropdownOption
