import { HTMLAttributeAnchorTarget, ReactNode } from 'react'
import type { ICONS } from '@/src/components/core/icons/paths'
import { Color } from '@/src/interfaces'

// the same action has the same icon in every table, so the icons are named after the action
export type DropdownIcon = keyof typeof ICONS

export type CustomDropdownLink = {
  type: 'link'
  text: string | ReactNode
  icon?: DropdownIcon
  href: string
  target?: HTMLAttributeAnchorTarget
  download?: boolean | string
}

export type CustomDropdownButton = {
  type: 'button'
  text: string | ReactNode
  icon?: DropdownIcon
  onClick?: () => void
}

export interface CustomDropdown {
  content: CustomDropdownButton | CustomDropdownLink
  textColor?: Color
}
