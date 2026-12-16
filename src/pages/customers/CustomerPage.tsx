import { useNavigate, useParams } from 'react-router-dom'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { useCustomerQuery } from '@/src/hooks/queries/use-customer-queries'
import GeneralLayout from '@/src/layouts/GeneralLayout'
import Customer from '@/src/modules/customers/Customer'

const CustomerPage = () => {
  const navigate = useNavigate()
  const customerId = Number(useParams().customerId)
  const { data: customer } = useCustomerQuery(customerId)

  const handleBack = () => navigate(ROUTE_NAMES.customers)

  return (
    <GeneralLayout isBottomHidden title={customer?.name ?? ''} backButton={{ onClick: handleBack }}>
      <Customer customerId={customerId} />
    </GeneralLayout>
  )
}

export default CustomerPage
