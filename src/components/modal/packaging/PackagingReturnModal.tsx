import { FieldValues, FormProvider, Resolver, SubmitHandler, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import InputText from '@/src/components/core/input/InputText'
import customToast from '@/src/components/core/toast/CustomToast'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { IPackagingBalance } from '@/src/interfaces'
import { usePackagingService } from '@/src/services/use-packaging-service'
import { packagingBuyer } from '@/src/utils/packaging'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { removeModal, selectModal } from '@/src/state/shared/modal'
import { packagingReturnValidation } from '@/src/validations/inventory/packaging'

// a customer brought packaging back
const PackagingReturnModal = () => {
  const { t } = useTranslation(['product', 'g'])
  const showError = useErrorToast()
  const { data } = useAppSelector(selectModal)
  const { balance } = data as { balance: IPackagingBalance }
  const { createReturn } = usePackagingService()
  const dispatch = useAppDispatch()
  const { afterPackagingChange } = useRefreshData()
  const methods = useForm<FieldValues>({
    resolver: packagingReturnValidation(balance.quantity) as unknown as Resolver<FieldValues>,
    defaultValues: { quantity: String(balance.quantity) },
  })

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    try {
      await createReturn({
        customerId: balance.customerId,
        proformaId: balance.proformaId,
        productId: balance.productId,
        quantity: Number(values.quantity),
      })
      afterPackagingChange()
      customToast.success(t('g:saved'))
      dispatch(removeModal())
    } catch (error) {
      showError(error)
    }
  }

  return (
    <FormProvider {...methods}>
      <div className="w-[480px] max-w-full">
        <Heading text={t('product:packaging.return')} variant="2" size="base" color="grey" />
        <Paragraph text={`${packagingBuyer(balance)} · ${balance.productName}: ${balance.quantity}`} size="sm" color="black" />
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-4 mt-6">
          <InputText isRequired name="quantity" initValue={String(balance.quantity)} label={t('product:packaging.returned')} />

          <div className="flex justify-center">
            <MainButton text={t('g:button.submit')} variant="contained" size="medium" htmlType="submit" />
          </div>
        </form>
      </div>
    </FormProvider>
  )
}

export default PackagingReturnModal
