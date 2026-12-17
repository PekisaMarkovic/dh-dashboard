import { useTranslation } from 'react-i18next'
import Avatar from '@/src/components/core/avatar/Avatar'
import ImageUploadCard from '@/src/components/core/image/ImageUploadCard'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { useProfileQuery } from '@/src/hooks/queries/use-user-queries'
import { useUserService } from '@/src/services/use-user-service'
import { queryClient } from '@/src/state/query-client'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectAuthUser } from '@/src/state/user/authSlice'

// the profile picture with the name
const ProfileImage = () => {
  const { t } = useTranslation(['user'])
  const { user } = useAppSelector(selectAuthUser)
  const { data: profile } = useProfileQuery()
  const { uploadProfileImage, deleteProfileImage } = useUserService()
  const fullName = user ? `${user.firstName} ${user.lastName}` : ''
  const image = profile?.image

  return (
    <ImageUploadCard
      preview={<Avatar name={fullName} src={image?.url} size="lg" />}
      title={fullName}
      subtitle={user?.email}
      hasImage={!!image}
      upload={async (file) => {
        queryClient.setQueryData(QUERY_KEYS.profile, await uploadProfileImage(file))
      }}
      remove={async () => {
        queryClient.setQueryData(QUERY_KEYS.profile, await deleteProfileImage())
      }}
      uploadedText={t('user:image.uploaded')}
      removedText={t('user:image.removed')}
    />
  )
}

export default ProfileImage
