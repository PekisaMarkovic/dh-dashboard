import { useCallback, useEffect, useRef, useState } from 'react'
import { FieldValues, FormProvider, Resolver, SubmitHandler, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/src/components/core/checkbox/Checkbox'
import SingleSelect from '@/src/components/core/select/SingleSelect'
import Tag from '@/src/components/core/indicators/Tag'
import VariantPicker from '@/src/components/products/VariantPicker'
import ProductImage from '@/src/components/products/ProductImage'
import MainButton from '@/src/components/core/buttons/MainButton'
import InputText from '@/src/components/core/input/InputText'
import InputTextarea from '@/src/components/core/input/InputTextarea'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import Heading from '@/src/components/core/typography/Heading'
import { useWarehousesQuery } from '@/src/hooks/queries/use-warehouse-queries'
import { useCategoriesQuery } from '@/src/hooks/queries/use-category-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useProductService } from '@/src/services/use-product-service'
import { ICategory, IProduct, IVariant, IWarehouse, SelectOption } from '@/src/interfaces'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { removeModal, selectModal } from '@/src/state/shared/modal'
import { formatPrice, parsePriceInput } from '@/src/utils/money'
import { PRODUCT_VALIDATION } from '@/src/validations/inventory/product'
import ErrorMessage from '@/src/components/core/typography/ErrorMessage'
import FieldTitle from '@/src/components/core/typography/FieldTitle'
import Paragraph from '@/src/components/core/typography/Paragraph'
import customToast from '@/src/components/core/toast/CustomToast'

const NO_WAREHOUSES: IWarehouse[] = []
const NO_CATEGORIES: ICategory[] = []

// the same numbers as the api (storage.constants.ts): the api never keeps an image bigger than this
const IMAGE_RECOMMENDED_SIZE = '1200 x 1200'
const IMAGE_MAX_MB = 5
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

// the same as the api (PRODUCT_DESCRIPTION_MAX): a short text for the detail of the product on the site
const DESCRIPTION_MAX = 150

const toOption = (w: IWarehouse): SelectOption => ({ id: String(w.warehouseId), name: w.name, value: String(w.warehouseId) })

type CategoryTagProps = { category: ICategory; isOn: boolean; onToggle: (categoryId: number) => void }

const CategoryTag = ({ category, isOn, onToggle }: CategoryTagProps) => {
  const handleClick = useCallback(() => onToggle(category.categoryId), [onToggle, category.categoryId])

  return <Tag text={category.name} isOn={isOn} onClick={handleClick} />
}

type ProductModalData = { warehouseId?: number; product?: IProduct; productTypeId?: number } | null

const ProductModal = () => {
  const { t } = useTranslation(['warehouse', 'g'])
  const showError = useErrorToast()
  const { data } = useAppSelector(selectModal)
  const { warehouseId: presetWarehouseId, product, productTypeId } = (data as ProductModalData) || {}
  // the warehouse can be picked only when adding a product and none was preselected
  const needsWarehouse = !product && !presetWarehouseId
  const { getNextCode, createProduct, updateProduct, uploadProductImage, deleteProductImage } = useProductService()
  const dispatch = useAppDispatch()
  const { afterProductChange } = useRefreshData()
  const imageInput = useRef<HTMLInputElement>(null)
  // a picked file is sent after the product is saved; removeImage deletes the image the product already has
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [imageError, setImageError] = useState('')
  const [preview, setPreview] = useState('')
  // the categories of the product, a click on a chip puts it in or takes it out
  const [categoryIds, setCategoryIds] = useState<number[]>(() => product?.categories?.map((c) => c.categoryId) ?? [])
  const categories = useCategoriesQuery().data ?? NO_CATEGORIES
  const [variants, setVariants] = useState<IVariant[]>(() => product?.variants ?? [])
  const shownImage = preview || (removeImage ? '' : product?.image?.url || '')
  const methods = useForm<FieldValues>({
    resolver: PRODUCT_VALIDATION as unknown as Resolver<FieldValues>,
    defaultValues: {
      code: product?.code || '',
      name: product?.baseName ?? product?.name ?? '',
      description: product?.description || '',
      price: product ? formatPrice(product.price) : '',
      quantity: product ? String(product.quantity) : '',
      warningQuantity: String(product?.warningQuantity ?? 0),
      criticalQuantity: String(product?.criticalQuantity ?? 0),
      warehouse: undefined,
      isHiddenOnWeb: { checked: product?.isHiddenOnWeb ?? false },
    },
  })

  // the warehouses come from the cache, the default one is picked at the start
  const warehouses = useWarehousesQuery().data ?? NO_WAREHOUSES

  // declared before the effect that picks the default warehouse: useWatch has to subscribe first or it misses that value
  const pickedWarehouseId = Number(useWatch({ control: methods.control, name: 'warehouse' })?.value || presetWarehouseId)

  useEffect(() => {
    if (needsWarehouse && warehouses.length && !methods.getValues('warehouse')?.value) {
      methods.setValue('warehouse', toOption(warehouses.find((w) => w.isDefault) ?? warehouses[0]))
    }
  }, [warehouses, needsWarehouse])

  // a new product starts with the first free article code, until the user types their own

  useEffect(() => {
    if (product || !pickedWarehouseId) {
      return
    }

    getNextCode(pickedWarehouseId)
      .then((code) => {
        if (!methods.formState.dirtyFields.code) {
          methods.setValue('code', code)
        }
      })
      .catch(showError)
  }, [pickedWarehouseId])

  useEffect(() => {
    if (!imageFile) {
      setPreview('')

      return
    }

    const url = URL.createObjectURL(imageFile)
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  const typedName = useWatch({ control: methods.control, name: 'name' })?.trim() ?? ''
  const isNameKept =
    !!product &&
    typedName === (product.baseName ?? product.name) &&
    variants.length === (product.variants?.length ?? 0) &&
    variants.every((v) => product.variants?.some((o) => o.variantId === v.variantId))
  // the same as composeName of the api
  const fullName = isNameKept
    ? product.name
    : [
        typedName,
        ...[...variants]
          .sort(
            (a, b) =>
              (a.variantType?.position ?? 0) - (b.variantType?.position ?? 0) ||
              (parseFloat(a.value) || Infinity) - (parseFloat(b.value) || Infinity) ||
              a.value.localeCompare(b.value),
          )
          .map((v) => v.value),
      ].join(' ')

  const handleImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) {
      return
    }

    if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
      setImageError(t('warehouse:productModal.imageNotImage'))

      return
    }

    if (file.size > IMAGE_MAX_MB * 1024 * 1024) {
      setImageError(t('warehouse:productModal.imageTooBig', { maxMb: IMAGE_MAX_MB }))

      return
    }

    setImageError('')
    setImageFile(file)
    setRemoveImage(false)
  }

  const handleChooseImage = useCallback(() => imageInput.current?.click(), [])
  const handleToggleCategory = useCallback(
    (categoryId: number) => setCategoryIds((ids) => (ids.includes(categoryId) ? ids.filter((id) => id !== categoryId) : [...ids, categoryId])),
    [],
  )

  const handleRemoveImage = () => {
    setImageFile(null)
    setRemoveImage(true)
    setImageError('')
  }

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    const body = {
      code: values.code.trim(),
      name: values.name,
      // empty removes the description
      description: values.description?.trim() ?? '',
      price: parsePriceInput(values.price) ?? 0,
      quantity: Number(values.quantity),
      warningQuantity: Number(values.warningQuantity),
      criticalQuantity: Number(values.criticalQuantity),
      categoryIds,
      variantIds: variants.map((v) => v.variantId),
      isHiddenOnWeb: !!values.isHiddenOnWeb?.checked,
    }

    try {
      const saved = product
        ? await updateProduct(product.productId, body)
        : await createProduct({ ...body, productTypeId, warehouseId: Number(values.warehouse?.value || presetWarehouseId) })
      const productId: number = saved?.productId ?? product?.productId

      if (imageFile) {
        await uploadProductImage(productId, imageFile)
      } else if (removeImage && product?.image) {
        await deleteProductImage(productId)
      }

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
        <Heading text={product ? t('warehouse:productModal.editTitle') : t('warehouse:productModal.addTitle')} variant="2" size="base" color="grey" />
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-4 mt-6">
          {needsWarehouse && (
            <SingleSelect
              isRequired
              name="warehouse"
              label={t('warehouse:productModal.warehouse')}
              placeholder={t('warehouse:productModal.warehousePlh')}
              options={warehouses.map(toOption)}
            />
          )}

          <InputText
            isRequired
            name="code"
            initValue={product?.code}
            label={t('warehouse:productModal.code')}
            placeholder={t('warehouse:productModal.codePlh')}
          />

          <InputText
            isRequired
            name="name"
            initValue={product?.baseName ?? product?.name}
            label={t('warehouse:productModal.name')}
            placeholder={t('warehouse:productModal.namePlh')}
          />

          <VariantPicker selected={variants} onChange={setVariants} />
          {variants
            .filter((v) => v.isReturnable)
            .map((v) => (
              <Paragraph key={v.variantId} text={t('warehouse:productModal.returnable', { value: v.value })} size="sm" color="dark-grey" />
            ))}
          {/* a name written by hand stays until the name or the variants change */}
          <Paragraph text={t('warehouse:productModal.fullName', { name: fullName })} size="sm" color="dark-grey" />

          <InputTextarea
            name="description"
            initValue={product?.description ?? ''}
            label={t('warehouse:productModal.description')}
            placeholder={t('warehouse:productModal.descriptionPlh')}
            rows={3}
            maxChar={DESCRIPTION_MAX}
          />

          {/* short numbers: two per row */}
          <div className="grid grid-cols-2 gap-4">
            <InputText
              isRequired
              name="price"
              initValue={product ? formatPrice(product.price) : undefined}
              label={t('warehouse:productModal.price')}
              placeholder={t('warehouse:productModal.pricePlh')}
            />

            <InputText
              isRequired
              name="quantity"
              initValue={product ? String(product.quantity) : undefined}
              label={t('warehouse:productModal.quantity')}
              placeholder={t('warehouse:productModal.quantityPlh')}
            />

            <InputText
              isRequired
              name="warningQuantity"
              initValue={String(product?.warningQuantity ?? 0)}
              label={t('warehouse:productModal.warningQuantity')}
              placeholder={t('warehouse:productModal.warningQuantityPlh')}
            />

            <InputText
              isRequired
              name="criticalQuantity"
              initValue={String(product?.criticalQuantity ?? 0)}
              label={t('warehouse:productModal.criticalQuantity')}
              placeholder={t('warehouse:productModal.criticalQuantityPlh')}
            />
          </div>

          <Checkbox name="isHiddenOnWeb" initValue={product?.isHiddenOnWeb} label={t('warehouse:productModal.isHiddenOnWeb')} />

          <div className="flex flex-col gap-y-2">
            <FieldTitle text={t('warehouse:productModal.categories')} />
            {categories.length ? (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((category) => (
                  <CategoryTag
                    key={category.categoryId}
                    category={category}
                    isOn={categoryIds.includes(category.categoryId)}
                    onToggle={handleToggleCategory}
                  />
                ))}
              </div>
            ) : (
              <Paragraph text={t('warehouse:productModal.noCategories')} color="dark-grey" />
            )}
          </div>

          <div className="flex flex-col gap-y-2">
            <FieldTitle text={t('warehouse:productModal.image')} />
            <div className="flex items-start gap-x-4">
              <ProductImage size="lg" src={shownImage} alt={(!preview && product?.image?.altText) || product?.name || ''} />
              <div className="flex flex-col gap-y-2">
                <div className="flex gap-x-2">
                  <MainButton
                    text={shownImage ? t('warehouse:productModal.imageChange') : t('warehouse:productModal.imageChoose')}
                    variant="outlined"
                    size="small"
                    htmlType="button"
                    onClick={handleChooseImage}
                  />
                  {shownImage && (
                    <MainButton
                      text={t('warehouse:productModal.imageRemove')}
                      variant="outlined"
                      size="small"
                      htmlType="button"
                      onClick={handleRemoveImage}
                    />
                  )}
                </div>
                <Paragraph text={t('warehouse:productModal.imageHint', { size: IMAGE_RECOMMENDED_SIZE, maxMb: IMAGE_MAX_MB })} color="dark-grey" />
                {imageError && <ErrorMessage message={imageError} />}
              </div>
            </div>
            <input ref={imageInput} type="file" accept={IMAGE_ACCEPT} onChange={handleImage} className="hidden" />
          </div>

          <div className="flex justify-center">
            <MainButton text={t('g:button.submit')} variant="contained" size="medium" htmlType="submit" />
          </div>
        </form>
      </div>
    </FormProvider>
  )
}

export default ProductModal
