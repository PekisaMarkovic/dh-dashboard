const base = 'notifications'

const NotificationApis = {
  getNotifications: () => base,
  markAllRead: () => `${base}/read-all`,
  markRead: (notificationId: number) => `${base}/${notificationId}/read`,
}

export default NotificationApis
