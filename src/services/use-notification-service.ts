import { useMemo } from 'react'
import NotificationApis from '@/src/api/notifications'
import { useApi } from '@/src/hooks/use-api'
import { INotificationList } from '@/src/interfaces'

export const useNotificationService = () => {
  const api = useApi()

  return useMemo(() => {
    const getNotifications = async () => {
      const { data } = await api.get<INotificationList>(NotificationApis.getNotifications())

      return data
    }

    const markAllRead = async () => {
      await api.patch(NotificationApis.markAllRead())
    }

    const markRead = async (notificationId: number) => {
      await api.patch(NotificationApis.markRead(notificationId))
    }

    return { getNotifications, markAllRead, markRead }
  }, [api])
}
