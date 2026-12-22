import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import PackagingRow from '@/src/components/packaging/PackagingRow'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { ModalEnums } from '@/src/enum'
import { useProductOptionsQuery, useVariantsQuery } from '@/src/hooks/queries/use-variant-queries'
import { useRoles } from '@/src/hooks/use-roles'
import { CustomDropdown, IVariant } from '@/src/interfaces'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'

// the variants of the company (not the packages, they have their own page) and how many products have each
const Variants = () => {
  const { t } = useTranslation(['product', 'g'])
  const dispatch = useAppDispatch()
  const { isAdmin } = useRoles()
  const { data } = useVariantsQuery()
  const products = useProductOptionsQuery().data ?? []
  const typeId = data?.types.find((type) => type.code === 'variant')?.variantTypeId
  const variants = data?.variants.filter((variant) => variant.variantTypeId === typeId) ?? []

  const handleOpen = (variant?: IVariant) => () => dispatch(openModal({ modal: ModalEnums.VARIANT, data: { variant, typeCode: 'variant' } }))

  const options = (variant: IVariant): CustomDropdown[] =>
    isAdmin ? [{ content: { type: 'button', icon: 'edit', text: t('g:button.edit'), onClick: handleOpen(variant) } }] : []

  const labels = [t('product:variant.column'), t('product:variant.count')]

  return (
    <div className="pb-8 flex flex-col gap-y-4">
      {isAdmin && (
        <div className="flex justify-end">
          <MainButton text={t('product:variant.variant.addTitle')} variant="contained" size="medium" onClick={handleOpen()} />
        </div>
      )}

      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-3 md:p-6">
        {!data ? (
          <TableSkeleton columns={[2, 1]} rows={5} />
        ) : variants.length ? (
          <div>
            <div className="hidden md:block border-b-1 border-b-light-grey-alt border-solid pl-4 pr-10 pb-3 pt-2">
              <div className="grid grid-cols-3">
                {labels.map((label) => (
                  <Heading key={label} text={label} variant="2" size="sm" color="grey" weight="medium" />
                ))}
              </div>
            </div>
            {variants.map((variant) => (
              <PackagingRow
                key={variant.variantId}
                cells={[
                  { label: labels[0], text: variant.value },
                  { label: labels[1], text: String(products.filter((p) => p.variantIds.includes(variant.variantId)).length) },
                ]}
                dropdownOptions={options(variant)}
              />
            ))}
          </div>
        ) : (
          <Paragraph text={t('product:variant.empty')} size="sm" />
        )}
      </div>
    </div>
  )
}

export default Variants
