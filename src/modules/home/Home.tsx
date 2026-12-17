import dayjs, { Dayjs } from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'
import { useCallback, useMemo } from 'react'
import { FormProvider, useForm, useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import DateSelect from '@/src/components/core/select/DateSelect'
import MainButton from '@/src/components/core/buttons/MainButton'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectAuthUser } from '@/src/state/user/authSlice'
import { useCompanyQuery } from '@/src/hooks/queries/use-company-queries'
import { DATE_FORMAT, formatDate, formatToIsoDate, isValidDateText } from '@/src/utils/date'
import ProformaMoney from '@/src/modules/home/partials/ProformaMoney'
import SalesTrend from '@/src/modules/home/partials/SalesTrend'
import TopProducts from '@/src/modules/home/partials/TopProducts'
import TopDebtors from '@/src/modules/home/partials/TopDebtors'
import LowStock from '@/src/modules/home/partials/LowStock'
import { FeatureEnum } from '@/src/enum'
import { useFeatures } from '@/src/hooks/use-features'

dayjs.extend(isoWeek)

// the quick picks next to the calendars; a week starts on Monday whatever the language
const PRESETS: { key: string; range: () => [Dayjs, Dayjs] }[] = [
  { key: 'thisWeek', range: () => [dayjs().startOf('isoWeek'), dayjs().endOf('isoWeek')] },
  { key: 'lastWeek', range: () => [dayjs().subtract(1, 'week').startOf('isoWeek'), dayjs().subtract(1, 'week').endOf('isoWeek')] },
  { key: 'thisMonth', range: () => [dayjs().startOf('month'), dayjs().endOf('month')] },
  { key: 'lastMonth', range: () => [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')] },
  { key: 'thisYear', range: () => [dayjs().startOf('year'), dayjs().endOf('year')] },
  { key: 'lastYear', range: () => [dayjs().subtract(1, 'year').startOf('year'), dayjs().subtract(1, 'year').endOf('year')] },
]

// YYYY-MM-DD for the api, enabled only when both days are real dates
export type DateRange = { from: string; to: string; enabled: boolean }

type PresetButtonProps = { presetKey: string; range: () => [Dayjs, Dayjs]; from: string; to: string; defaults: { from: string; to: string } }

// a quick pick of the range: a second click turns it off, back to the whole life of the company
const PresetButton = ({ presetKey, range, from, to, defaults }: PresetButtonProps) => {
  const { t } = useTranslation(['home'])
  const methods = useFormContext()
  const [start, end] = range().map((day) => day.format(DATE_FORMAT))
  const isActive = from === start && to === end

  const handleClick = useCallback(() => {
    if (isActive) return methods.reset(defaults)

    methods.setValue('from', start, { shouldDirty: true })
    methods.setValue('to', end, { shouldDirty: true })
  }, [isActive, methods, defaults, start, end])

  return (
    <MainButton
      text={t(`home:range.${presetKey}`)}
      size="extra-small"
      variant={isActive ? 'contained' : 'outlined'}
      // no swap of the colors on hover: on a phone the hover stays after a tap and two picks looked active
      className={isActive ? 'hover:!bg-green hover:!text-white' : 'hover:!bg-green-transparent hover:!text-green'}
      onClick={handleClick}
    />
  )
}

const Home = () => {
  const { t } = useTranslation(['home'])
  const { user } = useAppSelector(selectAuthUser)
  const { hasFeature } = useFeatures()
  const hasProformas = hasFeature(FeatureEnum.PROFORMAS)
  const companyCreatedAt = useCompanyQuery(user?.companyId).data?.createdAt
  // everything from the day the company was made until today; until the company is loaded, this month
  const defaults = useMemo(
    () => ({ from: formatDate(companyCreatedAt ?? dayjs().startOf('month').toDate()), to: formatDate(new Date()) }),
    [companyCreatedAt],
  )
  // values (not defaultValues) so the company date comes in when it is loaded, a day the user picked stays
  const methods = useForm({ values: defaults, resetOptions: { keepDirtyValues: true } })
  const [from, to] = useWatch({ control: methods.control, name: ['from', 'to'] })
  const enabled = isValidDateText(from) && isValidDateText(to)
  const range: DateRange = { from: enabled ? formatToIsoDate(from) : '', to: enabled ? formatToIsoDate(to) : '', enabled }

  // only the cards of what the company has: the sales come from the proformas, the days pick only the sales
  return (
    <>
      {hasProformas && (
        <>
          <FormProvider {...methods}>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:flex sm:gap-4">
              <div className="min-w-0 sm:w-44">
                <DateSelect name="from" label={t('home:range.from')} />
              </div>
              <div className="min-w-0 sm:w-44">
                <DateSelect name="to" label={t('home:range.to')} />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map(({ key, range }) => (
                <PresetButton key={key} presetKey={key} range={range} from={from} to={to} defaults={defaults} />
              ))}
            </div>
          </FormProvider>

          <ProformaMoney {...range} />
          <SalesTrend {...range} />
        </>
      )}

      <div className="grid grid-cols-1 gap-x-4 xl:grid-cols-2">
        {hasProformas && <TopProducts {...range} />}
        {hasFeature(FeatureEnum.PRODUCTS) && <LowStock />}
      </div>

      {hasProformas && <TopDebtors {...range} />}
    </>
  )
}

export default Home
