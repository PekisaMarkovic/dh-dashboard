import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import LineIcon from '@/src/components/core/icons/LineIcon'
import { ICONS } from '@/src/components/core/icons/paths'
import Badge from '@/src/components/core/indicators/Badge'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { FeatureEnum } from '@/src/enum'
import NavigationIcons, { NavigationIconType } from '@/src/icons/navigation'
import { IFeatureCatalogItem } from '@/src/interfaces'

// the same icons as in the menu
const FEATURE_ICONS: Record<FeatureEnum, NavigationIconType> = {
  [FeatureEnum.WAREHOUSES]: 'Warehouse',
  [FeatureEnum.CATEGORIES]: 'Category',
  [FeatureEnum.PRODUCTS]: 'Product',
  [FeatureEnum.DRINKS]: 'Product',
  [FeatureEnum.PROFORMAS]: 'Proforma',
  [FeatureEnum.PACKAGING]: 'Packaging',
  [FeatureEnum.PURCHASE_IMPORT]: 'Import',
  [FeatureEnum.WEBSITE]: 'Website',
  [FeatureEnum.ORDERS]: 'Order',
  [FeatureEnum.PROFORMA_PDF]: 'Proforma',
}

type Props = {
  feature: IFeatureCatalogItem
  // what comes along that the company does not have yet
  extras: FeatureEnum[]
  isSending: boolean
  onRequest: (code: FeatureEnum) => void
}

/** One feature: what the company has is calm, what it can buy shows what it gets and a button to ask for it */
const FeatureCard = ({ feature: { code, isEnabled, isRequested }, extras, isSending, onRequest }: Props) => {
  const { t } = useTranslation(['company'])
  const handleRequest = () => onRequest(code)
  const highlights = t(`company:features.highlights.${code}`, { returnObjects: true }) as string[]

  return (
    <li
      className={`flex flex-col gap-4 rounded-md border-1 border-solid bg-white p-5 transition-all ${
        isEnabled ? 'border-lighy-grey' : 'border-green-border hover:-translate-y-0.5 hover:shadow-drop-down'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md [&_path]:fill-current ${
            isEnabled ? 'bg-green-transparent text-green' : 'bg-green text-white'
          }`}
        >
          <NavigationIcons type={FEATURE_ICONS[code]} />
        </span>
        {isEnabled && <Badge text={t('company:features.active')} tone="green" />}
        {!isEnabled && isRequested && <Badge text={t('company:features.requested')} tone="orange" />}
      </div>

      <div className="flex flex-col gap-1.5">
        <Heading text={t(`company:features.names.${code}`)} variant="3" size="base" weight="semibold" />
        <Paragraph text={t(`company:features.descriptions.${code}`)} size="sm" color="dark-grey" />
      </div>

      <ul className="flex flex-col gap-2">
        {highlights.map((highlight) => (
          <li key={highlight} className="flex items-start gap-2 text-green">
            <LineIcon d={ICONS.check} className="mt-0.5 h-4 w-4" />
            <Paragraph text={highlight} size="sm" color="black" />
          </li>
        ))}
      </ul>

      {!isEnabled && (
        <div className="mt-auto flex flex-col gap-3 pt-2">
          {!!extras.length && (
            <Paragraph
              text={t('company:features.includes', { names: extras.map((extra) => t(`company:features.names.${extra}`)).join(', ') })}
              size="xs"
              color="dark-grey"
            />
          )}
          {isRequested ? (
            <Paragraph text={t('company:features.requestedHint')} size="sm" color="dark-orange" />
          ) : (
            <MainButton text={t('company:features.upgrade')} variant="contained" size="full" disabled={isSending} onClick={handleRequest} />
          )}
        </div>
      )}
    </li>
  )
}

export default FeatureCard
