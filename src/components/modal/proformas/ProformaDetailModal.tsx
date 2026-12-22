import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Skeleton from '@/src/components/skeleton/Skeleton'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import MainButton from '@/src/components/core/buttons/MainButton'
import ProformaItemRow from '@/src/components/proformas/ProformaItemRow'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { useProformaPaymentsQuery, useProformaQuery } from '@/src/hooks/queries/use-proforma-queries'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { removeModal, selectModal } from '@/src/state/shared/modal'
import { formatDate } from '@/src/utils/date'
import TabBar from '@/src/components/core/navigation/TabBar'
import ProformaPaymentsList from '@/src/components/proformas/ProformaPaymentsList'
import { useRoles } from '@/src/hooks/use-roles'
import { ModalEnums } from '@/src/enum'
import { openModal } from '@/src/state/shared/modal'
import ProformaTotals from '@/src/components/proformas/ProformaTotals'

const ProformaDetailModal = () => {
  const { t } = useTranslation(['proforma', 'g'])
  const dispatch = useAppDispatch()
  const { data } = useAppSelector(selectModal)
  const proformaId = (data as { proformaId: number } | null)?.proformaId
  // a proforma that was opened before is shown from the cache
  const { data: proforma, isError } = useProformaQuery(proformaId)
  const [tab, setTab] = useState<'items' | 'payments'>('items')
  const { isAdmin } = useRoles()
  // the payments are loaded when their tab is opened
  const { data: paid } = useProformaPaymentsQuery(tab === 'payments' ? proformaId : undefined)

  // the message about the error comes from the cache, the window is of no use then
  useEffect(() => {
    if (isError) dispatch(removeModal())
  }, [isError])

  const handleClose = () => dispatch(removeModal())
  const handleAddPayment = () => dispatch(openModal({ modal: ModalEnums.PROFORMA_PAYMENT, data: { proformaId } }))

  if (!proforma) {
    return (
      <div className="w-[720px] max-w-full">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-4 w-96 max-w-full mt-3" />
        <div className="mt-6">
          <TableSkeleton columns={[2, 1, 1, 1, 1]} rows={5} />
        </div>
      </div>
    )
  }

  return (
    <div className="w-[720px] max-w-full">
      <Heading text={t('proforma:detail.title', { number: proforma.number })} variant="2" size="base" color="black" />
      <Paragraph
        text={`${t('proforma:detail.warehouse')}: ${proforma.warehouseName} · ${proforma.customerName ? `${t('proforma:detail.customer')}: ${proforma.customerName} · ` : ''}${t('proforma:detail.date')}: ${formatDate(proforma.createdAt)} · ${t('proforma:saved.status')}: ${t(`proforma:status.${proforma.status}`)}${proforma.paidAt ? ` ${formatDate(proforma.paidAt)}` : ''}`}
        size="sm"
        color="grey"
        className="mt-1"
      />

      <div className="mt-6">
        <TabBar
          label={t('proforma:detail.tabs.label')}
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'items', label: t('proforma:detail.tabs.items') },
            { id: 'payments', label: t('proforma:detail.tabs.payments') },
          ]}
        />
      </div>

      {tab === 'items' ? (
        <div className="mt-4">
          <div className="hidden md:block border-b-1 border-b-light-grey-alt border-solid pb-2">
            <div className="grid grid-cols-6 gap-x-4">
              <div className="col-span-2">
                <Heading text={t('proforma:table.name')} variant="2" size="sm" color="grey" weight="medium" />
              </div>
              <Heading text={t('proforma:table.quantity')} variant="2" size="sm" color="grey" weight="medium" />
              <Heading text={t('proforma:table.unitPrice')} variant="2" size="sm" color="grey" weight="medium" />
              <Heading text={t('proforma:table.discount')} variant="2" size="sm" color="grey" weight="medium" />
              <div className="flex justify-end">
                <Heading text={t('proforma:table.lineTotal')} variant="2" size="sm" color="grey" weight="medium" />
              </div>
            </div>
          </div>

          {proforma.items?.map((item) => <ProformaItemRow key={item.proformaItemId} item={item} />)}

          <div className="pt-4">
            <ProformaTotals
              grossCents={Math.round(proforma.total * 100)}
              vatCents={Math.round(proforma.vatAmount * 100)}
              paidCents={Math.round((proforma.status === 'paid' ? proforma.totalWithVat : (proforma.paidAmount ?? 0)) * 100)}
            />
          </div>
        </div>
      ) : (
        <div className="mt-4">
          {paid ? <ProformaPaymentsList proformaId={proforma.proformaId} paid={paid} /> : <Skeleton className="h-16 w-full" />}
          {isAdmin && proforma.status === 'active' && (
            <div className="flex justify-center mt-4">
              <MainButton text={t('proforma:payments.option')} variant="outlined" size="medium" onClick={handleAddPayment} />
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end mt-6">
        <MainButton text={t('g:button.okey')} variant="contained" size="medium" onClick={handleClose} />
      </div>
    </div>
  )
}

export default ProformaDetailModal
