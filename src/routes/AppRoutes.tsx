import type { ReactNode } from 'react'
import { Route, Routes as Switch } from 'react-router-dom'
import { ROUTE_NAMES } from '@/src/constatns/routes'
import { FeatureEnum, RoleEnums } from '@/src/enum'
import WarehousesPage from '@/src/pages/warehouses/WarehousesPage'
import VariantsPage from '@/src/pages/variants/VariantsPage'
import PackagingPage from '@/src/pages/packaging/PackagingPage'
import PurchaseImportPage from '@/src/pages/purchase-import/PurchaseImportPage'
import ProductsPage from '@/src/pages/products/ProductsPage'
import CategoriesPage from '@/src/pages/categories/CategoriesPage'
import EditProformaPage from '@/src/pages/proformas/EditProformaPage'
import CreateProformaPage from '@/src/pages/proformas/CreateProformaPage'
import CustomersPage from '@/src/pages/customers/CustomersPage'
import CustomerPage from '@/src/pages/customers/CustomerPage'
import ProformasPage from '@/src/pages/proformas/ProformasPage'
import OrdersPage from '@/src/pages/orders/OrdersPage'
import CompanyPage from '@/src/pages/company/CompanyPage'
import WebsitePage from '@/src/pages/website/WebsitePage'
import HomePage from '@/src/pages/home/HomePage'
import LogInPage from '@/src/pages/log-in/LogInPage'
import NotFoundPage from '@/src/pages/not-found/NotFoundPage'
import ProtectedRoute from './ProtectedRoute'
import FirstTimeRegisterPage from '@/src/pages/log-in/FirstTimeRegisterPage'
import UserProfilePage from '@/src/pages/profile/UserProfilePage'

const ALL_ROLES = [RoleEnums.USER, RoleEnums.ADMIN, RoleEnums.SUPER_ADMIN]
const ADMIN_ROLES = [RoleEnums.ADMIN, RoleEnums.SUPER_ADMIN]

type Route = {
  path: string
  element: ReactNode
  children?: Route[]
}

const AppRoutes = () => {
  const appRoutes: Route[] = [
    {
      path: ROUTE_NAMES.index,
      element: <LogInPage />,
    },

    {
      path: ROUTE_NAMES.firtTimeRegister,
      element: <FirstTimeRegisterPage />,
    },

    {
      path: ROUTE_NAMES.home,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES}>
          <HomePage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.profile,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES}>
          <UserProfilePage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.warehouses,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.WAREHOUSES}>
          <WarehousesPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.products,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.PRODUCTS}>
          <ProductsPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.categories,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.CATEGORIES}>
          <CategoriesPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.variants,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.PRODUCTS}>
          <VariantsPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.packaging,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.PACKAGING}>
          <PackagingPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.purchaseImport,
      element: (
        <ProtectedRoute allowedRoles={ADMIN_ROLES} feature={FeatureEnum.PURCHASE_IMPORT}>
          <PurchaseImportPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.orders,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.ORDERS}>
          <OrdersPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.customers,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.PROFORMAS}>
          <CustomersPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.customer,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.PROFORMAS}>
          <CustomerPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.createProforma,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.PROFORMAS}>
          <CreateProformaPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.editProforma,
      element: (
        <ProtectedRoute allowedRoles={ADMIN_ROLES} feature={FeatureEnum.PROFORMAS}>
          <EditProformaPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.proformas,
      element: (
        <ProtectedRoute allowedRoles={ALL_ROLES} feature={FeatureEnum.PROFORMAS}>
          <ProformasPage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.website,
      element: (
        <ProtectedRoute allowedRoles={ADMIN_ROLES} feature={FeatureEnum.WEBSITE}>
          <WebsitePage />
        </ProtectedRoute>
      ),
    },

    {
      path: ROUTE_NAMES.company,
      element: (
        <ProtectedRoute allowedRoles={ADMIN_ROLES}>
          <CompanyPage />
        </ProtectedRoute>
      ),
    },

    {
      path: '*',
      element: <NotFoundPage />,
    },
  ]

  return (
    <Switch>
      {appRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element}>
          {route.children?.map((childRoute) => <Route key={childRoute.path} path={childRoute.path} element={childRoute.element} />)}
        </Route>
      ))}
    </Switch>
  )
}

export default AppRoutes
