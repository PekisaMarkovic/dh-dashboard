import { useTranslation } from 'react-i18next'
import IconButton from '@/src/components/core/buttons/IconButton'
import { ICONS } from '@/src/components/core/icons/paths'
import customToast from '@/src/components/core/toast/CustomToast'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { useRoles } from '@/src/hooks/use-roles'
import { IProformaPayments } from '@/src/interfaces'
import { useProformaService } from '@/src/services/use-proforma-service'
import { formatDate } from '@/src/utils/date'
import { formatMoney } from '@/src/utils/money'

type Props = { proformaId: number; paid: IProformaPayments }

/** What the buyer brought so far: "paid / total" and a row per payment, an admin can delete a payment (made by mistake) */
const ProformaPaymentsList = ({ proformaId, paid }: Props) => {
  const { t } = useTranslation(['proforma', 'g'])
  const showError = useErrorToast()
  const { isAdmin } = useRoles()
  const { deleteProformaPayment } = useProformaService()
  const { afterProformaChange } = useRefreshData()

  const handleDelete = (paymentId: number) => async () => {
    try {
      await deleteProformaPayment(proformaId, paymentId)
      customToast.success(t('proforma:payments.deleted'))
    } catch (error) {
      showError(error)
    }
    await afterProformaChange()
  }

  return (
    <div>
      <Heading
        text={t('proforma:payments.list', { paid: formatMoney(paid.paidAmount), total: formatMoney(paid.total) })}
        variant="2"
        size="sm"
        color="grey"
        weight="medium"
        className="mb-2"
      />
      {!paid.payments.length && <Paragraph text={t('proforma:payments.empty')} size="sm" color="grey" />}
      {paid.payments.map((payment) => (
        <div key={payment.proformaPaymentId} className="flex items-center gap-x-4 border-t-1 border-t-light-grey-alt border-solid py-2">
          <div className="flex-1">
            <Paragraph text={formatDate(payment.paidOn)} size="sm" color="black" />
          </div>
          <Paragraph text={formatMoney(payment.amount)} size="sm" color="black" />
          {isAdmin && <IconButton label={t('g:button.delete')} icon={ICONS.trash} danger onClick={handleDelete(payment.proformaPaymentId)} />}
        </div>
      ))}
    </div>
  )
}

export default ProformaPaymentsList
