const base = 'packaging'

const getPackaging = () => base
const getOptions = () => `${base}/options`
const createPackaging = () => base
const deletePackaging = (drinkId: number) => `${base}/${drinkId}`
const getBalances = () => `${base}/balances`
const getBalanceFilters = () => `${base}/balances/filters`
const getBuyers = () => `${base}/balances/buyers`
const createReturn = () => `${base}/returns`

const PackagingApis = { getPackaging, getOptions, createPackaging, deletePackaging, getBalances, getBalanceFilters, getBuyers, createReturn }

export default PackagingApis
