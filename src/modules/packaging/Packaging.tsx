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
import PackagingRow from '@/src/components/packaging/PackagingRow'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { ModalEnums } from '@/src/enum'
import { usePackagingBalancesQuery, usePackagingFiltersQuery, usePackagingQuery } from '@/src/hooks/queries/use-packaging-queries'
import { useVariantsQuery } from '@/src/hooks/queries/use-variant-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { usePageState } from '@/src/hooks/use-page-state'
import { useRoles } from '@/src/hooks/use-roles'
import { CustomDropdown, IPackaging, IPackagingBalance, IVariant } from '@/src/interfaces'
import { usePackagingService } from '@/src/services/use-packaging-service'
import { packagingBuyer } from '@/src/utils/packaging'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'

// Who has to bring back what, and the products whose packaging has to be brought back
const Packaging = () => {
  const { t } = useTranslation(['product', 'g'])
  const showError = useErrorToast()
  const dispatch = useAppDispatch()
  const { isAdmin } = useRoles()
  const { deletePackaging } = usePackagingService()
  const { afterPackagingChange } = useRefreshData()
  const [tab, setTab] = useState<'owed' | 'products' | 'variants'>('owed')
  const filterForm = useForm()
  // picking the selected option again clears a select, which means: everyone / every product
  const customerName: string | undefined = useWatch({ control: filterForm.control, name: 'buyer' })?.value || undefined
  const productId: string | undefined = useWatch({ control: filterForm.control, name: 'product' })?.value || undefined
  const [owedPage, setOwedPage] = usePageState([customerName, productId])
  const [productsPage, setProductsPage] = usePageState()
  const balances = usePackagingBalancesQuery({ page: owedPage, customerName, productId })
  const packaging = usePackagingQuery({ page: productsPage })
  const filters = usePackagingFiltersQuery().data
  const buyerOptions = (filters?.buyers ?? []).map((name) => ({ id: name, name, value: name }))
  const productOptions = (filters?.products ?? []).map((d) => ({ id: String(d.productId), name: d.name, value: String(d.productId) }))
  // the values of "Ambalaža" from the form of a product (PB, LIM...)
  const variants = useVariantsQuery().data
  const packageType = variants?.types.find((type) => type.code === 'package')
  const packages = variants?.variants.filter((variant) => variant.variantTypeId === packageType?.variantTypeId) ?? []
  const owedPages = balances.data?.meta.totalPages ?? 1
  const productsPages = packaging.data?.meta.totalPages ?? 1

  // the last row of the last page is gone (returned, removed), so that page does not exist any more
  useEffect(() => {
    if (!balances.isPlaceholderData && owedPage > Math.max(owedPages, 1)) setOwedPage(Math.max(owedPages, 1))
    if (!packaging.isPlaceholderData && productsPage > Math.max(productsPages, 1)) setProductsPage(Math.max(productsPages, 1))
  }, [owedPage, owedPages, productsPage, productsPages])

  const handleAdd = () => dispatch(openModal({ modal: ModalEnums.VARIANT, data: { typeCode: 'package' } }))

  const handleReturn = (balance: IPackagingBalance) => () => dispatch(openModal({ modal: ModalEnums.PACKAGING_RETURN, data: { balance } }))

  const handleDelete = (item: IPackaging) => () => {
    dispatch(
      openModal({
        modal: ModalEnums.CONFIRM,
        data: {
          title: t('product:packaging.deleteTitle'),
          message: t('product:packaging.deleteConfirm', { name: item.name }),
          confirmText: t('g:button.delete'),
          onConfirm: async () => {
            try {
              await deletePackaging(item.productId)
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
    isAdmin && balance.quantity > 0 ? [{ content: { type: 'button', icon: 'edit', text: t('g:button.edit'), onClick: handleReturn(balance) } }] : []

  const typeOptions = (item: IPackaging): CustomDropdown[] =>
    isAdmin ? [{ content: { type: 'button', icon: 'trash', text: t('g:button.delete'), onClick: handleDelete(item) }, textColor: 'red' }] : []

  const variantOptions = (variant: IVariant): CustomDropdown[] =>
    isAdmin
      ? [
          {
            content: {
              type: 'button',
              icon: 'edit',
              text: t('g:button.edit'),
              onClick: () => dispatch(openModal({ modal: ModalEnums.VARIANT, data: { variant, typeCode: 'package' } })),
            },
          },
        ]
      : []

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
            label={t('product:packaging.tabs')}
            active={tab}
            onChange={setTab}
            tabs={[
              { id: 'owed', label: t('product:packaging.owedTitle') },
              { id: 'products', label: t('product:packaging.typesTitle') },
              { id: 'variants', label: t('product:packaging.variantsTitle') },
            ]}
          />
        </div>
        {isAdmin && <MainButton text={t('product:packaging.add')} variant="contained" size="medium" onClick={handleAdd} />}
      </div>

      {/* above the table, the same as on the page of the products */}
      {tab === 'owed' && (
        <FormProvider {...filterForm}>
          <div className="flex flex-wrap gap-4">
            <div className="w-full sm:w-72">
              <SingleSelect
                name="buyer"
                label={t('product:packaging.customer')}
                placeholder={t('product:packaging.allCustomers')}
                options={buyerOptions}
              />
            </div>
            <div className="w-full sm:w-72">
              <SingleSelect
                name="product"
                label={t('product:packaging.product')}
                placeholder={t('product:packaging.allProducts')}
                options={productOptions}
              />
            </div>
          </div>
        </FormProvider>
      )}

      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-3 md:p-6">
        {tab === 'variants' ? (
          !variants ? (
            <TableSkeleton columns={[2, 1]} rows={3} />
          ) : (
            <div>
              {tableHeader([t('product:packaging.variant'), t('product:packaging.returnable')])}
              {packages.map((variant) => (
                <PackagingRow
                  key={variant.variantId}
                  cells={[
                    { label: t('product:packaging.variant'), text: variant.value },
                    { label: t('product:packaging.returnable'), text: variant.isReturnable ? t('product:packaging.yes') : '-' },
                  ]}
                  dropdownOptions={variantOptions(variant)}
                />
              ))}
            </div>
          )
        ) : tab === 'owed' ? (
          balances.isPending ? (
            <TableSkeleton columns={[1, 1, 1]} rows={5} />
          ) : balances.data?.items.length || customerName || productId ? (
            <div>
              {tableHeader([t('product:packaging.customer'), t('product:packaging.product'), t('product:packaging.owed')])}
              {balances.data?.items.map((balance) => (
                <PackagingRow
                  key={`${balance.customerId}-${balance.proformaId}-${balance.productId}`}
                  cells={[
                    { label: t('product:packaging.customer'), text: packagingBuyer(balance) },
                    { label: t('product:packaging.product'), text: balance.productName },
                    { label: t('product:packaging.owed'), text: String(balance.quantity) },
                  ]}
                  dropdownOptions={returnOptions(balance)}
                />
              ))}
              {!balances.data?.items.length && <Paragraph text={t('product:packaging.noResults')} size="sm" className="mt-3" />}
              <ListPagination page={owedPage} totalPages={owedPages} onPageChange={setOwedPage} />
            </div>
          ) : (
            <Paragraph text={t('product:packaging.nothingOwed')} size="sm" />
          )
        ) : packaging.isPending ? (
          <TableSkeleton columns={[2, 1]} rows={3} />
        ) : packaging.data?.items.length ? (
          <div>
            {tableHeader([t('product:packaging.product'), t('product:packaging.code')])}
            {packaging.data.items.map((item) => (
              <PackagingRow
                key={item.productId}
                cells={[
                  { label: t('product:packaging.product'), text: item.name },
                  { label: t('product:packaging.code'), text: item.code ?? '' },
                ]}
                dropdownOptions={typeOptions(item)}
              />
            ))}
            <ListPagination page={productsPage} totalPages={productsPages} onPageChange={setProductsPage} />
          </div>
        ) : (
          <Paragraph text={t('product:packaging.empty')} size="sm" />
        )}
      </div>
    </div>
  )
}

export default Packaging
