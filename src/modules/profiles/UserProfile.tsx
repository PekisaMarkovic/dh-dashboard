import { FieldValues, SubmitHandler } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import customToast from '@/src/components/core/toast/CustomToast'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { SaveDisabledEnums } from '@/src/enum'
import { useUserService } from '@/src/services/use-user-service'
import GeneralLayout from '@/src/layouts/GeneralLayout'
import UserInfo from '@/src/pages/profile/partials/UserInfo'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { handleAllowSave, handleDisableSave } from '@/src/state/shared/behaviours'
import { selectAuthUser, setUserProfileData } from '@/src/state/user/authSlice'
import { applyLanguage } from '@/src/utils/language'
import { formatToIsoDate } from '@/src/utils/date'
import { queryClient } from '@/src/state/query-client'
import { QUERY_KEYS } from '@/src/constatns/query-keys'

const UserProfile = () => {
  const { user } = useAppSelector(selectAuthUser)
  const { t } = useTranslation(['g'])
  const showError = useErrorToast()
  const { updateProfile } = useUserService()
  const dispatch = useAppDispatch()

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    // empty values are sent as null, so the fields can be cleared
    const body = {
      language: values.language?.value,
      phoneNumber: values.phoneNumber?.trim() || null,
      dateOfBirth: values.dateOfBirth ? formatToIsoDate(values.dateOfBirth) : null,
    }

    try {
      dispatch(handleDisableSave(SaveDisabledEnums.EDIT_PROFILE))

      // the api answers with the saved user, the form and the menu read it from the cache
      queryClient.setQueryData(QUERY_KEYS.profile, await updateProfile(body))

      if (user) {
        dispatch(setUserProfileData({ user: { ...user, ...body, dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null } }))
      }

      applyLanguage(body.language)
      customToast.success(t('g:profileSaved'))
    } catch (error) {
      showError(error)
    } finally {
      dispatch(handleAllowSave(SaveDisabledEnums.EDIT_PROFILE))
    }
  }

  return (
    <GeneralLayout type="GENERAL_FORM" submit={onSubmit}>
      <UserInfo />
    </GeneralLayout>
  )
}

export default UserProfile
