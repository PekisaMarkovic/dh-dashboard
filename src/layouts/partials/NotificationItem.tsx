import dayjs from 'dayjs'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { INotification } from '@/src/interfaces'
import { DATE_FORMAT } from '@/src/utils/date'
import { formatMoney } from '@/src/utils/money'

type Props = {
  notification: INotification
  onOpen: (notification: INotification) => void
}

// one notification in the list of the bell, an unread one has a green dot
const NotificationItem = ({ notification, onOpen }: Props) => {
  const { t } = useTranslation(['g'])
  const handleClick = useCallback(() => onOpen(notification), [onOpen, notification])
  const { type, entityId, data, readAt, createdAt } = notification
  const names = Array.isArray(data.names) ? data.names.join(', ') : ''
  const items = Array.isArray(data.items) ? data.items.join(', ') : ''
  const text = t(`g:notifications.${type}`, {
    ...data,
    id: entityId,
    names,
    items,
    total: data.total !== undefined ? formatMoney(data.total as number) : '',
  })

  return (
    <li>
      <button type="button" onClick={handleClick} className="flex w-full items-start gap-x-3 px-4 py-3 text-left hover:bg-light-grey-transparent">
        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${readAt ? 'bg-transparent' : 'bg-green'}`} />
        <span className="flex min-w-0 flex-col gap-y-1">
          <Paragraph text={text} size="sm" color="black" weight={readAt ? 'normal' : 'medium'} />
          <Paragraph text={dayjs(createdAt).format(`${DATE_FORMAT} HH:mm`)} color="grey" />
        </span>
      </button>
    </li>
  )
}

export default NotificationItem
