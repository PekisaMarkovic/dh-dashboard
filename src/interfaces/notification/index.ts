export type NotificationType =
  | 'order_new'
  | 'order_cancelled'
  | 'stock_low'
  | 'stock_warning'
  | 'stock_critical'
  | 'proforma_unpaid'
  | 'purchase_parsed'
  | 'purchase_failed'
  | 'purchase_applied'

export interface INotification {
  notificationId: number
  type: NotificationType
  // the order or proforma it is about
  entityId: number | null
  // what is shown in the text (name, total...), it depends on the type
  data: Record<string, unknown>
  readAt: string | null
  createdAt: string
}

export interface INotificationList {
  items: INotification[]
  unreadCount: number
}
