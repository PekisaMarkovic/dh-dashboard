const base = 'features'

const getFeatures = () => base
const getCatalog = () => `${base}/catalog`
const postRequest = (code: string) => `${base}/${code}/request`

const FeatureApis = { getFeatures, getCatalog, postRequest }

export default FeatureApis
