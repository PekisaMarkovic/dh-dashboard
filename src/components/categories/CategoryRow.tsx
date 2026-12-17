import { useTranslation } from 'react-i18next'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ClampedText from '@/src/components/core/typography/ClampedText'
import DefaultTableRowContainer from '@/src/components/table/DefaultTableRowContainer'
import TableCell from '@/src/components/table/TableCell'
import { CustomDropdown, ICategory } from '@/src/interfaces'

type Props = {
  category: ICategory
  dropdownOptions: CustomDropdown[]
}

const CategoryRow = ({ category, dropdownOptions }: Props) => {
  const { t } = useTranslation(['product'])

  return (
    <DefaultTableRowContainer cols={3} dropdownOptions={dropdownOptions}>
      <TableCell isTitle label={t('product:categories.table.name')} className="col-span-2">
        <ClampedText text={category.name} />
      </TableCell>
      <TableCell label={t('product:categories.table.products')}>
        <Paragraph text={String(category.productsCount ?? 0)} size="sm" color="black" noWrap />
      </TableCell>
    </DefaultTableRowContainer>
  )
}

export default CategoryRow
