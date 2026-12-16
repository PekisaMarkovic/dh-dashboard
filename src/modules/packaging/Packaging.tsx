import { useEffect, useState } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import TabBar from '@/src/components/core/navigation/TabBar'
import ListPagination from '@/src/components/core/paggination/ListPagination'
import SingleSelect from '@/src/components/core/select/SingleSelect'
import customToast from '@/src/components/core/toast/CustomToast'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { ConfirmModalData } from '@/src/components/modal/ConfirmModal'
import PackagingBuyers from '@/src/components/packaging/PackagingBuyers'
import PackagingRow from '@/src/components/packaging/PackagingRow'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { ModalEnums } from '@/src/enum'
import { usePackagingBalancesQuery, usePackagingFiltersQuery, usePackagingQuery } from '@/src/hooks/queries/use-packaging-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { usePageState } from '@/src/hooks/use-page-state'
import { useRoles } from '@/src/hooks/use-roles'
import { CustomDropdown, IPackaging, IPackagingBalance } from '@/src/interfaces'
import { usePackagingService } from '@/src/services/use-packaging-service'
import { packagingBuyer } from '@/src/utils/packaging'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'

// Who has to bring back what, and the drinks whose packaging has to be brought back
const Packaging = () => {
  const { t } = useTranslation(['drink', 'g'])
  const showError = useErrorToast()
  const dispatch = useAppDispatch()
  const { isAdmin } = useRoles()
  const { deletePackaging } = usePackagingService()
  const { afterPackagingChange } = useRefreshData()
  const [tab, setTab] = useState<'owed' | 'buyers' | 'drinks'>('owed')
  const filterForm = useForm()
  // picking the selected option again clears a select, which means: everyone / every drink
  const customerName: string | undefined = useWatch({ control: filterForm.control, name: 'buyer' })?.value || undefined
  const drinkId: string | undefined = useWatch({ control: filterForm.control, name: 'drink' })?.value || undefined
  const [owedPage, setOwedPage] = usePageState([customerName, drinkId])
  const [drinksPage, setDrinksPage] = usePageState()
  const balances = usePackagingBalancesQuery({ page: owedPage, customerName, drinkId })
  const packaging = usePackagingQuery({ page: drinksPage })
  const filters = usePackagingFiltersQuery().data
  const buyerOptions = (filters?.buyers ?? []).map((name) => ({ id: name, name, value: name }))
  const drinkOptions = (filters?.drinks ?? []).map((d) => ({ id: String(d.drinkId), name: d.name, value: String(d.drinkId) }))
  const owedPages = balances.data?.meta.totalPages ?? 1
  const drinksPages = packaging.data?.meta.totalPages ?? 1

  // the last row of the last page is gone (returned, removed), so that page does not exist any more
  useEffect(() => {
    if (!balances.isPlaceholderData && owedPage > Math.max(owedPages, 1)) setOwedPage(Math.max(owedPages, 1))
    if (!packaging.isPlaceholderData && drinksPage > Math.max(drinksPages, 1)) setDrinksPage(Math.max(drinksPages, 1))
  }, [owedPage, owedPages, drinksPage, drinksPages])

  const handleAdd = () => dispatch(openModal({ modal: ModalEnums.PACKAGING }))

  const handleReturn = (balance: IPackagingBalance) => () => dispatch(openModal({ modal: ModalEnums.PACKAGING_RETURN, data: { balance } }))

  const handleDelete = (item: IPackaging) => () => {
    dispatch(
      openModal({
        modal: ModalEnums.CONFIRM,
        data: {
          title: t('drink:packaging.deleteTitle'),
          message: t('drink:packaging.deleteConfirm', { name: item.name }),
          confirmText: t('g:button.delete'),
          onConfirm: async () => {
            try {
              await deletePackaging(item.drinkId)
              await afterPackagingChange()
              customToast.success(t('g:deleted'))
            } catch (error) {
              showError(error)
            }
          },
        } satisfies ConfirmModalData,
      }),
    )
  }

  const returnOptions = (balance: IPackagingBalance): CustomDropdown[] =>
    isAdmin && balance.quantity > 0 ? [{ content: { type: 'button', text: t('g:button.edit'), onClick: handleReturn(balance) } }] : []

  const typeOptions = (item: IPackaging): CustomDropdown[] =>
    isAdmin ? [{ content: { type: 'button', text: t('g:button.delete'), onClick: handleDelete(item) }, textColor: 'red' }] : []

  // the same header row as the table of categories, on a phone every cell has its own label
  const tableHeader = (labels: string[]) => (
    <div className="hidden md:block border-b-1 border-b-light-grey-alt border-solid pl-4 pr-10 pb-3 pt-2">
      <div className="grid grid-cols-3">
        {labels.map((label) => (
          <Heading key={label} text={label} variant="2" size="sm" color="grey" weight="medium" />
        ))}
      </div>
    </div>
  )

  return (
    <div className="pb-8 flex flex-col gap-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <TabBar
            label={t('drink:packaging.tabs')}
            active={tab}
            onChange={setTab}
            tabs={[
              { id: 'owed', label: t('drink:packaging.owedTitle') },
              { id: 'buyers', label: t('drink:packaging.buyersTitle') },
              { id: 'drinks', label: t('drink:packaging.typesTitle') },
            ]}
          />
        </div>
        {isAdmin && <MainButton text={t('drink:packaging.add')} variant="contained" size="medium" onClick={handleAdd} />}
      </div>

      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-3 md:p-6">
        {tab === 'owed' ? (
          balances.isPending ? (
            <TableSkeleton columns={[1, 1, 1]} rows={5} />
          ) : balances.data?.items.length || customerName || drinkId ? (
            <div>
              <FormProvider {...filterForm}>
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="w-full sm:w-72">
                    <SingleSelect
                      name="buyer"
                      label={t('drink:packaging.customer')}
                      placeholder={t('drink:packaging.allCustomers')}
                      options={buyerOptions}
                    />
                  </div>
                  <div className="w-full sm:w-72">
                    <SingleSelect
                      name="drink"
                      label={t('drink:packaging.drink')}
                      placeholder={t('drink:packaging.allDrinks')}
                      options={drinkOptions}
                    />
                  </div>
                </div>
              </FormProvider>

              {tableHeader([t('drink:packaging.customer'), t('drink:packaging.drink'), t('drink:packaging.owed')])}
              {balances.data?.items.map((balance) => (
                <PackagingRow
                  key={`${balance.customerId}-${balance.proformaId}-${balance.drinkId}`}
                  cells={[
                    { label: t('drink:packaging.customer'), text: packagingBuyer(balance) },
                    { label: t('drink:packaging.drink'), text: balance.drinkName },
                    { label: t('drink:packaging.owed'), text: String(balance.quantity) },
                  ]}
                  dropdownOptions={returnOptions(balance)}
                />
              ))}
              {!balances.data?.items.length && <Paragraph text={t('drink:packaging.noResults')} size="sm" className="mt-3" />}
              <ListPagination page={owedPage} totalPages={owedPages} onPageChange={setOwedPage} />
            </div>
          ) : (
            <Paragraph text={t('drink:packaging.nothingOwed')} size="sm" />
          )
        ) : tab === 'buyers' ? (
          <FormProvider {...filterForm}>
            <div className="w-full sm:w-72 mb-6">
              <SingleSelect
                name="buyer"
                label={t('drink:packaging.customer')}
                placeholder={t('drink:packaging.allCustomers')}
                options={buyerOptions}
              />
            </div>
            <PackagingBuyers customerName={customerName} onReturn={returnOptions} />
          </FormProvider>
        ) : packaging.isPending ? (
          <TableSkeleton columns={[2, 1]} rows={3} />
        ) : packaging.data?.items.length ? (
          <div>
            {tableHeader([t('drink:packaging.drink'), t('drink:packaging.code')])}
            {packaging.data.items.map((item) => (
              <PackagingRow
                key={item.drinkId}
                cells={[
                  { label: t('drink:packaging.drink'), text: item.name },
                  { label: t('drink:packaging.code'), text: item.code ?? '' },
                ]}
                dropdownOptions={typeOptions(item)}
              />
            ))}
            <ListPagination page={drinksPage} totalPages={drinksPages} onPageChange={setDrinksPage} />
          </div>
        ) : (
          <Paragraph text={t('drink:packaging.empty')} size="sm" />
        )}
      </div>
    </div>
  )
}

export default Packaging
