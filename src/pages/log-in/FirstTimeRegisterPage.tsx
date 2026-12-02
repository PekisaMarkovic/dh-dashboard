import { FormProvider, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import LandingLayout from '@/src/layouts/LandingLayout'
import FirstTimeRegisterDetails from '@/src/modules/log-in/FirstTimeRegisterDetails'
import { FIRST_TIME_REGISTER_VALIDATION } from '@/src/validations/log-in/first-time-register'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useInvitationService } from '@/src/services/use-invitation-service'
import { useEffect, useState } from 'react'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { selectAuthUser } from '@/src/state/user/authSlice'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import InvalidFistTimeRegisterToken from '@/src/modules/log-in/partials/InvalidFistTimeRegisterToken'

const FirstTimeRegisterPage = () => {
  const methods = useForm({ resolver: FIRST_TIME_REGISTER_VALIDATION })
  const { t } = useTranslation(['log-in'])
  const navigate = useNavigate()
  const { invitationId } = useParams()
  const { isInvitationValid } = useInvitationService()
  const [isLoad, setIsLoad] = useState<boolean>(false)
  const [isValid, setIsValid] = useState<boolean>(false)
  const { user, isAuthenticated } = useAppSelector(selectAuthUser)

  const checkInvitation = async () => {
    try {
      setIsValid(await isInvitationValid(invitationId!))
    } catch {
      navigate(ROUTE_NAMES.index)
    } finally {
      setIsLoad(true)
    }
  }

  useEffect(() => {
    if (!invitationId) {
      navigate(ROUTE_NAMES.index)
    } else {
      checkInvitation()
    }
  }, [])

  // a logged in user has no use for an invitation
  if (isAuthenticated && user) return <Navigate to={ROUTE_NAMES.home} replace />

  return (
    <FormProvider {...methods}>
      <LandingLayout title={t('log-in:titleInvitation')}>
        {isLoad && <>{isValid ? <FirstTimeRegisterDetails /> : <InvalidFistTimeRegisterToken />}</>}
      </LandingLayout>
    </FormProvider>
  )
}

export default FirstTimeRegisterPage
