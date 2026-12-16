import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import ListPagination from '@/src/components/core/paggination/ListPagination'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import PackagingRow from '@/src/components/packaging/PackagingRow'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { usePackagingBuyersQuery } from '@/src/hooks/queries/use-packaging-queries'
import { usePageState } from '@/src/hooks/use-page-state'
import { CustomDropdown, IPackagingBalance } from '@/src/interfaces'
import { packagingBuyer } from '@/src/utils/packaging'

type Props = {
  customerName?: string
  onReturn: (balance: IPackagingBalance) => CustomDropdown[]
}

// what is owed, one block per buyer with its drinks
const PackagingBuyers = ({ customerName, onReturn }: Props) => {
  const { t } = useTranslation(['drink'])
  const [page, setPage] = usePageState([customerName])
  const { data, isPending, isPlaceholderData } = usePackagingBuyersQuery({ page, customerName })
  const totalPages = Math.max(data?.meta.totalPages ?? 1, 1)

  // the last buyer of the last page returned everything, so that page does not exist any more
  useEffect(() => {
    if (data && !isPlaceholderData && page > totalPages) setPage(totalPages)
  }, [data, isPlaceholderData, page, totalPages, setPage])

  if (isPending) return <TableSkeleton columns={[1, 1, 1]} rows={5} />
  if (!data?.items.length) return <Paragraph text={t('drink:packaging.nothingOwed')} size="sm" />

  return (
    <div className="flex flex-col gap-y-6">
      {data.items.map((buyer) => (
        <div key={`${buyer.customerId}-${buyer.proformaId}`}>
          <Heading text={packagingBuyer(buyer)} variant="3" size="base" color="black" className="pb-2 md:pl-4" />

          {buyer.drinks.map((drink) => (
            <PackagingRow
              key={drink.drinkId}
              cells={[
                { label: t('drink:packaging.drink'), text: drink.drinkName },
                { label: t('drink:packaging.code'), text: drink.drinkCode ?? '' },
                { label: t('drink:packaging.owed'), text: String(drink.quantity) },
              ]}
              dropdownOptions={onReturn({ ...drink, customerId: buyer.customerId, proformaId: buyer.proformaId, customerName: buyer.customerName })}
            />
          ))}
        </div>
      ))}

      <ListPagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  )
}

export default PackagingBuyers
