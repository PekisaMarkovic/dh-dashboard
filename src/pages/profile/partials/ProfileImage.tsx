import { ChangeEvent, useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/src/components/core/avatar/Avatar'
import MainButton from '@/src/components/core/buttons/MainButton'
import customToast from '@/src/components/core/toast/CustomToast'
import ErrorMessage from '@/src/components/core/typography/ErrorMessage'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { useProfileQuery } from '@/src/hooks/queries/use-user-queries'
import { User } from '@/src/interfaces'
import { useUserService } from '@/src/services/use-user-service'
import { queryClient } from '@/src/state/query-client'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectAuthUser } from '@/src/state/user/authSlice'

// the same numbers as the api (storage.constants.ts)
const IMAGE_MAX_MB = 5
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

// the profile picture with the name, it is saved the moment it is picked (it is optional)
const ProfileImage = () => {
  const { t } = useTranslation(['user'])
  const showError = useErrorToast()
  const { user } = useAppSelector(selectAuthUser)
  const { data: profile } = useProfileQuery()
  const { uploadProfileImage, deleteProfileImage } = useUserService()
  const input = useRef<HTMLInputElement>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const fullName = user ? `${user.firstName} ${user.lastName}` : ''
  const image = profile?.image

  const run = useCallback(
    async (action: () => Promise<User>, doneText: string) => {
      setIsBusy(true)

      try {
        queryClient.setQueryData(QUERY_KEYS.profile, await action())
        customToast.success(doneText)
      } catch (e) {
        showError(e)
      } finally {
        setIsBusy(false)
      }
    },
    [showError],
  )

  const handleChoose = useCallback(() => input.current?.click(), [])
  const handleRemove = useCallback(() => run(deleteProfileImage, t('user:image.removed')), [run, deleteProfileImage, t])

  const handleFile = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      event.target.value = ''

      if (!file) return

      if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
        setError(t('user:image.notImage'))

        return
      }

      if (file.size > IMAGE_MAX_MB * 1024 * 1024) {
        setError(t('user:image.tooBig', { maxMb: IMAGE_MAX_MB }))

        return
      }

      setError('')
      void run(() => uploadProfileImage(file), t('user:image.uploaded'))
    },
    [t, run, uploadProfileImage],
  )

  return (
    <div className="flex flex-col items-center gap-y-3 bg-white rounded-sm border-1 border-light-grey-alt border-solid px-4 py-6 sm:flex-row sm:items-center sm:gap-x-6 sm:px-6">
      <Avatar name={fullName} src={image?.url} size="lg" />
      <div className="flex flex-col items-center gap-y-3 min-w-0 sm:items-start">
        <div className="flex flex-col items-center gap-y-1 min-w-0 sm:items-start">
          <Heading variant="2" text={fullName} size="xl" color="black" />
          {user && <Paragraph text={user.email} size="sm" color="grey" className="truncate max-w-full" />}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <MainButton
            text={image ? t('user:image.change') : t('user:image.choose')}
            variant="outlined"
            size="small"
            htmlType="button"
            disabled={isBusy}
            onClick={handleChoose}
          />
          {image && (
            <MainButton text={t('user:image.remove')} variant="outlined" size="small" htmlType="button" disabled={isBusy} onClick={handleRemove} />
          )}
        </div>
        <Paragraph text={t('user:image.hint', { maxMb: IMAGE_MAX_MB })} color="dark-grey" className="text-center sm:text-left" />
        {error && <ErrorMessage message={error} />}
      </div>
      <input ref={input} type="file" accept={IMAGE_ACCEPT} onChange={handleFile} className="hidden" />
    </div>
  )
}

export default ProfileImage
