import { useFeatures } from '@/src/hooks/use-features'
import { useCallback } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import customToast from '@/src/components/core/toast/CustomToast'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import MainButton from '@/src/components/core/buttons/MainButton'
import InputText from '@/src/components/core/input/InputText'
import { useDebouncedValue } from '@/src/hooks/use-debounced-value'
import ListPagination from '@/src/components/core/paggination/ListPagination'
import { usePageState } from '@/src/hooks/use-page-state'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { FeatureEnum, ModalEnums } from '@/src/enum'
import { ConfirmModalData } from '@/src/components/modal/ConfirmModal'
import { useProformasQuery } from '@/src/hooks/queries/use-proforma-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useProformaService } from '@/src/services/use-proforma-service'
import { useRoles } from '@/src/hooks/use-roles'
import ProformaRow, { PROFORMA_COLUMNS } from '@/src/components/proformas/ProformaRow'
import { CustomDropdown, IProforma } from '@/src/interfaces'
import { useProformaDownload } from '@/src/hooks/use-proforma-download'
import { useProformaPrint } from '@/src/hooks/use-proforma-print'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'

const NO_PROFORMAS: IProforma[] = []

type Props = {
  // set on the page of a customer: only their proformas, without the title, the search and the create button
  customerId?: number
  status?: IProforma['status']
}

