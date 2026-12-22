import { FieldValues, FormProvider, Resolver, SubmitHandler, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import * as Yup from 'yup'
import MainButton from '@/src/components/core/buttons/MainButton'
import InputText from '@/src/components/core/input/InputText'
import DateSelect from '@/src/components/core/select/DateSelect'
import customToast from '@/src/components/core/toast/CustomToast'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import ProformaPaymentsList from '@/src/components/proformas/ProformaPaymentsList'
import Skeleton from '@/src/components/skeleton/Skeleton'
import { useProformaPaymentsQuery, useProformaQuery } from '@/src/hooks/queries/use-proforma-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { useProformaService } from '@/src/services/use-proforma-service'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { removeModal, selectModal } from '@/src/state/shared/modal'
import { formatDate, formatToIsoDate, isValidDateText } from '@/src/utils/date'
import { formatMoney } from '@/src/utils/money'

// "30000", "30,000" or "30000.50": at most 2 decimals, the comma separates thousands
const readAmount = (text: string) => (/^\d+(\.\d{1,2})?$/.test(text.replace(/,/g, '').trim()) ? Number(text.replace(/,/g, '').trim()) : NaN)

// more than 0 and at most what is left to pay
const paymentValidation = (remaining: number) =>
  yupResolver(
    Yup.object({
      paidOn: Yup.string().test('date', 'paidOn', (value) => isValidDateText(value ?? '')),
      amount: Yup.string()
        .required('amount')
        .test('amount', 'amount', (value) => {
          const amount = readAmount(value ?? '')

          return amount > 0 && amount <= remaining
        }),
    }),
  )

// the buyer brought a part of the money: noted here, only to follow how much of the proforma is paid
const ProformaPaymentModal = () => {
  const { t } = useTranslation(['proforma', 'g'])
  const showError = useErrorToast()
  const dispatch = useAppDispatch()
  const { data } = useAppSelector(selectModal)
  const proformaId = (data as { proformaId: number } | null)?.proformaId
  const { data: proforma } = useProformaQuery(proformaId)
  const { data: paid } = useProformaPaymentsQuery(proformaId)
  const { createProformaPayment } = useProformaService()
  const { afterProformaChange } = useRefreshData()
  // rounded to cents, so 0.1 + 0.2 never leaves a rest
  const remaining = paid ? Math.round((paid.total - paid.paidAmount) * 100) / 100 : 0
  const methods = useForm<FieldValues>({
    resolver: paymentValidation(remaining) as unknown as Resolver<FieldValues>,
    defaultValues: { paidOn: formatDate(new Date()), amount: '' },
  })

  if (!proforma || !paid) {
    return (
      <div className="w-[480px] max-w-full">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-12 w-full mt-6" />
      </div>
    )
  }

  // a click on the text fills in everything that is left
  const handleFill = () => methods.setValue('amount', String(remaining), { shouldValidate: true })

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    try {
      const result = await createProformaPayment(proforma.proformaId, { amount: readAmount(values.amount), paidOn: formatToIsoDate(values.paidOn) })
      await afterProformaChange()

      if (result.paidAmount >= result.total) {
        customToast.success(t('proforma:payments.paidInFull'))
        dispatch(removeModal())

        return
      }

      customToast.success(t('proforma:payments.added'))
      methods.setValue('amount', '')
    } catch (error) {
      showError(error)
    }
  }

  return (
    <FormProvider {...methods}>
      {/* tall enough for the calendar of the date field to open inside the window */}
      <div className="w-[480px] max-w-full min-h-[520px]">
        <Heading text={t('proforma:payments.title', { number: proforma.number })} variant="2" size="base" color="grey" />
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-4 mt-6">
          <div className="grid grid-cols-2 gap-4">
            <DateSelect isRequired name="paidOn" label={t('proforma:payments.date')} />
            <div>
              <InputText isRequired name="amount" label={t('proforma:payments.amount')} placeholder="0.00" />
              <Paragraph
                text={t('proforma:payments.remaining', { amount: formatMoney(remaining) })}
                size="xs"
                color="grey"
                className="mt-1 cursor-pointer underline"
                handleOnClick={handleFill}
              />
            </div>
          </div>

          <div className="flex justify-center">
            <MainButton
              text={t('proforma:payments.add')}
              variant="contained"
              size="medium"
              htmlType="submit"
              disabled={methods.formState.isSubmitting}
            />
          </div>
        </form>

        <div className="mt-6">
          <ProformaPaymentsList proformaId={proforma.proformaId} paid={paid} />
        </div>
      </div>
    </FormProvider>
  )
}

export default ProformaPaymentModal
