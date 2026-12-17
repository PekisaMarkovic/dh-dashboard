import get from 'lodash.get'
import { KeyboardEvent, useEffect, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { enGB, srLatn } from 'react-day-picker/locale'
import 'react-day-picker/style.css'
import { useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useClickAway } from '@/src/hooks/use-click-outside'
import GeneralIcons from '@/src/icons/general'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { handleAllowScroll, handleDisableScroll } from '@/src/state/shared/behaviours'
import ErrorMessage from '../typography/ErrorMessage'
import Label from '../typography/Label'
import { formatDate, parseDate } from '@/src/utils/date'

type Props = {
  placeholder?: string
  label: string
  isRequired?: boolean
  name: string
  isDisabled?: boolean
  // a second click on the picked day empties the field
  clearable?: boolean
}

// a date field: the whole field opens the calendar, the value is a text in DATE_FORMAT
const DateSelect = ({ label, placeholder, isRequired, name, isDisabled, clearable }: Props) => {
  const value = useWatch({ name })
  const [open, setOpen] = useState<boolean>(false)
  const dispatch = useAppDispatch()
  const { i18n } = useTranslation()
  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext()

  const errorObj = get(errors, name)
  const error = errorObj && errorObj.message ? (errorObj.message as string) : null
  const selected = value && parseDate(value).isValid() ? parseDate(value).toDate() : undefined

  useEffect(() => {
    register(name)
  }, [])

  const handleToggle = () => {
    dispatch(open ? handleAllowScroll() : handleDisableScroll())
    setOpen(!open)
  }

  const handleClose = () => {
    setOpen(false)
    dispatch(handleAllowScroll())
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') handleClose()
  }

  const handleSelect = (date?: Date) => {
    setValue(name, formatDate(date), { shouldDirty: true })
    handleClose()
  }

  const clickAwayRef = useClickAway<HTMLDivElement>({ clickAwayCallback: handleClose })

  const outlineStyle = () => {
    if (error) return 'border-red'
    if (open) return 'border-green'
    return 'border-grey'
  }

  return (
    <div className="flex flex-col relative" ref={clickAwayRef} onKeyDown={handleKeyDown}>
      <Label htmlFor={name} label={label} isRequired={isRequired} />

      <button
        id={name}
        type="button"
        disabled={isDisabled}
        aria-expanded={open}
        onClick={handleToggle}
        className={`flex items-center justify-between gap-2 bg-white h-12 px-4 w-full rounded-xs-plus border-1 border-solid font-poppins text-sm text-left text-black cursor-pointer disabled:cursor-not-allowed focus-visible:border-green focus-visible:outline-none ${outlineStyle()}`}
      >
        <span className={value ? '' : 'text-text-grey'}>{value || placeholder}</span>
        <GeneralIcons type="SelectDropdown" className={open ? 'rotate-180' : ''} />
      </button>

      {open && (
        <div className="fixed top-1/2 -translate-y-1/2 md:absolute md:top-full md:translate-y-0 md:mt-2 left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 bg-white text-black z-50 p-3 shadow-drop-down border-1 border-solid border-grey rounded-xs-plus">
          <DayPicker
            className="date-picker font-poppins text-sm"
            mode="single"
            captionLayout="dropdown"
            locale={i18n.language === 'sr' ? srLatn : enGB}
            required={!clearable}
            selected={selected}
            defaultMonth={selected}
            onSelect={handleSelect}
          />
        </div>
      )}

      <ErrorMessage name={error} variant="select" />
    </div>
  )
}

export default DateSelect
