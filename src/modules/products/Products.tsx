import { useState } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import TabBar from '@/src/components/core/navigation/TabBar'
import { useProductTypesQuery } from '@/src/hooks/queries/use-variant-queries'
import MainButton from '@/src/components/core/buttons/MainButton'
import customToast from '@/src/components/core/toast/CustomToast'
import InputText from '@/src/components/core/input/InputText'
import MultySelect from '@/src/components/core/select/MultySelect'
import SingleSelect from '@/src/components/core/select/SingleSelect'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { ModalEnums } from '@/src/enum'
import { ProductSort, ProductStockFilter } from '@/src/services/use-product-service'
import { useCategoriesQuery } from '@/src/hooks/queries/use-category-queries'
import { useProductsQuery } from '@/src/hooks/queries/use-product-queries'
import { useWarehousesQuery } from '@/src/hooks/queries/use-warehouse-queries'
import { useRoles } from '@/src/hooks/use-roles'
import { ICategory, IProduct, IWarehouse, SelectOption } from '@/src/interfaces'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'
import ListPagination from '@/src/components/core/paggination/ListPagination'
import { useDebouncedValue } from '@/src/hooks/use-debounced-value'
import { usePageState } from '@/src/hooks/use-page-state'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import ProductsList from '@/src/modules/products/ProductsList'

const NO_WAREHOUSES: IWarehouse[] = []
const STOCK_FILTERS: ProductStockFilter[] = ['warning', 'critical']
const NO_PRODUCTS: IProduct[] = []
const NO_CATEGORIES: ICategory[] = []

const Products = () => {
  const { t } = useTranslation(['product', 'g'])
  const dispatch = useAppDispatch()
  const { isAdmin } = useRoles()
  const filterForm = useForm()
  const selectedWarehouse = useWatch({ control: filterForm.control, name: 'warehouse' })
  // the search waits for a pause in typing, then the api returns the matching page
  const search = useDebouncedValue((useWatch({ control: filterForm.control, name: 'search' }) || '').trim())
  // the select is cleared by picking the selected option again, which means: all warehouses
  const warehouseId: string = selectedWarehouse?.value || ''
  const selectedStock = useWatch({ control: filterForm.control, name: 'stockLevel' })
  const stockLevel: ProductStockFilter | undefined = selectedStock?.value || undefined
  // the products in any of the picked categories, as "1,4" (also the key of the cached page)
  const selectedCategories: SelectOption[] | undefined = useWatch({ control: filterForm.control, name: 'categories' })
  const categoryIds = (selectedCategories ?? []).map((c) => c.value).join(',')
  // set by the arrows in the price column; without it the products are sorted by name
  const [sort, setSort] = useState<ProductSort>()
  // a tab for every type of products the company has; with one type there are no tabs
  const types = useProductTypesQuery().data ?? []
  const [params, setParams] = useSearchParams()
  const type = types.length > 1 ? (types.find((item) => item.code === params.get('type')) ?? types[0]) : undefined
  const handleType = (code: string) => setParams({ type: code }, { replace: true })
  const [page, setPage] = usePageState([search, warehouseId, stockLevel, categoryIds, sort, type?.productTypeId])
  // the warehouses are cached; the products come a page at a time, every page and search is cached too
  const warehousesQuery = useWarehousesQuery()
  const productsQuery = useProductsQuery({
    page,
    search,
    warehouseId: warehouseId ? Number(warehouseId) : undefined,
    stockLevel,
    categoryIds: categoryIds || undefined,
    sort,
    productTypeId: type?.productTypeId,
  })
  const warehouses = warehousesQuery.data ?? NO_WAREHOUSES
  const categories = useCategoriesQuery().data ?? NO_CATEGORIES
  const products = productsQuery.data?.items ?? NO_PRODUCTS
  const isLoad = !warehousesQuery.isPending && !productsQuery.isPending

  // adding a product needs a warehouse; the one picked in the filter is already chosen in the form
  const handleAddProduct = () => {
    if (!warehouses.length) {
      customToast.error(t('product:noWarehouses'))

      return
    }

    dispatch(
      openModal({
        modal: ModalEnums.PRODUCT,
        data: { warehouseId: warehouseId ? Number(warehouseId) : undefined, productTypeId: type?.productTypeId },
      }),
    )
  }

  return (
    <div className="pb-8">
      {type && (
        <div className="mb-4">
          <TabBar
            label={t('product:types')}
            active={type.code}
            onChange={handleType}
            tabs={types.map((item) => ({ id: item.code, label: item.name }))}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 mb-4">
        <FormProvider {...filterForm}>
          <div className="w-full sm:w-72">
            <InputText name="search" label={t('g:search')} placeholder={t('product:search')} />
          </div>

          <div className="w-full sm:w-64">
            <SingleSelect
              name="warehouse"
              label={t('product:filterWarehouse')}
              placeholder={t('product:allWarehouses')}
              options={warehouses.map((w) => ({ id: String(w.warehouseId), name: w.name, value: String(w.warehouseId) }))}
            />
          </div>

          <div className="w-full sm:w-72">
            <MultySelect
              name="categories"
              label={t('product:filterCategory')}
              placeholder={t('product:allCategories')}
              options={categories.map((c) => ({ id: String(c.categoryId), name: c.name, value: String(c.categoryId) }))}
            />
          </div>

          <div className="w-full sm:w-56">
            <SingleSelect
              name="stockLevel"
              label={t('product:filterStock')}
              placeholder={t('product:allStock')}
              options={STOCK_FILTERS.map((s) => ({ id: s, name: t(`product:stock.${s}`), value: s }))}
            />
          </div>
        </FormProvider>

        {isAdmin && (
          <div className="ml-auto">
            <MainButton text={t('product:addProduct')} variant="contained" size="medium" disabled={false} onClick={handleAddProduct} />
          </div>
        )}
      </div>

      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-6">
        {!isLoad ? (
          <TableSkeleton columns={[1, 2, 1, 1, 1]} rows={8} />
        ) : (
          <>
            {products.length ? (
              <ProductsList products={products} warehouses={warehouses} sort={sort} onSortChange={setSort} />
            ) : (
              <Paragraph text={t('product:empty')} size="sm" />
            )}
            <ListPagination page={page} totalPages={productsQuery.data?.meta.totalPages ?? 1} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  )
}

export default Products
