import { useTranslation } from 'react-i18next'
import DataSection from '@/src/components/section/DataSection'
import Paragraph from '@/src/components/core/typography/Paragraph'
import RankedBars from '@/src/components/charts/RankedBars'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { useTopDrinksQuery } from '@/src/hooks/queries/use-statistics-queries'
import { formatMoney } from '@/src/utils/money'
import { CHART_COLORS } from '@/src/modules/home/colors'
import { DateRange } from '@/src/modules/home/Home'

// the 10 drinks that brought the most money in the period
const TopDrinks = ({ from, to, enabled }: DateRange) => {
  const { t } = useTranslation(['home'])
  const { data, isPending } = useTopDrinksQuery(from, to, enabled)
  const drinks = data ?? []

  return (
    <DataSection title={t('home:topDrinks.title')} subtitle={t('home:topDrinks.subtitle')}>
      {isPending ? (
        <TableSkeleton columns={[2, 1]} rows={10} />
      ) : drinks.length ? (
        <RankedBars
          rows={drinks.map((drink) => ({
            key: drink.name,
            label: drink.name,
            value: drink.amount,
            hint: t('home:topDrinks.quantity', { count: drink.quantity }),
          }))}
          color={CHART_COLORS.paid}
          formatValue={formatMoney}
        />
      ) : (
        <Paragraph text={t('home:topDrinks.empty')} size="sm" color="grey" />
      )}
    </DataSection>
  )
}

export default TopDrinks
