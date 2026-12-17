import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import DataSection from '@/src/components/section/DataSection'
import Badge from '@/src/components/core/indicators/Badge'
import Paragraph from '@/src/components/core/typography/Paragraph'
import MainButton from '@/src/components/core/buttons/MainButton'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { useLowStockQuery } from '@/src/hooks/queries/use-statistics-queries'
import { ILowStockProduct } from '@/src/interfaces/proforma'
import { ROUTE_NAMES } from '@/src/constatns/routes'

// more than this and the list gets long, the rest is in the products page
const MAX_ROWS = 10

type Row = ILowStockProduct & { level: 'critical' | 'warning' }

// what has to be bought: the red ones first, the emptiest first
const LowStock = () => {
  const { t } = useTranslation(['home'])
  const navigate = useNavigate()
  const { data, isPending } = useLowStockQuery()
  const handleMore = useCallback(() => navigate(ROUTE_NAMES.products), [navigate])
  const rows: Row[] = [
    ...(data?.critical ?? []).map((product) => ({ ...product, level: 'critical' as const })),
    ...(data?.warning ?? []).map((product) => ({ ...product, level: 'warning' as const })),
  ]

  return (
    <DataSection
      title={t('home:lowStock.title')}
      subtitle={t('home:lowStock.subtitle', { critical: data?.critical.length ?? 0, warning: data?.warning.length ?? 0 })}
    >
      {isPending ? (
        <TableSkeleton columns={[2, 1]} rows={6} />
      ) : rows.length ? (
        <>
          <ul className="flex flex-col divide-y divide-light-grey-alt/60">
            {rows.slice(0, MAX_ROWS).map((product) => (
              <li key={`${product.warehouseName}-${product.code}-${product.name}`} className="flex items-center justify-between gap-4 py-2.5">
                <div className="min-w-0">
                  <span className="font-poppins block truncate text-sm text-black" title={product.name}>
                    {product.name}
                  </span>
                  <Paragraph text={product.warehouseName} size="xs" color="grey" />
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Paragraph
                    text={t('home:lowStock.quantity', { quantity: product.quantity, threshold: product.threshold })}
                    size="sm"
                    color="black"
                    noWrap
                  />
                  <Badge text={t(`home:lowStock.${product.level}`)} tone={product.level === 'critical' ? 'red' : 'orange'} />
                </div>
              </li>
            ))}
          </ul>
          {rows.length > MAX_ROWS && (
            <MainButton
              text={t('home:lowStock.more', { count: rows.length - MAX_ROWS })}
              variant="alternative"
              size="medium"
              className="mt-4"
              onClick={handleMore}
            />
          )}
        </>
      ) : (
        <Paragraph text={t('home:lowStock.empty')} size="sm" color="grey" />
      )}
    </DataSection>
  )
}

export default LowStock
