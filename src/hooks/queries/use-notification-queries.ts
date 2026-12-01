import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { useNotificationService } from '@/src/services/use-notification-service'

// shortcut: polling every 30 s, move to SSE or a websocket when it has to be instant
const POLL_MS = 30 * 1000

export const useNotificationsQuery = () => {
  const { getNotifications } = useNotificationService()

  return useQuery({
    queryKey: QUERY_KEYS.notifications,
    queryFn: getNotifications,
    refetchInterval: POLL_MS,
    staleTime: POLL_MS,
  })
}
