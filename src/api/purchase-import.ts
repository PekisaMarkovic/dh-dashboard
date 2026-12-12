const base = 'purchase-import'

const parse = () => `${base}/parse`
const apply = () => `${base}/apply`
const history = () => base
const detail = (id: number) => `${base}/${id}`
const retry = (id: number) => `${base}/${id}/retry`
const remove = (id: number) => `${base}/${id}`

const PurchaseImportApis = { parse, apply, history, detail, retry, remove }

export default PurchaseImportApis
