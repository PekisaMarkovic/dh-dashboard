import { useCallback, useEffect, useMemo, useState } from 'react'
import { FieldValues, FormProvider, Resolver, SubmitHandler, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import InputText from '@/src/components/core/input/InputText'
import FieldTitle from '@/src/components/core/typography/FieldTitle'
import Paragraph from '@/src/components/core/typography/Paragraph'
import DataSection from '@/src/components/section/DataSection'
import AddCategoryButton from '@/src/components/website/AddCategoryButton'
import PickedCategoryRow from '@/src/components/website/PickedCategoryRow'
import { useCategoriesQuery } from '@/src/hooks/queries/use-category-queries'
import { useWebsiteAction } from '@/src/hooks/use-save-website'
import { IWebsiteSection } from '@/src/interfaces'
import { useWebsiteService } from '@/src/services/use-website-service'
import { CATEGORIES_VALIDATION } from '@/src/validations/website/website'

// the same as the api (MAX_PICKED_CATEGORIES)
const MAX_PICKED = 12
const NO_IDS: number[] = []

// "Kategorije": the title of the section and the categories it shows, in the order the admin picks
const CategoriesTab = ({ section }: { section: IWebsiteSection }) => {
  const { t } = useTranslation(['website'])
  const run = useWebsiteAction()
  const { updateSection } = useWebsiteService()
  const { data: categories, isLoading } = useCategoriesQuery()
  const { title, categoryIds = NO_IDS } = section.content
  const values = useMemo(() => ({ title: title ?? '' }), [title])
  const methods = useForm<FieldValues>({ resolver: CATEGORIES_VALIDATION as unknown as Resolver<FieldValues>, values })
  const [ids, setIds] = useState(categoryIds)
  // true after a try to save without a picked category
  const [hasError, setHasError] = useState(false)

  // the saved list came again from the api
  useEffect(() => setIds(categoryIds), [categoryIds])

  // a deleted category drops out of the list
  const picked = ids.flatMap((id) => categories?.find((category) => category.categoryId === id) ?? [])
  const others = categories?.filter((category) => !ids.includes(category.categoryId)) ?? []

  const add = useCallback((id: number) => setIds((list) => [...list, id]), [])
  const remove = useCallback((id: number) => setIds((list) => list.filter((item) => item !== id)), [])
  const move = (index: number, step: -1 | 1) => {
    const next = picked.map((category) => category.categoryId)
    ;[next[index], next[index + step]] = [next[index + step], next[index]]
    setIds(next)
  }

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    if (!picked.length) return setHasError(true)

    await run(() => updateSection(section.sectionId, { title: data.title, categoryIds: picked.map((category) => category.categoryId) }))
  }

  return (
    <DataSection title={t('website:types.categories')} subtitle={t('website:typeHints.categories')}>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-5">
          <InputText
            isRequired
            name="title"
            initValue={values.title}
            label={t('website:fields.title')}
            placeholder={t('website:categories.titlePlaceholder')}
          />

          <div className="flex flex-col gap-y-3">
            <FieldTitle text={t('website:categories.picked')} isRequired />
            <ol className="flex flex-col gap-2">
              {picked.map((category, index) => (
                <PickedCategoryRow
                  key={category.categoryId}
                  categoryId={category.categoryId}
                  name={category.name}
                  isEmpty={!category.productsCount}
                  index={index}
                  isFirst={index === 0}
                  isLast={index === picked.length - 1}
                  onMove={move}
                  onRemove={remove}
                />
              ))}
            </ol>
            {!picked.length && <Paragraph text={t('website:categories.empty')} color={hasError ? 'red' : 'grey-secondary'} size="sm" />}
            <div className="flex flex-wrap gap-2">
              {others.map((category) => (
                <AddCategoryButton
                  key={category.categoryId}
                  categoryId={category.categoryId}
                  name={category.name}
                  disabled={picked.length >= MAX_PICKED}
                  onAdd={add}
                />
              ))}
            </div>
            {!isLoading && !categories?.length && <Paragraph text={t('website:categories.none')} size="sm" />}
          </div>

          <div className="flex justify-center">
            <MainButton
              text={t('website:save')}
              variant="contained"
              size="medium"
              htmlType="submit"
              disabled={methods.formState.isSubmitting || isLoading}
            />
          </div>
        </form>
      </FormProvider>
    </DataSection>
  )
}

export default CategoriesTab
