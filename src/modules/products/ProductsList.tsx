import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import Heading from '@/src/components/core/typography/Heading'
import SortableHeading, { SortDirection } from '@/src/components/core/table/SortableHeading'
import ProductRow from '@/src/components/products/ProductRow'
import { ConfirmModalData } from '@/src/components/modal/ConfirmModal'
import { ModalEnums } from '@/src/enum'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { ProductSort, useProductService } from '@/src/services/use-product-service'
import { useRoles } from '@/src/hooks/use-roles'
import { CustomDropdown, IProduct, IWarehouse } from '@/src/interfaces'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'
import customToast from '@/src/components/core/toast/CustomToast'

type Props = {
  products: IProduct[]
  warehouses: IWarehouse[]
  sort?: ProductSort
  onSortChange: (sort?: ProductSort) => void
}

const ProductsList = ({ products, warehouses, sort, onSortChange }: Props) => {
  const { t } = useTranslation(['product', 'warehouse', 'g'])
  const showError = useErrorToast()
  const { deleteProduct } = useProductService()
  const { afterProductChange } = useRefreshData()
  const dispatch = useAppDispatch()
  const { isAdmin } = useRoles()

  const warehouseName = (id: number) => warehouses.find((w) => w.warehouseId === id)?.name || ''

  const handleSortChange = useCallback((direction?: SortDirection) => onSortChange(direction && `price_${direction}`), [onSortChange])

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
        <div className="grid grid-cols-6">
          <div className="pl-[52px]">
            <Heading text={t('product:table.code')} variant="2" size="sm" color="grey" weight="medium" />
          </div>
          <div className="col-span-2">
            <Heading text={t('product:table.name')} variant="2" size="sm" color="grey" weight="medium" />
          </div>
          <Heading text={t('product:table.warehouse')} variant="2" size="sm" color="grey" weight="medium" />
          <SortableHeading
            text={t('product:table.price')}
            direction={sort === 'price_asc' ? 'asc' : sort === 'price_desc' ? 'desc' : undefined}
            onChange={handleSortChange}
          />
          <Heading text={t('product:table.quantity')} variant="2" size="sm" color="grey" weight="medium" />
        </div>
      </div>

      {products.map((product) => (
        <ProductRow
          key={product.productId}
          product={product}
          warehouseName={warehouseName(product.warehouseId)}
          dropdownOptions={isAdmin ? options(product) : []}
        />
      ))}
    </div>
  )
}

export default ProductsList
