import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import Heading from '@/src/components/core/typography/Heading'
import { TOP_MENU_LINKS_FOR_TRANSLATIONS } from '@/src/constatns/navigation'
import GeneralIcons from '@/src/icons/general'
import NotificationBell from '@/src/layouts/partials/NotificationBell'

// a page can put its own content here, e.g. the steps of a proforma (with a portal)
export const TOP_MENU_SLOT_ID = 'top-menu-slot'

type Props = {
  // instead of the name of the page, e.g. the name of a customer
  title?: string
  backButton?: {
    onClick: () => void
  }
  // opens the menu on a tablet or a phone (the button is shown there)
  onMenuClick?: () => void
}

const TopMenu = ({ title, backButton, onMenuClick }: Props) => {
  const { t } = useTranslation(['static'])
  const { pathname } = useLocation()
  const splited = pathname.split('/')
  const page = TOP_MENU_LINKS_FOR_TRANSLATIONS.find((link) => link.replace('/', '') === splited[1])

  return (
    <div className="pl-4 pr-4 md:pl-8 md:pr-14 gap-x-3 flex items-center min-h-[73px] py-3 border-b-1 border-b-lighy-grey border-solid absolute top-0 left-0 right-0 bg-white">
      <div className="flex items-center gap-x-3 min-w-0">
        <button
          type="button"
          aria-label={t('static:navigation.leftSide.title')}
          onClick={onMenuClick}
          className="lg:hidden shrink-0 flex items-center justify-center h-10 w-10 rounded-full border-1 border-solid border-light-grey-alt hover:bg-light-grey-transparent"
        >
          <GeneralIcons type="Menu" />
        </button>

        {page && (
          <Heading
            leftIcon={
              backButton && (
                <p onClick={backButton.onClick} className="shrink-0 rounded-full border-1 border-lighy-grey border-solid p-3 cursor-pointer">
                  <GeneralIcons type="ArrowBack" />
                </p>
              )
            }
            variant="1"
            isTruncated
            className="min-w-0"
            text={title ?? t(`static:navigation.leftSidePage.${page.replace('/', '')}`)}
          />
        )}
      </div>
      <div id={TOP_MENU_SLOT_ID} className="flex-1 min-w-0 md:px-6" />
      <div className="ml-auto shrink-0">
        <NotificationBell />
      </div>
    </div>
  )
}

export default TopMenu
