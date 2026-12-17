const base = 'packaging'

const getPackaging = () => base
const deletePackaging = (productId: number) => `${base}/${productId}`
const getBalances = () => `${base}/balances`
const getBalanceFilters = () => `${base}/balances/filters`
const createReturn = () => `${base}/returns`

const PackagingApis = { getPackaging, deletePackaging, getBalances, getBalanceFilters, createReturn }

export default PackagingApis
