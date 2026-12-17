import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import LineIcon from '@/src/components/core/icons/LineIcon'
import { ICONS } from '@/src/components/core/icons/paths'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { useClickAway } from '@/src/hooks/use-click-outside'
import { useNotificationsQuery } from '@/src/hooks/queries/use-notification-queries'
import { INotification, INotificationList, NotificationType } from '@/src/interfaces'
import { useNotificationService } from '@/src/services/use-notification-service'
import { queryClient } from '@/src/state/query-client'
import NotificationItem from '@/src/layouts/partials/NotificationItem'

// the page a notification opens
const PAGE: Record<NotificationType, string> = {
  order_new: ROUTE_NAMES.orders,
  order_cancelled: ROUTE_NAMES.orders,
  stock_low: ROUTE_NAMES.products,
  stock_warning: ROUTE_NAMES.products,
  stock_critical: ROUTE_NAMES.products,
  proforma_unpaid: ROUTE_NAMES.proformas,
  purchase_parsed: ROUTE_NAMES.purchaseImport,
  purchase_failed: ROUTE_NAMES.purchaseImport,
  purchase_applied: ROUTE_NAMES.products,
}

/** The bell in the top bar: the number of unread notifications and the newest ones (loaded again every 30 s) */
const NotificationBell = () => {
  const { t } = useTranslation(['g'])
  const navigate = useNavigate()
  const { markAllRead } = useNotificationService()
  const { data } = useNotificationsQuery()
  const [open, setOpen] = useState(false)

  const handleClose = useCallback(() => setOpen(false), [])
  const clickAwayRef = useClickAway<HTMLDivElement>({ clickAwayCallback: handleClose })

  const unreadCount = data?.unreadCount ?? 0
  const items = data?.items ?? []
  const handleOpen = useCallback(
    (notification: INotification) => {
      setOpen(false)
      navigate(PAGE[notification.type])
    },
    [navigate],
  )

  // opening the list reads everything; only the badge is cleared here, so the new ones keep their dot until the next load
  const handleToggle = useCallback(async () => {
    setOpen(!open)
    if (open || !unreadCount) return

    try {
      await markAllRead()
      queryClient.setQueryData<INotificationList>(QUERY_KEYS.notifications, (list) => list && { ...list, unreadCount: 0 })
    } catch {
      // the badge stays, the next opening tries again
    }
  }, [open, unreadCount, markAllRead])

  return (
    <div className="relative" ref={clickAwayRef}>
      <button
        type="button"
        aria-label={`${t('g:notifications.open')}${unreadCount ? ` (${unreadCount})` : ''}`}
        aria-expanded={open}
        onClick={handleToggle}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border-1 border-solid border-light-grey-alt text-grey-secondary hover:bg-light-grey-transparent"
      >
        <LineIcon d={ICONS.bell} className="h-5 w-5" />
        {!!unreadCount && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red px-1 text-[11px] font-medium text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xs-plus border-1 border-solid border-light-grey-alt bg-white shadow-drop-down">
          <div className="border-b-1 border-solid border-b-lighy-grey px-4 py-3">
            <Heading variant="3" text={t('g:notifications.title')} size="base" color="black" />
          </div>
          {items.length ? (
            <ul className="max-h-[60vh] overflow-y-auto divide-y divide-lighy-grey">
              {items.map((notification) => (
                <NotificationItem key={notification.notificationId} notification={notification} onOpen={handleOpen} />
              ))}
            </ul>
          ) : (
            <Paragraph text={t('g:notifications.empty')} size="sm" color="grey" className="px-4 py-6 text-center" />
          )}
        </div>
      )}
    </div>
  )
}

export default NotificationBell
