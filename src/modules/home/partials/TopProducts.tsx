import { useTranslation } from 'react-i18next'
import DataSection from '@/src/components/section/DataSection'
import Paragraph from '@/src/components/core/typography/Paragraph'
import RankedBars from '@/src/components/charts/RankedBars'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { useTopProductsQuery } from '@/src/hooks/queries/use-statistics-queries'
import { formatMoney } from '@/src/utils/money'
import { CHART_COLORS } from '@/src/modules/home/colors'
import { DateRange } from '@/src/modules/home/Home'

// the 10 products that brought the most money in the period
const TopProducts = ({ from, to, enabled }: DateRange) => {
  const { t } = useTranslation(['home'])
  const { data, isPending } = useTopProductsQuery(from, to, enabled)
  const products = data ?? []

  return (
    <DataSection title={t('home:topProducts.title')} subtitle={t('home:topProducts.subtitle')}>
      {isPending ? (
        <TableSkeleton columns={[2, 1]} rows={10} />
      ) : products.length ? (
        <RankedBars
          rows={products.map((product) => ({
            key: product.name,
            label: product.name,
            value: product.amount,
            hint: t('home:topProducts.quantity', { count: product.quantity }),
          }))}
          color={CHART_COLORS.paid}
          formatValue={formatMoney}
        />
      ) : (
        <Paragraph text={t('home:topProducts.empty')} size="sm" color="grey" />
      )}
    </DataSection>
  )
}

export default TopProducts
