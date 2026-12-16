import { useTranslation } from 'react-i18next'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ClampedText from '@/src/components/core/typography/ClampedText'
import DefaultTableRowContainer from '@/src/components/table/DefaultTableRowContainer'
import TableCell from '@/src/components/table/TableCell'
import { IWebsiteContact } from '@/src/interfaces'
import { formatDate } from '@/src/utils/date'

// one message from the contact form of the site: the date, the name, the phone, the email and the message
const ContactRow = ({ contact }: { contact: IWebsiteContact }) => {
  const { t } = useTranslation(['website'])

  return (
    <DefaultTableRowContainer cols={6} isOptionsHidden>
      <TableCell label={t('website:contacts.date')}>
        <Paragraph text={formatDate(contact.createdAt)} size="sm" color="black" noWrap />
      </TableCell>
      <TableCell isTitle label={t('website:contacts.name')} className="order-first md:order-none">
        <ClampedText text={contact.name} />
      </TableCell>
      <TableCell label={t('website:contacts.phone')}>
        <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="font-poppins text-sm text-green hover:underline">
          {contact.phone}
        </a>
      </TableCell>
      <TableCell label={t('website:contacts.email')}>
        {contact.email ? (
          <a href={`mailto:${contact.email}`} className="font-poppins text-sm text-green hover:underline break-all">
            {contact.email}
          </a>
        ) : (
          <Paragraph text="-" size="sm" color="black" />
        )}
      </TableCell>
      <TableCell label={t('website:contacts.message')} className="col-span-2">
        <Paragraph text={contact.message || t('website:contacts.noMessage')} size="sm" color="black" className="whitespace-pre-wrap break-words" />
      </TableCell>
    </DefaultTableRowContainer>
  )
}

export default ContactRow
