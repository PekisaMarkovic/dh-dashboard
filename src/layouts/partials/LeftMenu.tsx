import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import NavigationGroup from '@/src/components/core/navigation/NavigationGroup'
import Heading from '@/src/components/core/typography/Heading'
import { groupMenuLinks, LEFT_SIDE_MENU_LINKS } from '@/src/constatns/navigation'
import { checkIsLinkActiv } from '@/src/utils/route'
import NavigationIcons from '@/src/icons/navigation'
import Logo from '@/src/icons/Logo'
import { useCompanyQuery } from '@/src/hooks/queries/use-company-queries'
import MenuUser from '@/src/layouts/partials/MenuUser'
import SideMenuLink from '@/src/layouts/partials/SideMenuLink'
import { useRoles } from '@/src/hooks/use-roles'
import { useFeatures } from '@/src/hooks/use-features'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectAuthUser } from '@/src/state/user/authSlice'

const LeftMenu = () => {
  const { t } = useTranslation('static')
  const { pathname } = useLocation()
  const { isAdmin } = useRoles()
  const { hasFeature } = useFeatures()
  const { user } = useAppSelector(selectAuthUser)
  const { data: company } = useCompanyQuery(user?.companyId)

  const visibleLinks = LEFT_SIDE_MENU_LINKS.filter((link) => {
    if (link.adminOnly && !isAdmin) return false
    if (link.feature && !hasFeature(link.feature)) return false

    return true
  })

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

      <MenuUser />
    </div>
  )
}

export default LeftMenu
