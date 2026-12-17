import { useEffect } from 'react'
import { useCompanyQuery } from '@/src/hooks/queries/use-company-queries'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectAuthUser } from '@/src/state/user/authSlice'
import { getTabBrand } from '@/src/utils/brand'

// the tab of the browser carries the company of the logged in user, "Dashboard" before the log in
export const useCompanyBrand = () => {
  const { user } = useAppSelector(selectAuthUser)
  const { data: company } = useCompanyQuery(user?.companyId)
  // cached data can outlive the log out
  const name = user ? company?.name : undefined
  const logo = user ? company?.logoImage?.url : undefined

  useEffect(() => {
    const { title, icon } = getTabBrand(name, logo)
    document.title = title
    document.querySelector<HTMLLinkElement>("link[rel='icon']")?.setAttribute('href', icon)
  }, [name, logo])
}
