const base = 'statistics'

const getProformaStats = () => `${base}/proformas`
const getSalesTrend = () => `${base}/sales-trend`
const getTopDrinks = () => `${base}/top-drinks`
const getLowStock = () => `${base}/low-stock`

const StatisticsApis = { getProformaStats, getSalesTrend, getTopDrinks, getLowStock }

export default StatisticsApis
