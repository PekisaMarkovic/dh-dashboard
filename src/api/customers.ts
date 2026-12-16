const base = 'customers'

const getCustomers = () => base
const getCustomerOptions = () => `${base}/options`
const createCustomer = () => base
const getCustomer = (id: number) => `${base}/${id}`
const getCustomerDrinks = (id: number) => `${base}/${id}/drinks`
const patchCustomer = (id: number) => `${base}/${id}`
const deleteCustomer = (id: number) => `${base}/${id}`

const CustomerApis = { getCustomers, getCustomerOptions, createCustomer, getCustomer, getCustomerDrinks, patchCustomer, deleteCustomer }

export default CustomerApis
