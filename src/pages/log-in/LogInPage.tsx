import { FormProvider, useForm } from 'react-hook-form'
import LogInDetails from '@/src/modules/log-in/LogInDetails'
import { LOG_IN_VALIDATION } from '@/src/validations/log-in/log-in'
import LandingLayout from '@/src/layouts/LandingLayout'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { selectAuthUser } from '@/src/state/user/authSlice'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'

const LogInPage = () => {
  const methods = useForm({ resolver: LOG_IN_VALIDATION })
  const { t } = useTranslation(['log-in'])
  const { user, isAuthenticated } = useAppSelector(selectAuthUser)

  // a logged in user has nothing to do here (back button, typed url)
  if (isAuthenticated && user) return <Navigate to={ROUTE_NAMES.home} replace />

  return (
    <FormProvider {...methods}>
      <LandingLayout title={t('log-in:title')}>
        <LogInDetails />
      </LandingLayout>
    </FormProvider>
  )
}

export default LogInPage