const SavedProformas = ({ customerId, status }: Props) => {
  const { t } = useTranslation(['proforma', 'g'])
  const showError = useErrorToast()
  const { returnProforma, payProforma } = useProformaService()
  const downloadProforma = useProformaDownload()
  const printProforma = useProformaPrint()
  const { hasFeature } = useFeatures()
  const hasPdf = hasFeature(FeatureEnum.PROFORMA_PDF)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isAdmin } = useRoles()
  const { afterProformaChange } = useRefreshData()
  const searchForm = useForm()
  // the buyer, the number or the warehouse; the api is asked after a pause in typing
  const search = useDebouncedValue((useWatch({ control: searchForm.control, name: 'search' }) || '').trim())
  const [page, setPage] = usePageState([search, status])
  // every page is cached: the page before stays visible while the next one loads
  const { data, isPending } = useProformasQuery({ page, search, customerId, status })
  const proformas = data?.items ?? NO_PROFORMAS
  const isLoad = !isPending

  const handleDownload = (proforma: IProforma) => async () => {
    try {
      await downloadProforma(proforma)
    } catch (error) {
      showError(error)
    }
  }

  const handlePrint = (proforma: IProforma) => async () => {
    try {
      await printProforma(proforma.proformaId)
    } catch (error) {
      showError(error)
    }
  }

  const handlePreview = (proforma: IProforma) => () =>
    dispatch(openModal({ modal: ModalEnums.PROFORMA_PDF, data: { proformaId: proforma.proformaId, number: proforma.number } }))

  const returnToStock = async (proforma: IProforma) => {
    try {
      await returnProforma(proforma.proformaId)
      customToast.success(t('proforma:returnedToast', { number: proforma.number }))
      // the stock changed, so everything that shows products reloads
      await afterProformaChange()
    } catch (error) {
      showError(error)
      await afterProformaChange()
    }
  }

  const handleReturn = (proforma: IProforma) => () =>
    dispatch(
      openModal({
        modal: ModalEnums.CONFIRM,
        data: {
          title: t('proforma:return.title'),
          message: t('proforma:return.message', { number: proforma.number }),
          confirmText: t('proforma:return.confirm'),
          danger: false,
          onConfirm: () => returnToStock(proforma),
        } satisfies ConfirmModalData,
      }),
    )

  const markPaid = async (proforma: IProforma) => {
    try {
      await payProforma(proforma.proformaId)
      customToast.success(t('proforma:paidToast', { number: proforma.number }))
    } catch (error) {
      showError(error)
    }
    await afterProformaChange()
  }

  const handlePay = (proforma: IProforma) => () =>
    dispatch(
      openModal({
        modal: ModalEnums.CONFIRM,
        data: {
          title: t('proforma:pay.title'),
          message: t('proforma:pay.message', { number: proforma.number }),
          confirmText: t('proforma:pay.confirm'),
          danger: false,
          onConfirm: () => markPaid(proforma),
        } satisfies ConfirmModalData,
      }),
    )

  const handlePartialPay = (proforma: IProforma) => () =>
    dispatch(openModal({ modal: ModalEnums.PROFORMA_PAYMENT, data: { proformaId: proforma.proformaId } }))

  const handleCreate = () => navigate(ROUTE_NAMES.createProforma)

  const handleOpen = useCallback((proformaId: number) => dispatch(openModal({ modal: ModalEnums.PROFORMA_DETAIL, data: { proformaId } })), [dispatch])

  const handleEdit = (proforma: IProforma) => () => navigate(ROUTE_NAMES.editProforma.replace(':proformaId', String(proforma.proformaId)))

  const options = (proforma: IProforma): CustomDropdown[] => [
    ...(hasPdf
      ? [
          { content: { type: 'button', icon: 'eye', text: t('proforma:preview'), onClick: handlePreview(proforma) } } satisfies CustomDropdown,
          { content: { type: 'button', icon: 'print', text: t('proforma:print'), onClick: handlePrint(proforma) } } satisfies CustomDropdown,
          { content: { type: 'button', icon: 'download', text: t('proforma:download'), onClick: handleDownload(proforma) } } satisfies CustomDropdown,
        ]
      : []),
    // only admins; a returned proforma can be changed and issued again
    ...(isAdmin && proforma.status === 'returned'
      ? [{ content: { type: 'button', icon: 'edit', text: t('proforma:edit.option'), onClick: handleEdit(proforma) } } satisfies CustomDropdown]
      : []),
    // pay and return only while the products are still taken off the stock
    ...(isAdmin && proforma.status === 'active'
      ? [
          { content: { type: 'button', icon: 'edit', text: t('proforma:edit.option'), onClick: handleEdit(proforma) } } satisfies CustomDropdown,
          {
            content: { type: 'button', icon: 'banknote', text: t('proforma:payments.option'), onClick: handlePartialPay(proforma) },
            textColor: 'blue',
          } satisfies CustomDropdown,
          {
            content: { type: 'button', icon: 'check', text: t('proforma:pay.option'), onClick: handlePay(proforma) },
            textColor: 'green',
          } satisfies CustomDropdown,
          {
            content: { type: 'button', icon: 'undo', text: t('proforma:return.option'), onClick: handleReturn(proforma) },
            textColor: 'red',
          } satisfies CustomDropdown,
        ]
      : []),
  ]

  const table = (
    <>
      {!isLoad ? (
        <TableSkeleton columns={[1, 1, 1, 1, 1, 0.3]} rows={8} />
      ) : (
        <>
          <div className="hidden md:block border-b-1 border-b-light-grey-alt border-solid pl-4 pr-10 pb-3 pt-2">
            <div className={`grid ${PROFORMA_COLUMNS}`}>
              <Heading text={t('proforma:saved.customer')} variant="2" size="sm" color="grey" weight="medium" />
              <Heading text={t('proforma:saved.date')} variant="2" size="sm" color="grey" weight="medium" />
              <Heading text={t('proforma:saved.createdBy')} variant="2" size="sm" color="grey" weight="medium" />
              <Heading text={t('proforma:saved.paid')} variant="2" size="sm" color="grey" weight="medium" />
              <Heading text={t('proforma:saved.status')} variant="2" size="sm" color="grey" weight="medium" className="justify-end" />
            </div>
          </div>

          <div>
            {proformas.map((p) => (
              <ProformaRow key={p.proformaId} proforma={p} dropdownOptions={options(p)} onOpen={handleOpen} />
            ))}
          </div>

          {!proformas.length && <Paragraph text={t('proforma:saved.empty')} size="sm" className="mt-3" />}
          <ListPagination page={page} totalPages={data?.meta.totalPages ?? 1} onPageChange={setPage} />
        </>
      )}
    </>
  )

  if (customerId) return table

  return (
    <div className="pb-8 flex flex-col gap-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <FormProvider {...searchForm}>
          <div className="w-full sm:w-72">
            <InputText name="search" label={t('g:search')} placeholder={t('proforma:saved.search')} />
          </div>
        </FormProvider>
        <div className="ml-auto">
          <MainButton text={t('proforma:create')} variant="contained" size="medium" onClick={handleCreate} />
        </div>
      </div>

      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-3 md:p-6">{table}</div>
    </div>
  )
}

export default SavedProformas
