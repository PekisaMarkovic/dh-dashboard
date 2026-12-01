import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { FormProvider, useForm } from 'react-hook-form'
import UserProfile from '@/src/modules/profiles/UserProfile'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectAuthUser } from '@/src/state/user/authSlice'
import { UPDATE_PROFILE_VALIDATION } from '@/src/validations/users/profile'
import { useProfileQuery } from '@/src/hooks/queries/use-user-queries'
import { languageToOption } from '@/src/utils/language'
import { formatDate } from '@/src/utils/date'

const UserProfilePage = () => {
  const { user } = useAppSelector(selectAuthUser)
  const { data: profile } = useProfileQuery()
  const { i18n } = useTranslation()
  const methods = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      language: languageToOption(user?.language),
      phoneNumber: user?.phoneNumber || '',
      dateOfBirth: user?.dateOfBirth ? formatDate(user.dateOfBirth) : '',
    },
    resolver: UPDATE_PROFILE_VALIDATION,
  })

  // the token can be stale, so the form gets the current values from the api once they are loaded
  useEffect(() => {
    if (!profile) return

    methods.reset({
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      language: languageToOption(profile.language),
      phoneNumber: profile.phoneNumber || '',
      dateOfBirth: profile.dateOfBirth ? formatDate(profile.dateOfBirth) : '',
    })
  }, [profile?.userId])

  // keep the field in sync when the language is changed from the top menu
  useEffect(() => {
    methods.setValue('language', languageToOption(i18n.resolvedLanguage))
  }, [i18n.resolvedLanguage])

  return (
    <FormProvider {...methods}>
      <UserProfile />
    </FormProvider>
  )
}

export default UserProfilePage
