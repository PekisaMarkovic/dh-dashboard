import { useCallback, useState } from 'react'
import { FieldValues, FormProvider, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import MainButton from '@/src/components/core/buttons/MainButton'
import Checkbox from '@/src/components/core/checkbox/Checkbox'
import Tag from '@/src/components/core/indicators/Tag'
import InputText from '@/src/components/core/input/InputText'
import FieldTitle from '@/src/components/core/typography/FieldTitle'
import Heading from '@/src/components/core/typography/Heading'
import ModalConfiguration from '@/src/components/modal/partials/ModalConfiguration'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { useVariantsQuery } from '@/src/hooks/queries/use-variant-queries'
import { useRoles } from '@/src/hooks/use-roles'
import { IVariant, IVariantType } from '@/src/interfaces'
import { useVariantService } from '@/src/services/use-variant-service'

type TagProps = { variant: IVariant; isOn: boolean; onToggle: (variant: IVariant) => void }

const VariantTag = ({ variant, isOn, onToggle }: TagProps) => {
  const handleClick = useCallback(() => onToggle(variant), [onToggle, variant])

  return <Tag text={variant.value} isOn={isOn} onClick={handleClick} />
}

type NewVariantProps = { type: IVariantType; onClose: () => void; onAdded: (variant: IVariant) => void }

// a window over the form of the product: what is added here is picked on the product right away
const NewVariantModal = ({ type, onClose, onAdded }: NewVariantProps) => {
  const { t } = useTranslation(['product', 'g'])
  const showError = useErrorToast()
  const queryClient = useQueryClient()
  const { createVariant } = useVariantService()
  const isPackage = type.code === 'package'
  const methods = useForm<FieldValues>()

  // not a <form>: its submit would also reach the form of the product
  const handleAdd = async () => {
    const value = methods.getValues('value')?.trim()

    if (!value) {
      methods.setError('value', { message: t('product:variant.nameRequired') })

      return
    }

    try {
      // without isReturnable the api gives back the value that already exists
      const isReturnable = methods.getValues('isReturnable')?.checked || undefined
      const created = await createVariant({ variantTypeId: type.variantTypeId, value, isReturnable })
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.variants })
      onAdded(created)
      onClose()
    } catch (error) {
      showError(error)
    }
  }

  return (
    <ModalConfiguration onClose={onClose}>
      <FormProvider {...methods}>
        <div
          className="w-[360px] max-w-full flex flex-col gap-y-4"
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            handleAdd()
          }}
        >
          <Heading text={t(`product:variant.${isPackage ? 'package' : 'variant'}.addTitle`)} variant="2" size="base" color="grey" />
          <InputText
            isRequired
            name="value"
            label={t('product:variant.name')}
            placeholder={t(`product:variant.${isPackage ? 'package' : 'variant'}.namePlh`)}
          />
          {isPackage && <Checkbox name="isReturnable" label={t('product:variant.isReturnable')} />}
          <div className="flex justify-center">
            <MainButton text={t('g:button.submit')} variant="contained" size="medium" onClick={handleAdd} />
          </div>
        </div>
      </FormProvider>
    </ModalConfiguration>
  )
}

type GroupProps = { type: IVariantType; variants: IVariant[]; selected: IVariant[]; onChange: (selected: IVariant[]) => void }

// the variants or the packages, a missing one is added with the last tag
const VariantGroup = ({ type, variants, selected, onChange }: GroupProps) => {
  const { t } = useTranslation(['warehouse'])
  const { isAdmin } = useRoles()
  const [isAdding, setIsAdding] = useState(false)
  // many variants, but one package: picking another one takes the place of the old
  const withPicked = (variant: IVariant) => [...selected.filter((v) => type.code !== 'package' || v.variantTypeId !== type.variantTypeId), variant]

  const handleToggle = (variant: IVariant) =>
    onChange(
      selected.some((v) => v.variantId === variant.variantId) ? selected.filter((v) => v.variantId !== variant.variantId) : withPicked(variant),
    )

  return (
    <div className="flex flex-col gap-y-2">
      <FieldTitle text={type.name} />
      <div className="flex flex-wrap items-center gap-1.5">
        {variants.map((variant) => (
          <VariantTag
            key={variant.variantId}
            variant={variant}
            isOn={selected.some((v) => v.variantId === variant.variantId)}
            onToggle={handleToggle}
          />
        ))}
        {isAdmin && <Tag text={`+ ${t('warehouse:productModal.addVariant')}`} isOn={false} onClick={() => setIsAdding(true)} />}
      </div>
      {isAdding && <NewVariantModal type={type} onClose={() => setIsAdding(false)} onAdded={(created) => onChange(withPicked(created))} />}
    </div>
  )
}

/** The variants and the package of a product (0.33L, PB...), they are added to its name */
const VariantPicker = ({ selected, onChange }: { selected: IVariant[]; onChange: (selected: IVariant[]) => void }) => {
  const { data } = useVariantsQuery()

  return data?.types.map((type) => (
    <VariantGroup
      key={type.variantTypeId}
      type={type}
      variants={data.variants.filter((v) => v.variantTypeId === type.variantTypeId)}
      selected={selected}
      onChange={onChange}
    />
  ))
}

export default VariantPicker
