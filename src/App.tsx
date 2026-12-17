import { Fragment } from 'react/jsx-runtime'
import { useAuth } from '@/src/hooks/use-auth'
import { useCompanyBrand } from '@/src/hooks/use-company-brand'
import AppRoutes from '@/src/routes/AppRoutes'

function App() {
  const { isLoad } = useAuth()
  useCompanyBrand()

  return isLoad ? <AppRoutes /> : <Fragment />
}

export default App
