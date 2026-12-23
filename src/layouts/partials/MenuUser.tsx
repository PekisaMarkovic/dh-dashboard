import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import Avatar from '@/src/components/core/avatar/Avatar'
import IconButton from '@/src/components/core/buttons/IconButton'
import { ICONS } from '@/src/components/core/icons/paths'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { useProfileQuery } from '@/src/hooks/queries/use-user-queries'
import LanguageSelect from '@/src/layouts/partials/LanguageSelect'
import { useAuthService } from '@/src/services/use-auth-service'
import { queryClient } from '@/src/state/query-client'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { removeUserData, selectAuthUser } from '@/src/state/user/authSlice'
import { clearLocalStorageTokens } from '@/src/utils/token'

// the bottom of the side menu: who is logged in, the language and the log out
const MenuUser = () => {
  const { t } = useTranslation('g')
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const showError = useErrorToast()
  const { logOut } = useAuthService()
  const { user } = useAppSelector(selectAuthUser)
  const { data: profile } = useProfileQuery()

  if (!user) return null

  const handleLogout = async () => {
    try {
      await logOut()
    } catch (error) {
      showError(error)
    } finally {
      queryClient.clear()
      dispatch(removeUserData())
      clearLocalStorageTokens()
      navigate(ROUTE_NAMES.index)
    }
  }

  return (
    <div className="shrink-0 px-5 py-4 flex flex-col gap-y-3 border-t-1 border-t-lighy-grey border-solid">
      <Link to={ROUTE_NAMES.profile} title={t('profile')} className="flex items-center gap-x-3 min-w-0 rounded-md hover:opacity-80">
        <Avatar name={`${user.firstName} ${user.lastName}`} src={profile?.image?.url} />
        <div className="min-w-0">
          <Paragraph text={`${user.firstName} ${user.lastName}`} size="sm" weight="medium" color="black" className="truncate" />
          <Paragraph text={user.email} color="grey" className="truncate" />
        </div>
      </Link>
      <div className="flex items-center justify-between gap-x-3">
        <LanguageSelect />
        <IconButton label={t('logout')} icon={ICONS.logout} onClick={handleLogout} danger />
      </div>
    </div>
  )
}

export default MenuUser
