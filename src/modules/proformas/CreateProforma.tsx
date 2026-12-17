import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Skeleton from '@/src/components/skeleton/Skeleton'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import ProductImage from '@/src/components/products/ProductImage'
import MainButton from '@/src/components/core/buttons/MainButton'
import SingleSelect from '@/src/components/core/select/SingleSelect'
import customToast from '@/src/components/core/toast/CustomToast'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import ListPagination from '@/src/components/core/paggination/ListPagination'
import { usePagedList } from '@/src/hooks/use-paged-list'
import { useDebouncedValue } from '@/src/hooks/use-debounced-value'
import { usePageState } from '@/src/hooks/use-page-state'
import InputText from '@/src/components/core/input/InputText'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { TOP_MENU_SLOT_ID } from '@/src/layouts/partials/TopMenu'
import { ModalEnums } from '@/src/enum'
import { useCustomerOptionsQuery } from '@/src/hooks/queries/use-customer-queries'
import { useProductsQuery } from '@/src/hooks/queries/use-product-queries'
import { useProformaQuery } from '@/src/hooks/queries/use-proforma-queries'
import { useWarehousesQuery } from '@/src/hooks/queries/use-warehouse-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useProformaService } from '@/src/services/use-proforma-service'
import { useRoles } from '@/src/hooks/use-roles'
import { ICustomerOption, IProduct, IWarehouse, SelectOption } from '@/src/interfaces'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'
import { openPdfTab } from '@/src/utils/files'
import ProformaTotals from '@/src/components/proformas/ProformaTotals'
import ProformaSteps from '@/src/components/proformas/ProformaSteps'
import ProformaPickList from '@/src/components/proformas/ProformaPickList'
import ProformaLinesList from '@/src/components/proformas/ProformaLinesList'
import { lineCents, vatCents } from '@/src/utils/money'

const NO_WAREHOUSES: IWarehouse[] = []
const NO_CUSTOMERS: ICustomerOption[] = []
const NO_PRODUCTS: IProduct[] = []
// the list takes the whole height of the screen and scrolls, so a page holds more than the usual 10
const PRODUCTS_PER_PAGE = 30

type Quantities = Record<number, number>

const withoutKey = (values: Quantities, key: number) => {
  const next = { ...values }

  delete next[key]

  return next
}

const toCustomerOption = (c: ICustomerOption): SelectOption => ({ id: String(c.customerId), name: c.name, value: String(c.customerId) })

const toOption = (w: IWarehouse): SelectOption => ({ id: String(w.warehouseId), name: w.name, value: String(w.warehouseId) })

type Props = {
  // set: an existing proforma is changed, else a new one is made
  proformaId?: number
}

