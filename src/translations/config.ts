import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enGeneral from './en/general.json'
import enLogIn from './en/log-in.json'
import enErrors from './en/errors.json'
import enStatic from './en/static.json'
import enWarehouses from './en/warehouses.json'
import enCompany from './en/company.json'
import enProducts from './en/products.json'
import enCustomers from './en/customers.json'
import enPurchase from './en/purchase.json'
import enProforma from './en/proforma.json'
import enOrders from './en/orders.json'
import profile from './en/user/profile.json'

import srGeneral from './sr/general.json'
import srLogIn from './sr/log-in.json'
import srErrors from './sr/errors.json'
import srStatic from './sr/static.json'
import srWarehouses from './sr/warehouses.json'
import srProducts from './sr/products.json'
import srCustomers from './sr/customers.json'
import srCompany from './sr/company.json'
import srPurchase from './sr/purchase.json'
import srProforma from './sr/proforma.json'
import srOrders from './sr/orders.json'
import srProfile from './sr/user/profile.json'
import enWebsite from './en/website.json'
import enHome from './en/home.json'
import srHome from './sr/home.json'
import srWebsite from './sr/website.json'
import { getStoredLanguage } from '@/src/utils/language'
import { setDateLanguage } from '@/src/utils/date'

export const resources = {
  en: {
    g: enGeneral,
    'log-in': enLogIn,
    static: enStatic,
    er: enErrors,
    user: profile,
    warehouse: enWarehouses,
    product: enProducts,
    customer: enCustomers,
    company: enCompany,
    proforma: enProforma,
    order: enOrders,
    purchase: enPurchase,
    website: enWebsite,
    home: enHome,
  },
  sr: {
    g: srGeneral,
    'log-in': srLogIn,
    static: srStatic,
    er: srErrors,
    user: srProfile,
    warehouse: srWarehouses,
    product: srProducts,
    customer: srCustomers,
    company: srCompany,
    proforma: srProforma,
    order: srOrders,
    purchase: srPurchase,
    website: srWebsite,
    home: srHome,
  },
} as const

setDateLanguage(getStoredLanguage())

i18n.use(initReactI18next).init({
  lng: getStoredLanguage(),
  fallbackLng: 'en',
  defaultNS: 'g',
  resources,
  interpolation: { escapeValue: false },
})
