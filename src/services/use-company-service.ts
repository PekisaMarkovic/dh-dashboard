import { useMemo } from 'react'
import CompanyApis from '@/src/api/companies'
import { useApi } from '@/src/hooks/use-api'
import { ICompany, ICompanyUser, PageParams, Paginated } from '@/src/interfaces'

type UpdateCompanyBody = {
  name: string
  street: string
  city: string
  pib: string
  registrationNumber: string
  // empty when the company has no phone
  phone: string | null
  // the name printed on the proforma PDF, empty means the name of the employee
  invoiceName: string | null
  bankAccount: string
}

export const useCompanyService = () => {
  const api = useApi()

  return useMemo(() => {
    const getCompany = async (companyId: number) => {
      const { data } = await api.get<ICompany>(CompanyApis.getCompany(companyId))

      return data
    }

    const getCompanyUsers = async (companyId: number, { search, ...paging }: PageParams) => {
      const { data } = await api.get<Paginated<ICompanyUser>>(CompanyApis.getCompanyUsers(companyId), {
        params: { ...paging, search: search || undefined },
      })

      return data
    }

    const updateCompany = async (companyId: number, body: UpdateCompanyBody) => {
      const { data } = await api.patch<ICompany>(CompanyApis.patchCompany(companyId), body)

      return data
    }

    const uploadLogo = async (companyId: number, file: File) => {
      const body = new FormData()
      body.append('file', file)
      // the api sends json by default, which would turn the form data into json and lose the file
      const { data } = await api.put<ICompany>(CompanyApis.companyLogo(companyId), body, { headers: { 'Content-Type': 'multipart/form-data' } })

      return data
    }

    const deleteLogo = async (companyId: number) => {
      const { data } = await api.delete<ICompany>(CompanyApis.companyLogo(companyId))

      return data
    }

    return { getCompany, getCompanyUsers, updateCompany, uploadLogo, deleteLogo }
  }, [api])
}
