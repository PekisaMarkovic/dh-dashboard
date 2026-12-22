const base = 'products'

const getProducts = () => base
const createProduct = () => base
const nextCode = () => `${base}/next-code`
const patchProduct = (id: number) => `${base}/${id}`
const deleteProduct = (id: number) => `${base}/${id}`
const productImage = (id: number) => `${base}/${id}/image`

const sendStockDigest = () => 'stock-alerts/digest'

const ProductApis = { getProducts, nextCode, createProduct, patchProduct, deleteProduct, productImage, sendStockDigest }

export default ProductApis
