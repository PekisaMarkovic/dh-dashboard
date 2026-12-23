import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectModal } from '@/src/state/shared/modal'
import ModalConfiguration, { ModalVariant } from '@/src/components/modal/partials/ModalConfiguration'
import { ModalEnums } from '@/src/enum'
import WarehouseModal from '@/src/components/modal/warehouses/WarehouseModal'
import ConfirmModal from '@/src/components/modal/ConfirmModal'
import InviteModal from '@/src/components/modal/company/InviteModal'
import ProformaDetailModal from '@/src/components/modal/proformas/ProformaDetailModal'
import ProformaPaymentModal from '@/src/components/modal/proformas/ProformaPaymentModal'
import ProformaPdfModal from '@/src/components/modal/proformas/ProformaPdfModal'
import OrderDetailModal from '@/src/components/modal/orders/OrderDetailModal'
import CancelOrderModal from '@/src/components/modal/orders/CancelOrderModal'
import PurchaseUploadModal from '@/src/components/modal/purchase-import/PurchaseUploadModal'
import PurchaseImportModal from '@/src/components/modal/purchase-import/PurchaseImportModal'
import ProductModal from '@/src/components/modal/products/ProductModal'
import CategoryModal from '@/src/components/modal/categories/CategoryModal'
import VariantModal from '@/src/components/modal/variants/VariantModal'
import PackagingReturnModal from '@/src/components/modal/packaging/PackagingReturnModal'
import CustomerModal from '@/src/components/modal/customers/CustomerModal'
import CompanyModal from '@/src/components/modal/company/CompanyModal'

type Props = {
  variant?: ModalVariant
}

const MainModal = ({ variant }: Props) => {
  const { modal } = useAppSelector(selectModal)

  const modalContext = () => {
    switch (modal) {
      case ModalEnums.WAREHOUSE:
        return <WarehouseModal />

      case ModalEnums.PRODUCT:
        return <ProductModal />

      case ModalEnums.CATEGORY:
        return <CategoryModal />

      case ModalEnums.VARIANT:
        return <VariantModal />

      case ModalEnums.PACKAGING_RETURN:
        return <PackagingReturnModal />

      case ModalEnums.COMPANY:
        return <CompanyModal />

      case ModalEnums.CUSTOMER:
        return <CustomerModal />

      case ModalEnums.PROFORMA_DETAIL:
        return <ProformaDetailModal />

      case ModalEnums.PROFORMA_PAYMENT:
        return <ProformaPaymentModal />

      case ModalEnums.PROFORMA_PDF:
        return <ProformaPdfModal />

      case ModalEnums.ORDER_DETAIL:
        return <OrderDetailModal />

      case ModalEnums.ORDER_CANCEL:
        return <CancelOrderModal />

      case ModalEnums.PURCHASE_IMPORT:
        return <PurchaseImportModal />

      case ModalEnums.PURCHASE_UPLOAD:
        return <PurchaseUploadModal />

      case ModalEnums.INVITE:
        return <InviteModal />

      case ModalEnums.CONFIRM:
        return <ConfirmModal />
    }
  }

  return <>{modal ? <ModalConfiguration variant={variant}>{modalContext()}</ModalConfiguration> : null}</>
}

export default MainModal
