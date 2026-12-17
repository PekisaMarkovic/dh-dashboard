import { ChangeEvent, KeyboardEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { FieldValues, FormProvider, Resolver, SubmitHandler, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import LineIcon from '@/src/components/core/icons/LineIcon'
import { ICONS } from '@/src/components/core/icons/paths'
import Badge from '@/src/components/core/indicators/Badge'
import InputText from '@/src/components/core/input/InputText'
import FieldTitle from '@/src/components/core/typography/FieldTitle'
import Paragraph from '@/src/components/core/typography/Paragraph'
import DataSection from '@/src/components/section/DataSection'
import { useProductsQuery } from '@/src/hooks/queries/use-product-queries'
import { useDebouncedValue } from '@/src/hooks/use-debounced-value'
import FeaturedProductOption from '@/src/components/website/FeaturedProductOption'
import PickedProductRow from '@/src/components/website/PickedProductRow'
import { useWebsiteAction } from '@/src/hooks/use-save-website'
import { IProduct, IWebsiteSection } from '@/src/interfaces'
import { useWebsiteService } from '@/src/services/use-website-service'
import { FEATURED_VALIDATION } from '@/src/validations/website/website'

// the same as the api (MAX_FEATURED_PRODUCTS)
const MAX_PICKED = 10
// the products the list shows: the first ones of the menu before typing, the best matches after
const LIST_LIMIT = 10
const NO_PRODUCTS: IProduct[] = []

type Picked = IWebsiteSection['products'][number]

// "Preporučeno iz naše ponude": the title and the button of the section and the products it shows, in the order the admin picks
const FeaturedTab = ({ section }: { section: IWebsiteSection }) => {
  const { t } = useTranslation(['website'])
  const run = useWebsiteAction()
  const { updateSection } = useWebsiteService()
  const featured = section.content
  const values = useMemo(() => ({ title: featured.title ?? '', buttonText: featured.buttonText ?? '' }), [featured])
  const methods = useForm<FieldValues>({ resolver: FEATURED_VALIDATION as unknown as Resolver<FieldValues>, values })
  const [picked, setPicked] = useState<Picked[]>(section.products)
  // true after a try to save without a picked product (at least one is required)
  const [hasPickedError, setHasPickedError] = useState(false)
  // true after a try to save an odd number of products (the site shows them in pairs)
  const [hasOddError, setHasOddError] = useState(false)

  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  // the option the arrow keys are on
  const [active, setActive] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const debouncedSearch = useDebouncedValue(search.trim())
  // asked only while the list is open; an empty search gives the first products of the menu
  const productsQuery = useProductsQuery({ page: 1, limit: LIST_LIMIT, search: debouncedSearch }, isOpen)
  const options = productsQuery.data?.items ?? NO_PRODUCTS

  // the saved list came again from the api
  useEffect(() => setPicked(section.products), [section.products])
  useEffect(() => {
    if (picked.length) setHasPickedError(false)
    if (picked.length % 2 === 0) setHasOddError(false)
  }, [picked])
  useEffect(() => setActive(0), [debouncedSearch])

  // a click outside the search and its list closes the list
  useEffect(() => {
    if (!isOpen) return

    const close = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener('mousedown', close)

    return () => document.removeEventListener('mousedown', close)
  }, [isOpen])

  const isFull = picked.length >= MAX_PICKED
  const isOdd = picked.length % 2 === 1
  const isPicked = (productId: number) => picked.some((p) => p.productId === productId)

  const remove = useCallback((productId: number) => setPicked((list) => list.filter((p) => p.productId !== productId)), [])

  // a click on a product in the list adds it, a click on an added one removes it
  const toggle = useCallback(
    (product: IProduct) => {
      if (picked.some((p) => p.productId === product.productId)) return remove(product.productId)
      if (isFull) return

      setPicked((list) => [...list, { productId: product.productId, name: product.name, imageUrl: product.image?.url ?? null }])
    },
    [picked, isFull, remove],
  )

  const move = useCallback(
    (index: number, step: -1 | 1) =>
      setPicked((list) => {
        const next = [...list]
        const target = index + step

        if (target < 0 || target >= next.length) return list
        ;[next[index], next[target]] = [next[target], next[index]]

        return next
      }),
    [],
  )

  const handleOpen = useCallback(() => setIsOpen(true), [])
  const handleHover = useCallback((index: number) => setActive(index), [])

  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value)
    setIsOpen(true)
  }, [])

  const onSearchKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Escape') return setIsOpen(false)
      if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) return

      // Enter must not submit the form
      event.preventDefault()

      if (!isOpen) return setIsOpen(true)
      if (!options.length) return

      if (event.key === 'ArrowDown') setActive((i) => (i + 1) % options.length)
      else if (event.key === 'ArrowUp') setActive((i) => (i - 1 + options.length) % options.length)
      else toggle(options[Math.min(active, options.length - 1)])
    },
    [isOpen, options, active, toggle],
  )

  const onSubmit: SubmitHandler<FieldValues> = useCallback(
    async (data) => {
      if (!picked.length) {
        setHasPickedError(true)

        return
      }

      if (isOdd) {
        setHasOddError(true)

        return
      }

      await run(() =>
        updateSection(section.sectionId, {
          title: data.title ?? '',
          buttonText: data.buttonText ?? '',
          productIds: picked.map((p) => p.productId),
        }),
      )
    },
    [picked, isOdd, run, updateSection, section.sectionId],
  )

  return (
    <DataSection title={t('website:featured.title')} subtitle={t('website:featured.subtitle')}>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-5">
          <InputText
            isRequired
            name="title"
            initValue={values.title}
            label={t('website:fields.title')}
            placeholder={t('website:placeholders.featured.title')}
          />
          <InputText
            isRequired
            name="buttonText"
            initValue={values.buttonText}
            label={t('website:fields.buttonText')}
            placeholder={t('website:placeholders.featured.buttonText')}
          />

          <div className="flex flex-col gap-y-3">
            <div className="flex items-center justify-between gap-2">
              <FieldTitle text={t('website:featured.picked')} isRequired />
              <Badge text={`${picked.length}/${MAX_PICKED}`} tone={isOdd ? 'red' : isFull ? 'solid-green' : 'green'} />
            </div>

            {/* the product picker: opens on focus with the first products, typing searches */}
            <div ref={boxRef} className="relative">
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-grey">
                  <LineIcon d={ICONS.search} />
                </span>
                <input
                  type="search"
                  role="combobox"
                  aria-expanded={isOpen}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-label={t('website:featured.search')}
                  value={search}
                  onChange={handleSearchChange}
                  onFocus={handleOpen}
                  onClick={handleOpen}
                  onKeyDown={onSearchKeyDown}
                  placeholder={t('website:featured.search')}
                  className="font-poppins h-12 w-full rounded-xs-plus border-1 border-solid border-grey bg-white pl-11 pr-10 text-sm text-black focus:border-green focus:outline-none"
                />
                <span
                  className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-grey transition-transform ${isOpen ? 'rotate-180' : ''}`}
                >
                  <LineIcon d={ICONS.down} />
                </span>
              </div>

              {isOpen && (
                <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-sm border-1 border-solid border-light-grey-alt bg-white shadow-lg">
                  {!debouncedSearch && options.length > 0 && (
                    <div className="border-b-1 border-solid border-light-grey-alt bg-light-grey-transparent px-3 py-2">
                      <Paragraph text={t('website:featured.firstProducts')} color="dark-grey" />
                    </div>
                  )}
                  <ul id={listId} role="listbox" aria-multiselectable="true" className="max-h-80 overflow-y-auto">
                    {productsQuery.isLoading ? (
                      <li className="px-3 py-3">
                        <Paragraph text={t('website:featured.loading')} size="sm" color="dark-grey" />
                      </li>
                    ) : options.length ? (
                      options.map((product, index) => {
                        const isAdded = isPicked(product.productId)

                        return (
                          <FeaturedProductOption
                            key={product.productId}
                            product={product}
                            index={index}
                            isAdded={isAdded}
                            isDisabled={!isAdded && isFull}
                            isActive={index === active}
                            onToggle={toggle}
                            onHover={handleHover}
                          />
                        )
                      })
                    ) : (
                      <li className="px-3 py-3">
                        <Paragraph text={t('website:featured.noResults')} size="sm" color="dark-grey" />
                      </li>
                    )}
                  </ul>
                  {isFull && (
                    <div className="border-t-1 border-solid border-light-grey-alt bg-light-grey-transparent px-3 py-2">
                      <Paragraph text={t('website:featured.pickedLimit', { max: MAX_PICKED })} color="dark-grey" />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* the picked products, in the order the site shows them */}
            {picked.length ? (
              <ol className="flex flex-col gap-2">
                {picked.map((product, index) => (
                  <PickedProductRow
                    key={product.productId}
                    product={product}
                    index={index}
                    isFirst={index === 0}
                    isLast={index === picked.length - 1}
                    onMove={move}
                    onRemove={remove}
                  />
                ))}
              </ol>
            ) : (
              <div className={`rounded-lg border-1 border-dashed px-4 py-6 text-center ${hasPickedError ? 'border-red' : 'border-light-grey-alt'}`}>
                <Paragraph className="text-center" text={t('website:featured.pickedEmpty')} color={hasPickedError ? 'red' : 'grey-secondary'} />
              </div>
            )}
            {hasPickedError && <Paragraph text={t('website:featured.pickedRequired')} color="red" size="sm" />}
            {isOdd && <Paragraph text={t('website:featured.pickedOdd')} color={hasOddError ? 'red' : 'grey-secondary'} size="sm" />}
          </div>

          <div className="flex justify-center">
            <MainButton text={t('website:save')} variant="contained" size="medium" htmlType="submit" disabled={methods.formState.isSubmitting} />
          </div>
        </form>
      </FormProvider>
    </DataSection>
  )
}

export default FeaturedTab
