import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import NavigationGroup from '@/src/components/core/navigation/NavigationGroup'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import Avatar from '@/src/components/core/avatar/Avatar'
import IconButton from '@/src/components/core/buttons/IconButton'
import { ICONS } from '@/src/components/core/icons/paths'
import { groupMenuLinks, LEFT_SIDE_MENU_LINKS } from '@/src/constatns/navigation'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { checkIsLinkActiv } from '@/src/utils/route'
import { clearLocalStorageTokens } from '@/src/utils/token'
import NavigationIcons from '@/src/icons/navigation'
import Logo from '@/src/icons/Logo'
import { useCompanyQuery } from '@/src/hooks/queries/use-company-queries'
import SideMenuLink from '@/src/layouts/partials/SideMenuLink'
import LanguageSelect from '@/src/layouts/partials/LanguageSelect'
import { useRoles } from '@/src/hooks/use-roles'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { useFeatures } from '@/src/hooks/use-features'
import { useProfileQuery } from '@/src/hooks/queries/use-user-queries'
import { useAuthService } from '@/src/services/use-auth-service'
import { queryClient } from '@/src/state/query-client'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { removeUserData, selectAuthUser } from '@/src/state/user/authSlice'

const LeftMenu = () => {
  const { t } = useTranslation(['static', 'g'])
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const showError = useErrorToast()
  const { logOut } = useAuthService()
  const { isAdmin } = useRoles()
  const { hasFeature } = useFeatures()
  const { user } = useAppSelector(selectAuthUser)
  const { data: profile } = useProfileQuery()
  const { data: company } = useCompanyQuery(user?.companyId)
  const fullName = user ? `${user.firstName} ${user.lastName}` : ''

  const visibleLinks = LEFT_SIDE_MENU_LINKS.filter((link) => {
    if (link.adminOnly && !isAdmin) return false
    if (link.feature && !hasFeature(link.feature)) return false

    return true
  })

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
    <div className="flex flex-col border-r-1 border-r-lighy-grey border-solid h-full w-full">
      <div className="py-8 px-5 flex flex-col gap-y-8 flex-1 overflow-y-auto">
        <div className="px-0.5 flex items-baseline">
          <Logo name={company?.name ?? ''} src={company?.logoImage?.url} />
        </div>
        <div className="px-0.5 flex flex-col gap-y-6">
          <Heading text={t('static:navigation.leftSide.title')} variant="2" size="base" color="grey" />
          <div className="flex flex-col gap-y-4">
            {groupMenuLinks(visibleLinks).map((item) =>
              Array.isArray(item) ? (
                <NavigationGroup
                  key="catalog"
                  text={t('static:navigation.leftSide.catalog')}
                  leftIcon={<NavigationIcons type="Catalog" />}
                  // open while one of its pages is shown
                  defaultOpen={item.some(({ link }) => checkIsLinkActiv(pathname, link))}
                >
                  {item.map((link) => (
                    <SideMenuLink key={link.link} {...link} />
                  ))}
                </NavigationGroup>
              ) : (
                <SideMenuLink key={item.link} {...item} />
              ),
            )}
          </div>
        </div>
      </div>

      {user && (
        <div className="shrink-0 px-5 py-4 flex flex-col gap-y-3 border-t-1 border-t-lighy-grey border-solid">
          <Link to={ROUTE_NAMES.profile} title={t('g:profile')} className="flex items-center gap-x-3 min-w-0 rounded-md hover:opacity-80">
            <Avatar name={fullName} src={profile?.image?.url} />
            <div className="min-w-0">
              <Paragraph text={fullName} size="sm" weight="medium" color="black" className="truncate" />
              <Paragraph text={user.email} color="grey" className="truncate" />
            </div>
          </Link>
          <div className="flex items-center justify-between gap-x-3">
            <LanguageSelect />
            <IconButton label={t('g:logout')} icon={ICONS.logout} onClick={handleLogout} danger />
          </div>
        </div>
      )}
    </div>
  )
}

export default LeftMenu
