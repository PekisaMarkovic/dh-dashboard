import GeneralLayout from '@/src/layouts/GeneralLayout'
import PurchaseImportHistory from '@/src/modules/purchase-import/PurchaseImportHistory'

const PurchaseImportPage = () => (
  <GeneralLayout isBottomHidden>
    <PurchaseImportHistory />
  </GeneralLayout>
)

export default PurchaseImportPage
