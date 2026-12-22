import { useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/src/constatns/query-keys'

/**
 * Call the right one after something was changed, so the lists that show it load again.
 * It says in one place what depends on what:
 * - a product changed: the lists of products and the categories (their numbers of products)
 * - a category changed: the categories and the products (they show their categories)
 * - a warehouse changed: the warehouses and the products
 * - a proforma was made or returned: the proformas, the products (the stock changed) the packaging owed and the sums of the customers
 * - the status of an order changed: the orders
 * - a customer, the company or an invitation changed: only their own data
 */
export const useRefreshData = () => {
  const queryClient = useQueryClient()

  return useMemo(() => {
    const reload = (...keys: (readonly unknown[])[]) => {
      return Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
    }

    return {
      afterProductChange: () => reload(QUERY_KEYS.products, QUERY_KEYS.categories, QUERY_KEYS.packaging),
      afterCategoryChange: () => reload(QUERY_KEYS.categories, QUERY_KEYS.products),
      afterWarehouseChange: () => reload(QUERY_KEYS.warehouses, QUERY_KEYS.products),
      afterProformaChange: () =>
        reload(
          QUERY_KEYS.proformas,
          QUERY_KEYS.proforma,
          QUERY_KEYS.proformaPayments,
          QUERY_KEYS.products,
          QUERY_KEYS.packaging,
          QUERY_KEYS.customers,
        ),
      // a product got or lost its packaging, or packaging was brought back
      afterPackagingChange: () => reload(QUERY_KEYS.packaging),
      // a document was read (a new line of the history) or added to the stock (the products changed too)
      afterPurchaseImport: () => reload(QUERY_KEYS.purchaseImports, QUERY_KEYS.products),
      afterOrderChange: () => reload(QUERY_KEYS.orders, QUERY_KEYS.order),
      afterCustomerChange: () => reload(QUERY_KEYS.customers, QUERY_KEYS.packaging),
      afterCompanyChange: () => reload(QUERY_KEYS.company),
      // the content of the website changed (texts, pictures) or a message came
      afterWebsiteChange: () => reload(QUERY_KEYS.website, QUERY_KEYS.websiteContacts),
      afterInvitationChange: () => reload(QUERY_KEYS.invitations, QUERY_KEYS.companyUsers),
    }
  }, [queryClient])
}
