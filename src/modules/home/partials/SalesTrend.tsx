import dayjs from 'dayjs'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DataSection from '@/src/components/section/DataSection'
import Badge from '@/src/components/core/indicators/Badge'
import Paragraph from '@/src/components/core/typography/Paragraph'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { useSalesTrendQuery } from '@/src/hooks/queries/use-statistics-queries'
import { formatMoney } from '@/src/utils/money'
import { ISalesTrend } from '@/src/interfaces/proforma'
import { CHART_COLORS as COLORS } from '@/src/modules/home/colors'
import { DateRange } from '@/src/modules/home/Home'

const AXIS = { fontSize: 12, fill: '#64748B' }

// a point is a day or the first day of a week, a month is shown by its name
const formatTooltipMoney = (value: unknown) => formatMoney(value as number)

const pointLabel = (date: string, step?: ISalesTrend['step']) => dayjs(date).format(step === 'month' ? 'MMM YYYY' : 'DD.MM.')

// short numbers on the axis: 1.2k, 3.4M
const shortMoney = (value: number) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)

// issued and paid through the period, and how it compares to the period before
const SalesTrend = ({ from, to, enabled }: DateRange) => {
  const { t } = useTranslation(['home'])
  const { data, isPending } = useSalesTrendQuery(from, to, enabled)
  const step = data?.step
  const formatTick = useCallback((date: string) => pointLabel(date, step), [step])
  const formatLabel = useCallback((date: unknown) => pointLabel(String(date), step), [step])

  const issued = data?.issued ?? 0
  const previous = data?.previousIssued ?? 0
  const change = previous ? Math.round(((issued - previous) / previous) * 100) : null

  return (
    <DataSection
      title={t('home:trend.title')}
      subtitle={t(`home:trend.subtitle.${data?.step ?? 'day'}`)}
      element={
        data && (
          <div className="mb-4 sm:mb-6 flex flex-col items-start sm:items-end gap-1">
            <div className="flex items-center gap-2">
              <Paragraph text={formatMoney(issued)} size="2xl" color="black" weight="semibold" noWrap />
              {change !== null && <Badge text={`${change > 0 ? '+' : ''}${change}%`} tone={change >= 0 ? 'green' : 'red'} />}
            </div>
            <Paragraph text={t('home:trend.previous', { amount: formatMoney(previous) })} size="xs" color="grey" />
          </div>
        )
      }
    >
      {isPending || !data ? (
        <TableSkeleton columns={[1, 1, 1, 1]} rows={6} />
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="trend-issued" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.issued} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={COLORS.issued} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="trend-paid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.paid} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={COLORS.paid} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickFormatter={formatTick} tick={AXIS} tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis tickFormatter={shortMoney} tick={AXIS} tickLine={false} axisLine={false} width={48} />
              <Tooltip
                labelFormatter={formatLabel}
                formatter={formatTooltipMoney}
                contentStyle={{ borderRadius: 6, borderColor: '#CBD5E1', fontSize: 13 }}
              />
              <Area type="monotone" dataKey="issued" name={t('home:money.issued')} stroke={COLORS.issued} strokeWidth={2} fill="url(#trend-issued)" />
              <Area type="monotone" dataKey="paid" name={t('home:money.paid')} stroke={COLORS.paid} strokeWidth={2} fill="url(#trend-paid)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </DataSection>
  )
}

export default SalesTrend
