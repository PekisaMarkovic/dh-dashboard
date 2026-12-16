import { useNavigate } from 'react-router-dom'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import GeneralLayout from '@/src/layouts/GeneralLayout'
import CreateProforma from '@/src/modules/proformas/CreateProforma'

const CreateProformaPage = () => {
  const navigate = useNavigate()

  const handleBack = () => navigate(ROUTE_NAMES.proformas)

  return (
    <GeneralLayout isBottomHidden backButton={{ onClick: handleBack }}>
      {/* the page is as high as the screen: only the middle of the card scrolls */}
      <div className="h-full pb-3">
        <CreateProforma />
      </div>
    </GeneralLayout>
  )
}

export default CreateProformaPage
