import { useTranslation } from 'react-i18next'
import ListPagination from '@/src/components/core/paggination/ListPagination'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import PackagingRow from '@/src/components/packaging/PackagingRow'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { ModalEnums } from '@/src/enum'
import { usePackagingBalancesQuery } from '@/src/hooks/queries/use-packaging-queries'
import { usePageState } from '@/src/hooks/use-page-state'
import { useRoles } from '@/src/hooks/use-roles'
import { IPackagingBalance } from '@/src/interfaces'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'

// the packaging one customer has to bring back
const CustomerPackaging = ({ customerId }: { customerId: number }) => {
  const { t } = useTranslation(['customer', 'product', 'g'])
  const dispatch = useAppDispatch()
  const { isAdmin } = useRoles()
  const [page, setPage] = usePageState([customerId])
  const { data, isPending } = usePackagingBalancesQuery({ page, customerId })

  const handleReturn = (balance: IPackagingBalance) => () => dispatch(openModal({ modal: ModalEnums.PACKAGING_RETURN, data: { balance } }))

  if (isPending) return <TableSkeleton columns={[1, 1, 1]} rows={5} />

  const labels = [t('product:packaging.product'), t('product:packaging.owed')]
  const totalPages = data?.meta.totalPages ?? 1

  return (
    <>
      {data?.items.length ? (
        <div>
          <div className="hidden md:block border-b-1 border-b-light-grey-alt border-solid pl-4 pr-10 pb-3 pt-2">
            <div className="grid grid-cols-3">
              {labels.map((label) => (
                <Heading key={label} text={label} variant="2" size="sm" color="grey" weight="medium" />
              ))}
            </div>
          </div>

          {data.items.map((balance) => (
            <PackagingRow
              key={balance.productId}
              cells={[
                { label: labels[0], text: balance.productName },
                { label: labels[1], text: String(balance.quantity) },
              ]}
              dropdownOptions={
                isAdmin && balance.quantity > 0
                  ? [{ content: { type: 'button', icon: 'edit', text: t('g:button.edit'), onClick: handleReturn(balance) } }]
                  : []
              }
            />
          ))}
        </div>
      ) : (
        <Paragraph text={t('customer:detail.noPackaging')} size="sm" />
      )}
      {/* also on an empty page, so that there is a way back after the last row of a page is returned */}
      <ListPagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </>
  )
}

export default CustomerPackaging
