import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import DataSection from '@/src/components/section/DataSection'
import Paragraph from '@/src/components/core/typography/Paragraph'
import StatTile from '@/src/components/core/indicators/StatTile'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { useProformaStatsQuery } from '@/src/hooks/queries/use-statistics-queries'
import { formatMoney } from '@/src/utils/money'
import { CHART_COLORS as COLORS } from '@/src/modules/home/colors'
import { DateRange } from '@/src/modules/home/Home'

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)

// issued, paid and still to be paid in the period: a ring and three numbers
const ProformaMoney = ({ from, to, enabled }: DateRange) => {
  const { t } = useTranslation(['home'])
  const { data, isPending } = useProformaStatsQuery(from, to, enabled)

  // the tooltip must not sit on top of the number in the middle, so the number hides while a slice is hovered or tapped
  const [isHovering, setIsHovering] = useState(false)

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

  return (
    <DataSection title={t('home:money.title')} subtitle={t('home:money.subtitle')}>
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
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                >
                  {slices.map((slice) => (
                    <Cell key={slice.color} fill={slice.color} />
                  ))}
                </Pie>
                {!!issued && <Tooltip formatter={(value) => formatMoney(value as number)} />}
              </PieChart>
            </ResponsiveContainer>
            {/* the share that is paid, in the middle of the ring */}
            <div
              className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center transition-opacity ${isHovering && issued ? 'opacity-0' : 'opacity-100'}`}
            >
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
  )
}

export default ProformaMoney
