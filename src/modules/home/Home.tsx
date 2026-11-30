import dayjs from 'dayjs'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import DataSection from '@/src/components/section/DataSection'
import DateSelect from '@/src/components/core/select/DateSelect'
import Paragraph from '@/src/components/core/typography/Paragraph'
import StatTile from '@/src/components/core/indicators/StatTile'
import RankedBars from '@/src/components/charts/RankedBars'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { useProformaStatsQuery } from '@/src/hooks/queries/use-statistics-queries'
import { formatDate, formatToIsoDate, isValidDateText } from '@/src/utils/date'
import { formatMoney } from '@/src/utils/money'

// the same colors as in tailwind.config: grey, green, red
const COLORS = { issued: '#64748B', paid: '#0CAD80', unpaid: '#EF4444', empty: '#E2E8F0' }

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)

const Home = () => {
  const { t } = useTranslation(['home'])
  // the current month by default, the user can pick any days
  const methods = useForm({ defaultValues: { from: formatDate(dayjs().startOf('month').toDate()), to: formatDate(dayjs().endOf('month').toDate()) } })
  const [from, to] = useWatch({ control: methods.control, name: ['from', 'to'] })
  const isValid = isValidDateText(from) && isValidDateText(to)
  const { data, isPending } = useProformaStatsQuery(isValid ? formatToIsoDate(from) : '', isValid ? formatToIsoDate(to) : '', isValid)

  const issued = data?.issued ?? 0
  const paid = data?.paid ?? 0
  const unpaid = data?.unpaid ?? 0
  // an empty period still shows a grey ring instead of nothing
  const slices = issued
    ? [
        { name: t('home:money.paid'), value: paid, color: COLORS.paid },
        { name: t('home:money.unpaid'), value: unpaid, color: COLORS.unpaid },
      ]
    : [{ name: '', value: 1, color: COLORS.empty }]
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
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
            <div className="relative mx-auto h-64 w-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={slices}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="72%"
                    outerRadius="100%"
                    paddingAngle={issued && paid && unpaid ? 2 : 0}
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {slices.map((slice) => (
                      <Cell key={slice.color} fill={slice.color} />
                    ))}
                  </Pie>
                  {!!issued && <Tooltip formatter={(value) => formatMoney(value as number)} />}
                </PieChart>
              </ResponsiveContainer>
              {/* the share that is paid, in the middle of the ring */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <Paragraph text={`${percent(paid, issued)}%`} size="3xl" color="black" weight="semibold" />
                <Paragraph text={t('home:money.paidShare')} size="xs" color="grey" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatTile label={t('home:money.issued')} value={formatMoney(issued)} color={COLORS.issued} />
              <StatTile
                label={t('home:money.paid')}
                value={formatMoney(paid)}
                color={COLORS.paid}
                hint={t('home:money.ofIssued', { percent: percent(paid, issued) })}
              />
              <StatTile
                label={t('home:money.unpaid')}
                value={formatMoney(unpaid)}
                color={COLORS.unpaid}
                hint={t('home:money.ofIssued', { percent: percent(unpaid, issued) })}
              />
            </div>
          </div>
        )}
      </DataSection>

      <DataSection title={t('home:debtors.title')} subtitle={t('home:debtors.subtitle')}>
        {isPending ? (
          <TableSkeleton columns={[2, 1]} rows={5} />
        ) : debtors.length ? (
          <RankedBars
            rows={debtors.map((debtor) => ({ key: debtor.customerId, label: debtor.name, value: debtor.amount }))}
            color={COLORS.unpaid}
            formatValue={formatMoney}
          />
        ) : (
          <Paragraph text={t('home:debtors.empty')} size="sm" color="grey" />
        )}
      </DataSection>
    </>
  )
}

export default Home
