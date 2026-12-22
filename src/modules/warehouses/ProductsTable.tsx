import { useTranslation } from 'react-i18next'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import ListPagination from '@/src/components/core/paggination/ListPagination'
import { usePageState } from '@/src/hooks/use-page-state'
import { useProductsQuery } from '@/src/hooks/queries/use-product-queries'
import Heading from '@/src/components/core/typography/Heading'
import WarehouseProductRow from '@/src/components/warehouses/WarehouseProductRow'
import { ConfirmModalData } from '@/src/components/modal/ConfirmModal'
import { ModalEnums } from '@/src/enum'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useProductService } from '@/src/services/use-product-service'
import { useRoles } from '@/src/hooks/use-roles'
import { CustomDropdown, IProduct } from '@/src/interfaces'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'
import customToast from '@/src/components/core/toast/CustomToast'

type Props = {
  warehouseId: number
}

const NO_PRODUCTS: IProduct[] = []

const ProductsTable = ({ warehouseId }: Props) => {
  const { t } = useTranslation(['warehouse', 'g'])
  const showError = useErrorToast()
  const { deleteProduct } = useProductService()
  const { afterProductChange } = useRefreshData()
  const dispatch = useAppDispatch()
  const { isAdmin } = useRoles()
  const [page, setPage] = usePageState([warehouseId])
  // one page of the products of this warehouse, every page is cached
  const { data } = useProductsQuery({ page, warehouseId })
  const products = data?.items ?? NO_PRODUCTS

  const handleEdit = (product: IProduct) => () =>
    dispatch(openModal({ modal: ModalEnums.PRODUCT, data: { product, warehouseId: product.warehouseId } }))

  const handleDelete = (product: IProduct) => () => {
    dispatch(
      openModal({
        modal: ModalEnums.CONFIRM,
        data: {
          title: t('warehouse:deleteProductTitle'),
          message: t('warehouse:deleteProductConfirm', { name: product.name }),
          confirmText: t('g:button.delete'),
          onConfirm: async () => {
            try {
              await deleteProduct(product.productId)
              await afterProductChange()
              customToast.success(t('g:deleted'))
            } catch (error) {
              showError(error)
            }
          },
        } satisfies ConfirmModalData,
      }),
    )
  }

  const options = (product: IProduct): CustomDropdown[] => [
    { content: { type: 'button', icon: 'edit', text: t('g:button.edit'), onClick: handleEdit(product) } },
    { content: { type: 'button', icon: 'trash', text: t('g:button.delete'), onClick: handleDelete(product) }, textColor: 'red' },
  ]

  return (
    <div>
      <div className="hidden md:block border-b-1 border-b-light-grey-alt border-solid pl-4 pr-10 pb-3 pt-2">
        <div className="grid grid-cols-5">
          <Heading text={t('warehouse:table.code')} variant="2" size="sm" color="grey" weight="medium" />
          <div className="col-span-2">
            <Heading text={t('warehouse:table.name')} variant="2" size="sm" color="grey" weight="medium" />
          </div>
          <Heading text={t('warehouse:table.price')} variant="2" size="sm" color="grey" weight="medium" />
          <Heading text={t('warehouse:table.quantity')} variant="2" size="sm" color="grey" weight="medium" />
        </div>
      </div>

      {products.map((product) => (
        <WarehouseProductRow key={product.productId} product={product} dropdownOptions={isAdmin ? options(product) : []} />
      ))}

      <ListPagination page={page} totalPages={data?.meta.totalPages ?? 1} onPageChange={setPage} />
    </div>
  )
}

export default ProductsTable
