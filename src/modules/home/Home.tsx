import dayjs from 'dayjs'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DataSection from '@/src/components/section/DataSection'
import DateSelect from '@/src/components/core/select/DateSelect'
import Paragraph from '@/src/components/core/typography/Paragraph'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { useProformaStatsQuery } from '@/src/hooks/queries/use-statistics-queries'
import { formatDate, formatToIsoDate, isValidDateText } from '@/src/utils/date'
import { formatMoney } from '@/src/utils/money'

// the same colors as in tailwind.config
const COLORS = { issued: '#64748B', paid: '#0CAD80', unpaid: '#EF4444' }

const lastMonth = dayjs().subtract(1, 'month')

const tooltipValue = (value: unknown) => formatMoney(value as number)

const Home = () => {
  const { t } = useTranslation(['home'])
  // the last month by default, the user can pick any days
  const methods = useForm({ defaultValues: { from: formatDate(lastMonth.startOf('month').toDate()), to: formatDate(lastMonth.endOf('month').toDate()) } })
  const [from, to] = useWatch({ control: methods.control, name: ['from', 'to'] })
  const isValid = isValidDateText(from) && isValidDateText(to)
  const { data, isPending } = useProformaStatsQuery(isValid ? formatToIsoDate(from) : '', isValid ? formatToIsoDate(to) : '', isValid)

  const money = data
    ? [
        { key: 'issued', name: t('home:money.issued'), value: data.issued },
        { key: 'paid', name: t('home:money.paid'), value: data.paid },
        { key: 'unpaid', name: t('home:money.unpaid'), value: data.unpaid },
      ]
    : []
  const debtors = data?.topDebtors ?? []

  return (
    <>
      <DataSection
        title={t('home:money.title')}
        subtitle={t('home:money.subtitle')}
        element={
          <FormProvider {...methods}>
            <div className="mb-6 flex flex-wrap gap-4">
              <div className="w-44">
                <DateSelect name="from" label={t('home:range.from')} />
              </div>
              <div className="w-44">
                <DateSelect name="to" label={t('home:range.to')} />
              </div>
            </div>
          </FormProvider>
        }
      >
        {isPending ? (
          <TableSkeleton columns={[1, 1, 1]} rows={6} />
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={money} margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={tooltipValue} />
                <Tooltip formatter={tooltipValue} cursor={{ fill: 'rgba(100, 116, 139, 0.08)' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={80}>
                  {money.map((entry) => (
                    <Cell key={entry.key} fill={COLORS[entry.key as keyof typeof COLORS]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </DataSection>

      <DataSection title={t('home:debtors.title')} subtitle={t('home:debtors.subtitle')}>
        {isPending ? (
          <TableSkeleton columns={[2, 1]} rows={5} />
        ) : debtors.length ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={debtors} layout="vertical" margin={{ left: 24, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickFormatter={tooltipValue} />
                <YAxis type="category" dataKey="name" width={160} />
                <Tooltip formatter={tooltipValue} cursor={{ fill: 'rgba(100, 116, 139, 0.08)' }} />
                <Bar dataKey="amount" name={t('home:debtors.amount')} fill={COLORS.unpaid} radius={[0, 4, 4, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <Paragraph text={t('home:debtors.empty')} size="sm" />
        )}
      </DataSection>
    </>
  )
}

export default Home
