import { useTranslation } from 'react-i18next'
import DataSection from '@/src/components/section/DataSection'
import Paragraph from '@/src/components/core/typography/Paragraph'
import RankedBars from '@/src/components/charts/RankedBars'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { useProformaStatsQuery } from '@/src/hooks/queries/use-statistics-queries'
import { formatMoney } from '@/src/utils/money'
import { CHART_COLORS } from '@/src/modules/home/colors'
import { DateRange } from '@/src/modules/home/Home'

// the same request as ProformaMoney (the cache answers it), the debtors do not depend on the days
const TopDebtors = ({ from, to, enabled }: DateRange) => {
  const { t } = useTranslation(['home'])
  const { data, isPending } = useProformaStatsQuery(from, to, enabled)
  const debtors = data?.topDebtors ?? []

  return (
    <DataSection title={t('home:debtors.title')} subtitle={t('home:debtors.subtitle')}>
      {isPending ? (
        <TableSkeleton columns={[2, 1]} rows={5} />
      ) : debtors.length ? (
        <RankedBars
          rows={debtors.map((debtor) => ({ key: debtor.customerId, label: debtor.name, value: debtor.amount }))}
          color={CHART_COLORS.unpaid}
          formatValue={formatMoney}
        />
      ) : (
        <Paragraph text={t('home:debtors.empty')} size="sm" color="grey" />
      )}
    </DataSection>
  )
}

export default TopDebtors
