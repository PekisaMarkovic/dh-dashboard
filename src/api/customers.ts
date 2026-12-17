const base = 'customers'

const getCustomers = () => base
const getCustomerOptions = () => `${base}/options`
const createCustomer = () => base
const getCustomer = (id: number) => `${base}/${id}`
const getCustomerProducts = (id: number) => `${base}/${id}/products`
const patchCustomer = (id: number) => `${base}/${id}`
const deleteCustomer = (id: number) => `${base}/${id}`

const CustomerApis = { getCustomers, getCustomerOptions, createCustomer, getCustomer, getCustomerProducts, patchCustomer, deleteCustomer }

export default CustomerApis
