import { useTranslation } from 'react-i18next'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ClampedText from '@/src/components/core/typography/ClampedText'
import DefaultTableRowContainer from '@/src/components/table/DefaultTableRowContainer'
import TableCell from '@/src/components/table/TableCell'
import { CustomDropdown, ICustomer } from '@/src/interfaces'
import { formatDate } from '@/src/utils/date'
import { formatMoney } from '@/src/utils/money'

type Props = {
  customer: ICustomer
  dropdownOptions: CustomDropdown[]
  onClick: () => void
}

const CustomerRow = ({ customer, dropdownOptions, onClick }: Props) => {
  const { t } = useTranslation(['customer'])

  return (
    <DefaultTableRowContainer cols={5} dropdownOptions={dropdownOptions} onRowClick={onClick}>
      <TableCell isTitle label={t('customer:table.name')} className="col-span-2">
        <ClampedText text={customer.name} />
      </TableCell>
      <TableCell label={t('customer:table.createdAt')}>
        <Paragraph text={formatDate(customer.createdAt)} size="sm" color="black" noWrap />
      </TableCell>
      <TableCell label={t('customer:table.inProformas')}>
        <Paragraph text={formatMoney(customer.inProformas ?? 0)} size="sm" color="black" noWrap />
      </TableCell>
      <TableCell label={t('customer:table.paid')}>
        <Paragraph text={formatMoney(customer.paid ?? 0)} size="sm" color="black" noWrap />
      </TableCell>
    </DefaultTableRowContainer>
  )
}

export default CustomerRow
