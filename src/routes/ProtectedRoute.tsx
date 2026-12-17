import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { selectAuthUser } from '@/src/state/user/authSlice'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { FeatureEnum, RoleEnums } from '@/src/enum'
import { useFeatures } from '@/src/hooks/use-features'
import { ROUTE_NAMES } from '@/src/constatns/routes'

type Props = {
  allowedRoles: RoleEnums[]
  feature?: FeatureEnum
  children: ReactNode
}

const ProtectedRoute = ({ children, allowedRoles, feature }: Props) => {
  const { user, isAuthenticated } = useAppSelector(selectAuthUser)

  const location = useLocation()
  const { hasFeature, isLoading } = useFeatures()

  if (!isAuthenticated || !user) return <Navigate to={ROUTE_NAMES.index} />

  const userRoles = user.roles.map((role) => role.name)

  const hasRequiredRole = allowedRoles.some((role) => userRoles.includes(role))

  // a refresh of the page: wait for the features before saying there is no such page
  if (feature && isLoading) return null

  if (!hasRequiredRole || (feature && !hasFeature(feature))) {
    return <Navigate to={ROUTE_NAMES.notFound} state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
