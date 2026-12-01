import dayjs from 'dayjs'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import DateSelect from '@/src/components/core/select/DateSelect'
import { formatDate, formatToIsoDate, isValidDateText } from '@/src/utils/date'
import ProformaMoney from '@/src/modules/home/partials/ProformaMoney'
import SalesTrend from '@/src/modules/home/partials/SalesTrend'
import TopDrinks from '@/src/modules/home/partials/TopDrinks'
import TopDebtors from '@/src/modules/home/partials/TopDebtors'
import LowStock from '@/src/modules/home/partials/LowStock'

// YYYY-MM-DD for the api, enabled only when both days are real dates
export type DateRange = { from: string; to: string; enabled: boolean }

const Home = () => {
  const { t } = useTranslation(['home'])
  // the current month by default, the user can pick any days; the period is for every chart that has days
  const methods = useForm({ defaultValues: { from: formatDate(dayjs().startOf('month').toDate()), to: formatDate(dayjs().endOf('month').toDate()) } })
  const [from, to] = useWatch({ control: methods.control, name: ['from', 'to'] })
  const enabled = isValidDateText(from) && isValidDateText(to)
  const range: DateRange = { from: enabled ? formatToIsoDate(from) : '', to: enabled ? formatToIsoDate(to) : '', enabled }

  return (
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
      </FormProvider>

      <ProformaMoney {...range} />
      <SalesTrend {...range} />

      <div className="grid grid-cols-1 gap-x-4 xl:grid-cols-2">
        <TopDrinks {...range} />
        <LowStock />
      </div>

      <TopDebtors {...range} />
    </>
  )
}

export default Home
