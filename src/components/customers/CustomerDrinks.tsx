import { useTranslation } from 'react-i18next'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ClampedText from '@/src/components/core/typography/ClampedText'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import DefaultTableRowContainer from '@/src/components/table/DefaultTableRowContainer'
import TableCell from '@/src/components/table/TableCell'
import { ICustomerDrink } from '@/src/interfaces/customer'
import { formatMoney } from '@/src/utils/money'

type Props = {
  drinks?: ICustomerDrink[]
  isPending: boolean
}

const CustomerDrinks = ({ drinks, isPending }: Props) => {
  const { t } = useTranslation(['customer'])

  if (isPending) return <TableSkeleton columns={[1, 1, 1]} rows={5} />
  if (!drinks?.length) return <Paragraph text={t('customer:detail.noDrinks')} size="sm" />

  const labels = [t('customer:detail.drink'), t('customer:detail.quantity'), t('customer:detail.amount')]

  return (
    <div>
      <div className="hidden md:block border-b-1 border-b-light-grey-alt border-solid pl-4 pr-10 pb-3 pt-2">
        <div className="grid grid-cols-3">
          {labels.map((label) => (
            <Heading key={label} text={label} variant="2" size="sm" color="grey" weight="medium" />
          ))}
        </div>
      </div>

      {drinks.map((drink) => (
        <DefaultTableRowContainer key={`${drink.drinkId}-${drink.name}`} cols={3}>
          <TableCell isTitle label={labels[0]} className="col-span-2 md:col-span-1">
            <ClampedText text={drink.name} />
          </TableCell>
          <TableCell label={labels[1]}>
            <Paragraph text={String(drink.quantity)} size="sm" color="black" />
          </TableCell>
          <TableCell label={labels[2]}>
            <Paragraph text={formatMoney(drink.amount)} size="sm" color="black" noWrap />
          </TableCell>
        </DefaultTableRowContainer>
      ))}
    </div>
  )
}

export default CustomerDrinks
