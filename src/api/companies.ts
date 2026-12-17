const base = 'companies'

const getCompany = (id: number) => `${base}/${id}`
const getCompanyUsers = (id: number) => `${base}/${id}/users`
const patchCompany = (id: number) => `${base}/${id}`

const companyLogo = (id: number) => `${base}/${id}/logo`

const CompanyApis = { getCompany, getCompanyUsers, patchCompany, companyLogo }

export default CompanyApis
