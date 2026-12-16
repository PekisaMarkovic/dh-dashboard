// The keys of the cached data. A key works as a prefix:
// invalidating QUERY_KEYS.drinks reloads every list of drinks, of every warehouse.
export const QUERY_KEYS = {
  profile: ['profile'] as const,
  notifications: ['notifications'] as const,
  company: ['company'] as const,
  companyUsers: ['company-users'] as const,
  invitations: ['invitations'] as const,
  warehouses: ['warehouses'] as const,
  drinks: ['drinks'] as const,
  categories: ['categories'] as const,
  packaging: ['packaging'] as const,
  packagingOptions: ['packaging', 'options'] as const,
  packagingBalances: ['packaging', 'balances'] as const,
  customers: ['customers'] as const,
  proformas: ['proformas'] as const,
  proforma: ['proforma'] as const,
  orders: ['orders'] as const,
  order: ['order'] as const,
  ordersEnabled: ['orders-enabled'] as const,
  purchaseImports: ['purchase-imports'] as const,
  website: ['website'] as const,
  websiteContacts: ['website-contacts'] as const,
}
