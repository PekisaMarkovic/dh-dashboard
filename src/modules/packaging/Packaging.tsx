import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import TabBar from '@/src/components/core/navigation/TabBar'
import customToast from '@/src/components/core/toast/CustomToast'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { ConfirmModalData } from '@/src/components/modal/ConfirmModal'
import PackagingRow from '@/src/components/packaging/PackagingRow'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import { ModalEnums } from '@/src/enum'
import { usePackagingBalancesQuery, usePackagingQuery } from '@/src/hooks/queries/use-packaging-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { useRoles } from '@/src/hooks/use-roles'
import { CustomDropdown, IPackaging, IPackagingBalance } from '@/src/interfaces'
import { usePackagingService } from '@/src/services/use-packaging-service'
import { packagingBuyer } from '@/src/utils/packaging'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'

// Who has to bring back what, and the drinks whose packaging has to be brought back
const Packaging = () => {
  const { t } = useTranslation(['drink', 'g'])
  const showError = useErrorToast()
  const dispatch = useAppDispatch()
  const { isAdmin } = useRoles()
  const { deletePackaging } = usePackagingService()
  const { afterPackagingChange } = useRefreshData()
  const [tab, setTab] = useState<'owed' | 'drinks'>('owed')
  const balances = usePackagingBalancesQuery()
  const packaging = usePackagingQuery()

  const handleAdd = () => dispatch(openModal({ modal: ModalEnums.PACKAGING }))

  const handleReturn = (balance: IPackagingBalance) => () => dispatch(openModal({ modal: ModalEnums.PACKAGING_RETURN, data: { balance } }))

  const handleDelete = (item: IPackaging) => () => {
    dispatch(
      openModal({
        modal: ModalEnums.CONFIRM,
        data: {
          title: t('drink:packaging.deleteTitle'),
          message: t('drink:packaging.deleteConfirm', { name: item.name }),
          confirmText: t('g:button.delete'),
          onConfirm: async () => {
            try {
              await deletePackaging(item.drinkId)
              await afterPackagingChange()
              customToast.success(t('g:deleted'))
            } catch (error) {
              showError(error)
            }
          },
        } satisfies ConfirmModalData,
      }),
    )
  }

  const returnOptions = (balance: IPackagingBalance): CustomDropdown[] =>
    isAdmin && balance.quantity > 0 ? [{ content: { type: 'button', text: t('g:button.edit'), onClick: handleReturn(balance) } }] : []

  const typeOptions = (item: IPackaging): CustomDropdown[] =>
    isAdmin ? [{ content: { type: 'button', text: t('g:button.delete'), onClick: handleDelete(item) }, textColor: 'red' }] : []

  // the same header row as the table of categories, on a phone every cell has its own label
  const tableHeader = (labels: string[]) => (
    <div className="hidden md:block border-b-1 border-b-light-grey-alt border-solid pl-4 pr-10 pb-3 pt-2">
      <div className="grid grid-cols-3">
        {labels.map((label) => (
          <Heading key={label} text={label} variant="2" size="sm" color="grey" weight="medium" />
        ))}
      </div>
    </div>
  )

  return (
    <div className="pb-8 flex flex-col gap-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <TabBar
            label={t('drink:packaging.tabs')}
            active={tab}
            onChange={setTab}
            tabs={[
              { id: 'owed', label: t('drink:packaging.owedTitle') },
              { id: 'drinks', label: t('drink:packaging.typesTitle') },
            ]}
          />
        </div>
        {isAdmin && <MainButton text={t('drink:packaging.add')} variant="contained" size="medium" onClick={handleAdd} />}
      </div>

      <div className="bg-white rounded-sm border-1 border-light-grey-alt border-solid p-6">
        {tab === 'owed' ? (
          balances.isPending ? (
            <TableSkeleton columns={[1, 1, 1]} rows={5} />
          ) : balances.data?.length ? (
            <div>
              {tableHeader([t('drink:packaging.customer'), t('drink:packaging.drink'), t('drink:packaging.owed')])}
              {balances.data.map((balance) => (
                <PackagingRow
                  key={`${balance.customerId}-${balance.proformaId}-${balance.drinkId}`}
                  cells={[
                    { label: t('drink:packaging.customer'), text: packagingBuyer(balance) },
                    { label: t('drink:packaging.drink'), text: balance.drinkName },
                    { label: t('drink:packaging.owed'), text: String(balance.quantity) },
                  ]}
                  dropdownOptions={returnOptions(balance)}
                />
              ))}
            </div>
          ) : (
            <Paragraph text={t('drink:packaging.nothingOwed')} size="sm" />
          )
        ) : packaging.isPending ? (
          <TableSkeleton columns={[2, 1]} rows={3} />
        ) : packaging.data?.length ? (
          <div>
            {tableHeader([t('drink:packaging.drink'), t('drink:packaging.code')])}
            {packaging.data.map((item) => (
              <PackagingRow
                key={item.drinkId}
                cells={[
                  { label: t('drink:packaging.drink'), text: item.name },
                  { label: t('drink:packaging.code'), text: item.code ?? '' },
                ]}
                dropdownOptions={typeOptions(item)}
              />
            ))}
          </div>
        ) : (
          <Paragraph text={t('drink:packaging.empty')} size="sm" />
        )}
      </div>
    </div>
  )
}

export default Packaging
