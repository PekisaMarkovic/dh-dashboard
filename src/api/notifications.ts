const base = 'notifications'

const NotificationApis = {
  getNotifications: () => base,
  markAllRead: () => `${base}/read-all`,
}

export default NotificationApis
