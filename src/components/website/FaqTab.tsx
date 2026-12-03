import { useCallback, useMemo } from 'react'
import { FormProvider, SubmitHandler, useFieldArray, useForm, Resolver } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import InputText from '@/src/components/core/input/InputText'
import DataSection from '@/src/components/section/DataSection'
import FaqItemFields from '@/src/components/website/FaqItemFields'
import { useWebsiteAction } from '@/src/hooks/use-save-website'
import { IFaqItem, IWebsiteSection } from '@/src/interfaces'
import { useWebsiteService } from '@/src/services/use-website-service'
import { FAQ_VALIDATION, MAX_FAQ_ITEMS } from '@/src/validations/website/website'

type FaqForm = { title: string; faq: IFaqItem[] }

const EMPTY_ITEM: IFaqItem = { question: '', answer: '' }

// "Česta pitanja": the title and the questions with their answers, saved together
const FaqTab = ({ section }: { section: IWebsiteSection }) => {
  const { t } = useTranslation(['website'])
  const run = useWebsiteAction()
  const { updateSection } = useWebsiteService()
  const { title, faq } = section.content
  // a new section starts with one empty question
  const values = useMemo(() => ({ title: title ?? '', faq: faq?.length ? faq : [EMPTY_ITEM] }), [title, faq])
  const methods = useForm<FaqForm>({ resolver: FAQ_VALIDATION as unknown as Resolver<FaqForm>, values })
  const { fields, append, remove, move } = useFieldArray({ control: methods.control, name: 'faq' })

  const handleAdd = useCallback(() => append(EMPTY_ITEM), [append])
  const handleMove = useCallback((index: number, step: -1 | 1) => move(index, index + step), [move])

  const onSubmit: SubmitHandler<FaqForm> = async (data) => {
    await run(() => updateSection(section.sectionId, data))
  }

  return (
    <DataSection title={t('website:types.faq')} subtitle={t('website:typeHints.faq')}>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-5">
          <InputText
            isRequired
            name="title"
            initValue={values.title}
            label={t('website:fields.title')}
            placeholder={t('website:faq.titlePlaceholder')}
          />
          <ol className="flex flex-col gap-3">
            {fields.map((field, index) => (
              <FaqItemFields
                key={field.id}
                index={index}
                initValue={field}
                isFirst={index === 0}
                isLast={index === fields.length - 1}
                onMove={handleMove}
                onRemove={remove}
              />
            ))}
          </ol>
          {fields.length < MAX_FAQ_ITEMS && (
            <MainButton text={`+ ${t('website:faq.add')}`} variant="dashed" size="full" htmlType="button" onClick={handleAdd} />
          )}
          <div className="flex justify-center">
            <MainButton text={t('website:save')} variant="contained" size="medium" htmlType="submit" disabled={methods.formState.isSubmitting} />
          </div>
        </form>
      </FormProvider>
    </DataSection>
  )
}

export default FaqTab
