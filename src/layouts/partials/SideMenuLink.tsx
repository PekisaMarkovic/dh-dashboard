import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import NavigationLink from '@/src/components/core/navigation/NavigationLink'
import NavigationIcons from '@/src/icons/navigation'
import { IMenuLink } from '@/src/constatns/navigation'
import { checkIsLinkActiv } from '@/src/utils/route'

const SideMenuLink = ({ text, icon, link }: IMenuLink) => {
  const { t } = useTranslation('static')
  const { pathname } = useLocation()

  return (
    <NavigationLink
      isActiv={checkIsLinkActiv(pathname, link)}
      href={link}
      text={t(`navigation.leftSide.${text}`)}
      variant="side"
      leftIcon={<NavigationIcons type={icon} />}
    />
  )
}

export default SideMenuLink
