const base = 'proformas'

const getProformas = () => base
const getProforma = (id: number) => `${base}/${id}`
const createProforma = () => base
const patchProforma = (id: number) => `${base}/${id}`
const returnProforma = (id: number) => `${base}/${id}/return`
const payProforma = (id: number) => `${base}/${id}/pay`
const proformaPayments = (id: number) => `${base}/${id}/payments`
const proformaPayment = (id: number, paymentId: number) => `${base}/${id}/payments/${paymentId}`
const getProformaPdf = (id: number) => `${base}/${id}/pdf`

const ProformaApis = {
  getProformas,
  getProforma,
  createProforma,
  patchProforma,
  getProformaPdf,
  returnProforma,
  payProforma,
  proformaPayments,
  proformaPayment,
}

export default ProformaApis
