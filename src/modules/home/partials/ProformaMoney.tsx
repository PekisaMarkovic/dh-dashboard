import { useCallback, useState } from 'react'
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

const formatTooltipMoney = (value: unknown) => formatMoney(value as number)

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)

const RING_SIZE = 256 // h-64 w-64 below
const TOOLTIP_WIDTH = 150
const TOOLTIP_HEIGHT = 56
const INNER_RADIUS = (RING_SIZE / 2) * 0.72 // innerRadius="72%" below: the hole with the number
const TOOLTIP_GAP = 4

/** Puts the tooltip on the ring band above or below the hole, next to the hovered slice, so it never covers the number in the middle */
const tooltipPosition = (values: number[], index: number | null) => {
  if (index === null) return undefined

  const total = values.reduce((sum, value) => sum + value, 0)
  const before = values.slice(0, index).reduce((sum, value) => sum + value, 0)
  // the ring starts at the top and goes clockwise
  const angle = ((before + values[index] / 2) / total) * 2 * Math.PI
  const x = RING_SIZE / 2 + (RING_SIZE / 2) * Math.sin(angle) - TOOLTIP_WIDTH / 2

  return {
    x: Math.min(Math.max(x, 0), RING_SIZE - TOOLTIP_WIDTH),
    y: Math.cos(angle) >= 0 ? RING_SIZE / 2 - INNER_RADIUS - TOOLTIP_HEIGHT - TOOLTIP_GAP : RING_SIZE / 2 + INNER_RADIUS + TOOLTIP_GAP,
  }
}

// issued, paid and still to be paid in the period: a ring and three numbers
const ProformaMoney = ({ from, to, enabled }: DateRange) => {
  const { t } = useTranslation(['home'])
  const { data, isPending } = useProformaStatsQuery(from, to, enabled)

  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const handleEnter = useCallback((_: unknown, index: number) => setActiveIndex(index), [])
  const handleLeave = useCallback(() => setActiveIndex(null), [])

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
                  onMouseEnter={handleEnter}
                  onMouseLeave={handleLeave}
                >
                  {slices.map((slice) => (
                    <Cell key={slice.color} fill={slice.color} />
                  ))}
                </Pie>
                {!!issued && (
                  <Tooltip
                    formatter={formatTooltipMoney}
                    position={tooltipPosition(
                      slices.map((slice) => slice.value),
                      activeIndex,
                    )}
                    allowEscapeViewBox={{ x: true, y: true }}
                  />
                )}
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
  )
}

export default ProformaMoney
