import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import ClampedText from '@/src/components/core/typography/ClampedText'
import Paragraph from '@/src/components/core/typography/Paragraph'
import DefaultTableRowContainer from '@/src/components/table/DefaultTableRowContainer'
import TableCell from '@/src/components/table/TableCell'
import { CustomDropdown, IProforma } from '@/src/interfaces'
import { formatDate } from '@/src/utils/date'
import { formatMoney } from '@/src/utils/money'
import Badge, { BadgeTone } from '@/src/components/core/indicators/Badge'
import { ProformaStatus } from '@/src/interfaces/proforma'

const STATUS_TONES: Record<ProformaStatus, BadgeTone> = { active: 'orange', returned: 'red', paid: 'green' }

// the buyer takes all the free width, the other columns are narrow and on the right (the header uses the same)
export const PROFORMA_COLUMNS = 'md:grid-cols-[minmax(0,1fr)_8rem_10rem_13rem_6rem]'

type Props = {
  proforma: IProforma
  dropdownOptions: CustomDropdown[]
  onOpen: (proformaId: number) => void
}

const ProformaRow = ({ proforma, dropdownOptions, onOpen }: Props) => {
  const { t } = useTranslation(['proforma'])
  const handleClick = useCallback(() => onOpen(proforma.proformaId), [onOpen, proforma.proformaId])

  return (
    <DefaultTableRowContainer columnsClassName={PROFORMA_COLUMNS} onRowClick={handleClick} dropdownOptions={dropdownOptions}>
      <TableCell isTitle label={t('proforma:saved.customer')} className="col-span-2 md:col-span-1 md:pr-6">
        <ClampedText text={proforma.customerName || '-'} />
      </TableCell>
      <TableCell label={t('proforma:saved.date')}>
        <Paragraph text={formatDate(proforma.createdAt)} size="sm" color="black" />
      </TableCell>
      <TableCell label={t('proforma:saved.createdBy')}>
        <Paragraph text={proforma.createdByName || ''} size="sm" color="black" />
      </TableCell>
      <TableCell label={t('proforma:saved.paid')}>
        {/* a proforma marked as paid in one go has no parts */}
        <Paragraph
          text={`${formatMoney(proforma.status === 'paid' ? proforma.totalWithVat : proforma.paidAmount)} / ${formatMoney(proforma.totalWithVat)}`}
          size="sm"
          color="black"
        />
      </TableCell>
      <TableCell label={t('proforma:saved.status')} className="md:flex md:justify-end md:items-start">
        <Badge text={t(`proforma:status.${proforma.status}`)} tone={STATUS_TONES[proforma.status]} />
      </TableCell>
    </DefaultTableRowContainer>
  )
}

export default ProformaRow
