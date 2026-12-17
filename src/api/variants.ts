const base = 'variants'

const getVariants = () => base
const createVariant = () => base
const updateVariant = (variantId: number) => `${base}/${variantId}`
const getProductOptions = () => `${base}/product-options`
const getProductTypes = () => `${base}/product-types`

const VariantApis = { getVariants, createVariant, updateVariant, getProductOptions, getProductTypes }

export default VariantApis
