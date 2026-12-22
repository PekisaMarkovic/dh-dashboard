import axios from 'axios'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import customToast from '@/src/components/core/toast/CustomToast'
import Paragraph from '@/src/components/core/typography/Paragraph'
import DataSection from '@/src/components/section/DataSection'
import { ModalEnums } from '@/src/enum'
import { ConfirmModalData } from '@/src/components/modal/ConfirmModal'
import { formatCents } from '@/src/utils/money'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useWarehouseService } from '@/src/services/use-warehouse-service'
import { useRoles } from '@/src/hooks/use-roles'
import { CustomDropdown, IWarehouse } from '@/src/interfaces'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'
import ProductsTable from '@/src/modules/warehouses/ProductsTable'

type Props = {
  warehouse: IWarehouse
}

const WarehouseCard = ({ warehouse }: Props) => {
  const { t } = useTranslation(['warehouse', 'g'])
  const { deleteWarehouse: removeWarehouse } = useWarehouseService()
  const showError = useErrorToast()
  const dispatch = useAppDispatch()
  const { afterWarehouseChange } = useRefreshData()
  const { isAdmin } = useRoles()

  const { productsCount, totalValueCents } = warehouse

  const deleteWarehouse = async () => {
    try {
      await removeWarehouse(warehouse.warehouseId)
      await afterWarehouseChange()
      customToast.success(t('g:deleted'))
    } catch (error) {
      // 409: somebody added a product in the meantime
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        customToast.error(t('warehouse:notEmptyTitle'))
      } else {
        showError(error)
      }

      await afterWarehouseChange()
    }
  }

  const handleDelete = () => {
    // a warehouse must be emptied first, so only explain why it can not be deleted yet
    if (productsCount) {
      dispatch(
        openModal({
          modal: ModalEnums.CONFIRM,
          data: { title: t('warehouse:notEmptyTitle'), message: t('warehouse:notEmptyMessage', { count: productsCount }) } satisfies ConfirmModalData,
        }),
      )
      return
    }

    dispatch(
      openModal({
        modal: ModalEnums.CONFIRM,
        data: {
          title: t('warehouse:deleteWarehouseTitle'),
          message: t('warehouse:deleteWarehouseConfirm', { name: warehouse.name }),
          confirmText: t('g:button.delete'),
          onConfirm: deleteWarehouse,
        } satisfies ConfirmModalData,
      }),
    )
  }

  const handleEdit = () => dispatch(openModal({ modal: ModalEnums.WAREHOUSE, data: { warehouse } }))

  const handleAddProduct = () => dispatch(openModal({ modal: ModalEnums.PRODUCT, data: { warehouseId: warehouse.warehouseId } }))

  const options: CustomDropdown[] = [
    { content: { type: 'button', icon: 'edit', text: t('g:button.edit'), onClick: handleEdit } },
    { content: { type: 'button', icon: 'trash', text: t('g:button.delete'), onClick: handleDelete }, textColor: 'red' },
  ]

  return (
    <DataSection
      title={warehouse.isDefault ? `${warehouse.name} · ${t('warehouse:defaultBadge')}` : warehouse.name}
      subtitle={t('warehouse:totalValue', { value: formatCents(totalValueCents) })}
      dropdownOptions={isAdmin ? options : []}
      element={
        isAdmin ? (
          <div className="mb-6 mr-8">
            <MainButton text={t('warehouse:addProduct')} variant="outlined" size="small" onClick={handleAddProduct} />
          </div>
        ) : undefined
      }
    >
      {productsCount ? <ProductsTable warehouseId={warehouse.warehouseId} /> : <Paragraph text={t('warehouse:noProducts')} size="sm" />}
    </DataSection>
  )
}

export default WarehouseCard
