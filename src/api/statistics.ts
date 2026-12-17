const base = 'statistics'

const getProformaStats = () => `${base}/proformas`
const getSalesTrend = () => `${base}/sales-trend`
const getTopProducts = () => `${base}/top-products`
const getLowStock = () => `${base}/low-stock`

const StatisticsApis = { getProformaStats, getSalesTrend, getTopProducts, getLowStock }

export default StatisticsApis
