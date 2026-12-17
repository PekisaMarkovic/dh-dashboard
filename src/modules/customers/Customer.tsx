import { useState } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import SingleSelect from '@/src/components/core/select/SingleSelect'
import TabBar from '@/src/components/core/navigation/TabBar'
import Paragraph from '@/src/components/core/typography/Paragraph'
import CustomerProducts from '@/src/components/customers/CustomerProducts'
import CustomerPackaging from '@/src/components/customers/CustomerPackaging'
import { FeatureEnum } from '@/src/enum'
import { useFeatures } from '@/src/hooks/use-features'
import { useCustomerProductsQuery } from '@/src/hooks/queries/use-customer-queries'
import { ProformaStatus } from '@/src/interfaces/proforma'
import SavedProformas from '@/src/modules/proformas/SavedProformas'
import { formatCents } from '@/src/utils/money'

const STATUSES: ProformaStatus[] = ['active', 'paid', 'returned']

// The proformas of one customer and the products on them, the issued (unpaid) ones first: that is what is owed
const Customer = ({ customerId }: { customerId: number }) => {
  const { t } = useTranslation(['customer', 'proforma'])
  const { hasFeature } = useFeatures()
  const [tab, setTab] = useState<'proformas' | 'products' | 'packaging'>('proformas')
  const toOption = (s: ProformaStatus) => ({ id: s, name: t(`proforma:status.${s}`), value: s })
  const filterForm = useForm({ defaultValues: { status: toOption('active') } })
  const selected = useWatch({ control: filterForm.control, name: 'status' })
  // picking the selected option again clears the select, that is the issued ones again
  const status: ProformaStatus = selected?.value || 'active'
  const products = useCustomerProductsQuery(customerId, status)
  // the lines of the proformas add up to their totals, in cents so that the sum is exact
  const totalCents = products.data?.reduce((sum, product) => sum + Math.round(product.amount * 100), 0)

  return (
    <div className="pb-8 flex flex-col gap-y-4">
      <TabBar
        label={t('customer:detail.tabs')}
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'proformas', label: t('customer:detail.proformas') },
          { id: 'products', label: t('customer:detail.products') },
          ...(hasFeature(FeatureEnum.PACKAGING) ? [{ id: 'packaging' as const, label: t('customer:detail.packaging') }] : []),
        ]}
      />

      {/* what is owed in packaging does not depend on the status of the proformas */}
      {tab !== 'packaging' && (
        <FormProvider {...filterForm}>
          <div className="w-full sm:w-64">
            <SingleSelect
              name="status"
              label={t('customer:detail.filterStatus')}
              placeholder={t('proforma:status.active')}
              options={STATUSES.map(toOption)}
            />
          </div>
        </FormProvider>
      )}

      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-3 md:p-6">
        {tab === 'proformas' && <SavedProformas customerId={customerId} status={status} />}
        {tab === 'products' && <CustomerProducts products={products.data} isPending={products.isPending} />}
        {tab === 'packaging' && <CustomerPackaging customerId={customerId} />}
      </div>

      {tab !== 'packaging' && totalCents !== undefined && (
        <div className="flex justify-end">
          <Paragraph text={`${t(`customer:detail.total.${status}`)}: ${formatCents(totalCents)}`} size="sm" color="black" />
        </div>
      )}
    </div>
  )
}

export default Customer
