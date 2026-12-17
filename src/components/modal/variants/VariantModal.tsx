import { useEffect } from 'react'
import { FieldValues, FormProvider, SubmitHandler, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import MainButton from '@/src/components/core/buttons/MainButton'
import Checkbox from '@/src/components/core/checkbox/Checkbox'
import InputText from '@/src/components/core/input/InputText'
import MultySelect from '@/src/components/core/select/MultySelect'
import customToast from '@/src/components/core/toast/CustomToast'
import Heading from '@/src/components/core/typography/Heading'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useProductOptionsQuery, useVariantsQuery } from '@/src/hooks/queries/use-variant-queries'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { IVariant, SelectOption } from '@/src/interfaces'
import { useVariantService } from '@/src/services/use-variant-service'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { removeModal, selectModal } from '@/src/state/shared/modal'

// a new variant or package, or the one being edited, with its products
const VariantModal = () => {
  const { t } = useTranslation(['product', 'g'])
  const showError = useErrorToast()
  const { data } = useAppSelector(selectModal)
  const { variant, typeCode } = data as { variant?: IVariant; typeCode: 'variant' | 'package' }
  const { createVariant, updateVariant } = useVariantService()
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  const { afterProductChange } = useRefreshData()
  const variantTypeId = useVariantsQuery().data?.types.find((type) => type.code === typeCode)?.variantTypeId
  const products = useProductOptionsQuery().data
  const methods = useForm<FieldValues>({ defaultValues: { isReturnable: { checked: !!variant?.isReturnable } } })
  const isPackage = typeCode === 'package'
  const isReturnable = !!useWatch({ control: methods.control, name: 'isReturnable' })?.checked

  const options = (products ?? []).map((product) => ({ id: String(product.productId), name: product.name, value: String(product.productId) }))
  // the products that have it are picked at the start, once they are loaded: what is picked replaces them
  useEffect(() => {
    if (!variant || !products) return

    const current = products.filter((p) => p.variantIds.includes(variant.variantId))
    methods.setValue(
      'products',
      current.map((p) => ({ id: String(p.productId), name: p.name, value: String(p.productId) })),
    )
  }, [!!products])

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    const value = values.value?.trim()

    if (!value) {
      methods.setError('value', { message: t('product:variant.nameRequired') })

      return
    }

    const body = {
      value,
      isReturnable,
      // not sent until the products are loaded: the ones that have it keep it
      productIds: (values.products as SelectOption[] | undefined)?.map((o) => Number(o.value)),
    }

    try {
      if (variant) {
        await updateVariant(variant.variantId, body)
      } else {
        await createVariant({ ...body, variantTypeId: variantTypeId! })
      }

      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.variants })
      afterProductChange()
      customToast.success(t('g:saved'))
      dispatch(removeModal())
    } catch (error) {
      showError(error)
    }
  }

  return (
    <FormProvider {...methods}>
      <div className="w-[480px] max-w-full">
        <Heading text={t(`product:variant.${typeCode}.${variant ? 'editTitle' : 'addTitle'}`)} variant="2" size="base" color="grey" />
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-4 mt-6">
          <InputText
            isRequired
            name="value"
            initValue={variant?.value}
            label={t('product:variant.name')}
            placeholder={t(`product:variant.${typeCode}.namePlh`)}
          />

          {isPackage && <Checkbox name="isReturnable" initValue={variant?.isReturnable} label={t('product:variant.isReturnable')} />}

          {/* the select takes its first value when it shows up, so it waits for the products */}
          {products && (
            <MultySelect
              name="products"
              variant="extended"
              label={t(`product:variant.${typeCode}.products`)}
              placeholder={t('product:variant.productsPlh')}
              options={options}
            />
          )}

          <div className="flex justify-center">
            <MainButton text={t('g:button.submit')} variant="contained" size="medium" htmlType="submit" />
          </div>
        </form>
      </div>
    </FormProvider>
  )
}

export default VariantModal
