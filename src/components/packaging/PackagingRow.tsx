import Paragraph from '@/src/components/core/typography/Paragraph'
import DefaultTableRowContainer from '@/src/components/table/DefaultTableRowContainer'
import TableCell from '@/src/components/table/TableCell'
import { CustomDropdown } from '@/src/interfaces'

type Props = {
  cells: { label: string; text: string }[]
  dropdownOptions: CustomDropdown[]
}

// a row of the packaging page: the first cell is the title
const PackagingRow = ({ cells, dropdownOptions }: Props) => (
  <DefaultTableRowContainer cols={3} dropdownOptions={dropdownOptions}>
    {cells.map((cell, index) => (
      <TableCell key={cell.label} isTitle={!index} label={cell.label}>
        <Paragraph text={cell.text} size="sm" color="black" />
      </TableCell>
    ))}
  </DefaultTableRowContainer>
)

export default PackagingRow
