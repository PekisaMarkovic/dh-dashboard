const base = 'orders'

const getOrders = () => base
const getOrder = (id: number) => `${base}/${id}`
const patchOrderStatus = (id: number) => `${base}/${id}/status`

const OrderApis = { getOrders, getOrder, patchOrderStatus }

export default OrderApis
