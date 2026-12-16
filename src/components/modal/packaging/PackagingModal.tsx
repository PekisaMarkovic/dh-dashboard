import { FieldValues, FormProvider, Resolver, SubmitHandler, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import SingleSelect from '@/src/components/core/select/SingleSelect'
import customToast from '@/src/components/core/toast/CustomToast'
import Heading from '@/src/components/core/typography/Heading'
import { usePackagingOptionsQuery } from '@/src/hooks/queries/use-packaging-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { usePackagingService } from '@/src/services/use-packaging-service'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { removeModal } from '@/src/state/shared/modal'
import { PACKAGING_VALIDATION } from '@/src/validations/inventory/packaging'

// pick a drink whose packaging the customers have to bring back
const PackagingModal = () => {
  const { t } = useTranslation(['drink', 'g'])
  const showError = useErrorToast()
  const { createPackaging } = usePackagingService()
  const dispatch = useAppDispatch()
  const { afterPackagingChange } = useRefreshData()
  const options = (usePackagingOptionsQuery().data ?? []).map((drink) => ({
    id: String(drink.drinkId),
    name: drink.code ? `${drink.code} · ${drink.name}` : drink.name,
    value: String(drink.drinkId),
  }))
  const methods = useForm<FieldValues>({ resolver: PACKAGING_VALIDATION as unknown as Resolver<FieldValues> })

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    try {
      await createPackaging(Number(values.drink.value))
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
        <Heading text={t('drink:packaging.addTitle')} variant="2" size="base" color="grey" />
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-4 mt-6">
          <SingleSelect isRequired name="drink" label={t('drink:packaging.drink')} placeholder={t('drink:packaging.drinkPlh')} options={options} />

          <div className="flex justify-center">
            <MainButton text={t('g:button.submit')} variant="contained" size="medium" htmlType="submit" />
          </div>
        </form>
      </div>
    </FormProvider>
  )
}

export default PackagingModal