const CreateProforma = ({ proformaId }: Props) => {
  const isEdit = !!proformaId
  const { t } = useTranslation(['proforma', 'g'])
  const showError = useErrorToast()
  const { createProforma, updateProforma, getProformaPdf } = useProformaService()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isAdmin } = useRoles()
  const { afterProformaChange } = useRefreshData()
  const methods = useForm<{ warehouse?: SelectOption; customer?: SelectOption; search?: string }>({
    defaultValues: { warehouse: undefined, customer: undefined, search: '' },
  })
  const selected = useWatch({ control: methods.control, name: 'warehouse' })
  // the search waits for a pause in typing, then the api returns the matching page of products
  const search = useDebouncedValue((useWatch({ control: methods.control, name: 'search' }) || '').trim())
  const customer = useWatch({ control: methods.control, name: 'customer' })
  // the lists come from the cache: a visit after the first one shows them right away
  const warehousesQuery = useWarehousesQuery()
  const customersQuery = useCustomerOptionsQuery()
  const warehouses = warehousesQuery.data ?? NO_WAREHOUSES
  const customers = customersQuery.data ?? NO_CUSTOMERS
  const isLoad = !warehousesQuery.isPending
  // what is on the proforma, and what is being edited in the "add products" view
  const [lines, setLines] = useState<Quantities>({})
  const [draft, setDraft] = useState<Quantities>({})
  // the price (for this proforma only) and the discount in percent of the added products
  const [prices, setPrices] = useState<Quantities>({})
  const [discounts, setDiscounts] = useState<Quantities>({})
  const [view, setView] = useState<'pick' | 'review'>('pick')
  const [isSaving, setIsSaving] = useState(false)

  const defaultWarehouse = warehouses.find((w) => w.isDefault) ?? warehouses[0]
  // there is always a warehouse in use: the picked one, or the default one
  const warehouseId = warehouses.find((w) => String(w.warehouseId) === selected?.value)?.warehouseId ?? defaultWarehouse?.warehouseId

  // editing: the proforma is loaded once and fills the form (warehouse, buyer, lines, prices, discounts)
  const proformaQuery = useProformaQuery(proformaId)
  const proforma = proformaQuery.data
  const isFilled = useRef(false)
  // the top bar is drawn in the same pass, so its slot is there only after the first one
  const [headerSlot, setHeaderSlot] = useState<HTMLElement | null>(null)

  useEffect(() => setHeaderSlot(document.getElementById(TOP_MENU_SLOT_ID)), [])

  useEffect(() => {
    if (!isEdit || isFilled.current || !proforma || !warehouses.length) return

    const warehouse = warehouses.find((w) => w.warehouseId === proforma.warehouseId)
    // lines of products that were deleted can not be edited
    const items = (proforma.items ?? []).filter((item) => item.productId != null)

    isFilled.current = true
    if (warehouse) methods.setValue('warehouse', toOption(warehouse))
    if (proforma.customerId) {
      const buyer = customers.find((c) => c.customerId === proforma.customerId)

      methods.setValue(
        'customer',
        buyer ? toCustomerOption(buyer) : { id: String(proforma.customerId), name: proforma.customerName || '', value: String(proforma.customerId) },
      )
    } else if (proforma.customerName) {
      methods.setValue('customer', { id: '', name: proforma.customerName, value: '' })
    }

    // the products are known by what was on the proforma, the real ones replace them when a page of the warehouse loads
    setKnown((prev) => ({
      ...Object.fromEntries(
        items.map((i) => [
          i.productId as number,
          {
            productId: i.productId as number,
            code: i.code || '',
            name: i.name,
            price: i.unitPrice,
            quantity: 0,
            warningQuantity: 0,
            criticalQuantity: 0,
            warehouseId: proforma.warehouseId,
            companyId: 0,
          },
        ]),
      ),
      ...prev,
    }))
    setLines(Object.fromEntries(items.map((i) => [i.productId as number, i.quantity])))
    setPrices(Object.fromEntries(items.map((i) => [i.productId as number, i.unitPrice])))
    setDiscounts(Object.fromEntries(items.map((i) => [i.productId as number, i.discountPercent])))
    setView('review')
  }, [proforma, warehouses, customers])

  // the default warehouse is picked at the start, a picked one stays
  useEffect(() => {
    if (!isEdit && warehouses.length && !methods.getValues('warehouse')?.value) methods.setValue('warehouse', toOption(defaultWarehouse))
  }, [warehouses])

  // one page of the products of the warehouse in use (every page and search is cached; 30 seconds fresh because the stock changes often)
  const [pickPageNo, setPickPageNo] = usePageState([search, warehouseId])
  const productsQuery = useProductsQuery({ page: pickPageNo, limit: PRODUCTS_PER_PAGE, search, warehouseId }, !!warehouseId)
  // while another warehouse loads, the previous page stays in the query, but its products must not be shown
  const isOtherWarehouse = !!productsQuery.data?.items.some((d) => d.warehouseId !== warehouseId)
  const products = (!isOtherWarehouse && productsQuery.data?.items) || NO_PRODUCTS
  const productsLoad = !isOtherWarehouse && (productsQuery.isSuccess || productsQuery.isError)
  const pickTotalPages = productsQuery.data?.meta.totalPages ?? 1
  // the products that were on a page, so the amounts of the chosen ones stay known on other pages
  const [known, setKnown] = useState<Record<number, IProduct>>({})

  // another warehouse means other products, so the proforma starts again
  useEffect(() => {
    // editing: the warehouse of the proforma never changes
    if (isEdit) return

    setKnown({})
    setLines({})
    setDraft({})
    setPrices({})
    setDiscounts({})
    // the proforma always starts at choosing the products
    setView('pick')
    methods.setValue('search', '')
  }, [warehouseId])

  // runs after the reset above, so a page that is already cached is not wiped when the warehouse changes
  useEffect(() => {
    if (isOtherWarehouse || !productsQuery.data) return

    setKnown((prev) => ({ ...prev, ...Object.fromEntries(productsQuery.data.items.map((d) => [d.productId, d])) }))
  }, [productsQuery.data, isOtherWarehouse])

  // the changed price of this proforma, or the price of the product
  const priceOf = (product: IProduct) => prices[product.productId] ?? product.price
  const discountOf = (product: IProduct) => discounts[product.productId] ?? 0
  const lineTotalCents = (product: IProduct, quantity: number) => lineCents(priceOf(product), quantity, discountOf(product))

  const byIds = (quantities: Quantities) =>
    Object.keys(quantities)
      .map((id) => known[Number(id)])
      .filter((d): d is IProduct => !!d && (quantities[d.productId] || 0) > 0)
      // newest first, the same as the list they are picked from (a bigger id is a newer product)
      .sort((a, b) => b.productId - a.productId)

  const added = byIds(lines)
  const totalCents = added.reduce((sum, d) => sum + lineTotalCents(d, lines[d.productId]), 0)
  const totalVatCents = added.reduce((sum, d) => sum + vatCents(lineTotalCents(d, lines[d.productId])), 0)
  // the search filters the added products too, the totals and the save always use all of them
  const needle = search.toLocaleLowerCase()
  const shown = needle ? added.filter((d) => `${d.name} ${d.code}`.toLocaleLowerCase().includes(needle)) : added
  const linesPage = usePagedList(shown, [], PRODUCTS_PER_PAGE)
  const drafted = byIds(draft)
  const draftCents = drafted.reduce((sum, d) => sum + lineTotalCents(d, draft[d.productId] || 0), 0)
  const draftVatCents = drafted.reduce((sum, d) => sum + vatCents(lineTotalCents(d, draft[d.productId] || 0)), 0)

  // step 1 -> step 2: the chosen products go on the proforma
  const handleNext = () => {
    setLines(Object.fromEntries(Object.entries(draft).filter(([, quantity]) => quantity > 0)))
    methods.setValue('search', '')
    setView('review')
  }

  // step 2 -> step 1: the products of the proforma are chosen again, with their quantities
  const handleBack = () => {
    methods.setValue('search', '')
    setDraft({ ...lines })
    setView('pick')
  }

  const handleCreate = async () => {
    if (!added.length) {
      customToast.error(t('proforma:addAtLeastOne'))
      return
    }

    // the tab for the PDF has to be opened right in the click, before waiting for the api
    const pdfTab = openPdfTab()

    setIsSaving(true)

    try {
      const proforma = await createProforma({
        warehouseId,
        // a picked customer, or a name typed by hand
        ...(customer?.value ? { customerId: Number(customer.value) } : customer?.name && { customerName: customer.name }),
        items: added.map((d) => ({
          productId: d.productId,
          quantity: lines[d.productId],
          // the price is sent only when it was changed
          ...(prices[d.productId] !== undefined && { unitPrice: prices[d.productId] }),
          discountPercent: discountOf(d),
        })),
      })

      customToast.success(t('proforma:created', { number: proforma.number }))
      // the proformas and the stock of the products changed (not awaited: the page is left right away)
      void afterProformaChange()
      navigate(ROUTE_NAMES.proformas)

      // the proforma is made, so it opens in a new tab together with the print dialog.
      // If that fails, it can be printed or downloaded later from the list
      if (!pdfTab) {
        customToast.error(t('proforma:popupBlocked'))
        return
      }

      try {
        pdfTab.show(await getProformaPdf(proforma.proformaId), proforma.number)
      } catch (error) {
        pdfTab.close()
        showError(error)
      }
    } catch (error) {
      pdfTab?.close()
      showError(error)
      setIsSaving(false)
    }
  }

  const handleSave = async () => {
    if (!added.length) {
      customToast.error(t('proforma:addAtLeastOne'))
      return
    }

    // the tab for the PDF has to be opened right in the click, before waiting for the api
    const pdfTab = openPdfTab()

    setIsSaving(true)

    try {
      const saved = await updateProforma(proformaId as number, {
        // the buyer can be removed too
        customerId: customer?.value ? Number(customer.value) : null,
        customerName: customer?.value ? undefined : customer?.name || null,
        items: added.map((d) => ({
          productId: d.productId,
          quantity: lines[d.productId],
          unitPrice: priceOf(d),
          discountPercent: discountOf(d),
        })),
      })

      customToast.success(t('proforma:edit.updated', { number: saved.number }))
      void afterProformaChange()
      navigate(ROUTE_NAMES.proformas)

      // the changed proforma opens again in a new tab together with the print dialog
      if (!pdfTab) {
        customToast.error(t('proforma:popupBlocked'))
        return
      }

      try {
        pdfTab.show(await getProformaPdf(saved.proformaId), saved.number)
      } catch (error) {
        pdfTab.close()
        showError(error)
      }
    } catch (error) {
      pdfTab?.close()
      showError(error)
      setIsSaving(false)
    }
  }

  const close = () => navigate(ROUTE_NAMES.proformas)

  const handleAddWarehouse = () => dispatch(openModal({ modal: ModalEnums.WAREHOUSE }))

  const handleAddProduct = () => dispatch(openModal({ modal: ModalEnums.PRODUCT, data: { warehouseId } }))

  // one handler for every "remove" in the list: it takes the product off the proforma
  const handleRemoveLine = (productId: number) => {
    // the last product was removed: back to choosing the products
    if (added.length === 1 && added[0].productId === productId) {
      setDraft({})
      methods.setValue('search', '')
      setView('pick')
    }

    setLines((prev) => withoutKey(prev, productId))
    setPrices((prev) => withoutKey(prev, productId))
    setDiscounts((prev) => withoutKey(prev, productId))
  }

  const handleDraftQuantity = useCallback((productId: number, value: number) => setDraft((prev) => ({ ...prev, [productId]: value })), [])
  const handleLineQuantity = useCallback((productId: number, value: number) => setLines((prev) => ({ ...prev, [productId]: value })), [])
  const handlePrice = useCallback((productId: number, value: number) => setPrices((prev) => ({ ...prev, [productId]: value })), [])
  const handleDiscount = useCallback((productId: number, value: number) => setDiscounts((prev) => ({ ...prev, [productId]: value })), [])
  const customerAddLabel = useCallback((name: string) => t('proforma:builder.customerAdd', { name }), [t])

  if (!isLoad || (isEdit && !isFilled.current && !proformaQuery.isError)) {
    return (
      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-4 md:p-6">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-4 w-96 max-w-full mt-3" />
        <div className="flex flex-wrap gap-4 mt-6">
          <Skeleton className="h-12 w-full sm:w-60" />
          <Skeleton className="h-12 w-full sm:w-60" />
          <Skeleton className="h-12 w-full sm:w-60" />
        </div>
        <div className="mt-6">
          <TableSkeleton columns={[2, 1, 1, 1.4, 1]} rows={6} />
        </div>
      </div>
    )
  }

  // a proforma is made of the products of a warehouse, so a warehouse comes first
  if (!warehouses.length) {
    return (
      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-4 md:p-6 max-w-xl">
        <Heading text={t('proforma:noWarehouseTitle')} variant="2" size="base" color="black" />
        <Paragraph text={isAdmin ? t('proforma:noWarehouse') : t('proforma:noWarehouseUser')} size="sm" color="grey" className="mt-3" />
        <div className="flex justify-end gap-x-4 mt-8">
          <MainButton text={t('g:button.cancel')} variant="alternative" size="medium" onClick={close} />
          {isAdmin && <MainButton text={t('proforma:createWarehouse')} variant="contained" size="medium" onClick={handleAddWarehouse} />}
        </div>
      </div>
    )
  }

  const isPick = view === 'pick'
  // the warehouse is chosen in the first step, a new warehouse starts the proforma again
  const isWarehouseLocked = !isPick || isEdit

  return (
    <FormProvider {...methods}>
      {/* three parts: the top and the bottom are always there, only the middle scrolls */}
      <div className="flex flex-col md:h-full mb-6 md:mb-0 bg-white rounded-sm border-1 border-light-grey-alt border-solid p-4">
        <div className="shrink-0">
          {headerSlot && createPortal(<ProformaSteps step={isPick ? 1 : 2} />, headerSlot)}
          {/* on a bigger screen the steps say enough, the height goes to the products */}
          <div className="md:hidden mb-4">
            <Heading
              text={isPick ? t('proforma:pick.title') : isEdit ? t('proforma:edit.title') : t('proforma:createModal.title')}
              variant="2"
              size="base"
              color="black"
            />
            <Paragraph
              text={isPick ? t('proforma:pick.subtitle') : isEdit ? t('proforma:edit.subtitle') : t('proforma:createModal.subtitle')}
              size="sm"
              color="grey"
              className="mt-1"
            />
          </div>

          {/* the same filters on both steps: search, warehouse, customer */}
          <div className="flex flex-wrap items-start gap-4">
            {(!isPick || products.length > 0 || search !== '') && (
              <div className="w-full sm:w-60">
                <InputText name="search" label={t('g:search')} placeholder={t('product:search')} />
              </div>
            )}

            <div className="w-full sm:w-60">
              <SingleSelect
                name="warehouse"
                label={t('proforma:builder.warehouse')}
                placeholder={t('proforma:builder.warehousePlh')}
                options={warehouses.map(toOption)}
                isDisabled={isWarehouseLocked}
              />
            </div>

            <div className="w-full sm:w-60">
              <SingleSelect
                name="customer"
                label={t('proforma:builder.customer')}
                placeholder={t('proforma:builder.customerPlh')}
                options={customers.map(toCustomerOption)}
                createLabel={customerAddLabel}
              />
            </div>
          </div>
        </div>

        {/* the key: another page starts from the top */}
        <div key={isPick ? `pick-${pickPageNo}` : `review-${linesPage.page}`} className="md:flex-1 md:min-h-0 md:overflow-y-auto mt-3">
          {isPick && !productsLoad ? (
            <TableSkeleton columns={[2, 1, 1, 1.4, 1]} rows={6} />
          ) : isPick ? (
            productsLoad && !products.length && !search ? (
              // in the middle of the empty card, so the eye goes to the button
              <div className="h-full flex flex-col items-center justify-center gap-y-4 py-10 text-center">
                <ProductImage size="lg" alt="" />
                <Paragraph text={isAdmin ? t('proforma:noProducts') : t('proforma:noProductsUser')} size="sm" color="grey" />
                {isAdmin && <MainButton text={t('proforma:addProducts')} variant="contained" size="medium" onClick={handleAddProduct} />}
              </div>
            ) : (
              <ProformaPickList
                products={products}
                quantities={draft}
                priceOf={priceOf}
                lineCentsOf={lineTotalCents}
                onQuantityChange={handleDraftQuantity}
              />
            )
          ) : (
            <div>
              {shown.length ? (
                <ProformaLinesList
                  products={linesPage.pageItems}
                  quantities={lines}
                  priceOf={priceOf}
                  discountOf={discountOf}
                  lineCentsOf={lineTotalCents}
                  onQuantityChange={handleLineQuantity}
                  onPriceChange={handlePrice}
                  onDiscountChange={handleDiscount}
                  onRemove={handleRemoveLine}
                />
              ) : (
                <Paragraph text={t('proforma:createModal.noItems')} size="sm" color="grey" className="py-4" />
              )}
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-wrap items-center justify-end gap-x-8 gap-y-3 pt-3 border-t-1 border-t-light-grey-alt border-solid">
          {/* the pages keep to the left */}
          <div className="mr-auto [&>div]:pt-0">
            {isPick ? (
              <ListPagination page={pickPageNo} totalPages={pickTotalPages} onPageChange={setPickPageNo} />
            ) : (
              <ListPagination page={linesPage.page} totalPages={linesPage.totalPages} onPageChange={linesPage.setPage} />
            )}
          </div>

          <ProformaTotals grossCents={isPick ? draftCents : totalCents} vatCents={isPick ? draftVatCents : totalVatCents} />

          <div className="flex justify-end gap-x-4">
            {isPick ? (
              <>
                <MainButton text={t('g:button.cancel')} variant="alternative" size="medium" onClick={close} />
                <MainButton text={t('g:button.next')} variant="contained" size="medium" isInactive={!drafted.length} onClick={handleNext} />
              </>
            ) : (
              <>
                <MainButton text={t('g:button.back')} variant="alternative" size="medium" onClick={handleBack} />
                <MainButton
                  text={isEdit ? t('proforma:edit.save') : t('proforma:create')}
                  variant="contained"
                  size="medium"
                  disabled={isSaving}
                  onClick={isEdit ? handleSave : handleCreate}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </FormProvider>
  )
}

export default CreateProforma
