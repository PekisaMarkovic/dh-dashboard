import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import customToast from '@/src/components/core/toast/CustomToast'
import FeatureCard from '@/src/components/company/FeatureCard'
import InfoGridSkeleton from '@/src/components/skeleton/InfoGridSkeleton'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { STALE_TIMES } from '@/src/constatns/stale-times'
import { FeatureEnum } from '@/src/enum'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { IFeatureCatalogItem } from '@/src/interfaces'
import { useFeatureService } from '@/src/services/use-feature-service'

type GroupProps = {
  title: string
  features: IFeatureCatalogItem[]
  owned: Set<FeatureEnum>
  requiresOf: Map<FeatureEnum, FeatureEnum[]>
  sending: FeatureEnum | null
  onRequest: (code: FeatureEnum) => void
}

// everything that comes along with a feature, also through other features
const allRequired = (code: FeatureEnum, requiresOf: GroupProps['requiresOf']): FeatureEnum[] => [
  ...new Set((requiresOf.get(code) ?? []).flatMap((required) => [...allRequired(required, requiresOf), required])),
]

const FeatureGroup = ({ title, features, owned, requiresOf, sending, onRequest }: GroupProps) =>
  !!features.length && (
    <section className="flex flex-col gap-3">
      <Heading text={title} variant="3" size="base" weight="semibold" />
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => (
          <FeatureCard
            key={feature.code}
            feature={feature}
            extras={allRequired(feature.code, requiresOf).filter((code) => !owned.has(code))}
            isSending={sending === feature.code}
            onRequest={onRequest}
          />
        ))}
      </ul>
    </section>
  )

// every feature that is offered: what the company has, and asking for one it does not have
const CompanyFeatures = () => {
  const { t } = useTranslation(['company'])
  const showError = useErrorToast()
  const queryClient = useQueryClient()
  const { getCatalog, requestFeature } = useFeatureService()
  const [sending, setSending] = useState<FeatureEnum | null>(null)
  // a prefix of the key of the features, one invalidation reloads both
  const { data, isPending } = useQuery({
    queryKey: [...QUERY_KEYS.features, 'catalog'],
    queryFn: getCatalog,
    staleTime: STALE_TIMES.stock,
  })

  const handleRequest = async (code: FeatureEnum) => {
    setSending(code)

    try {
      await requestFeature(code)
      customToast.success(t('company:features.sent'))
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.features })
    } catch (error) {
      showError(error)
    } finally {
      setSending(null)
    }
  }

  if (isPending) return <InfoGridSkeleton items={8} />

  const features = data ?? []
  const active = features.filter((feature) => feature.isEnabled)
  const available = features.filter((feature) => !feature.isEnabled)
  const group = {
    owned: new Set(active.map((feature) => feature.code)),
    requiresOf: new Map(features.map((feature) => [feature.code, feature.requires])),
    sending,
    onRequest: handleRequest,
  }
  const percent = features.length ? Math.round((active.length / features.length) * 100) : 0

  return (
    <div className="mt-4 flex flex-col gap-8">
      <div className="flex flex-col gap-4 rounded-md bg-gradient-to-br from-black to-green-600 p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Paragraph text={t('company:features.title')} size="2xl" weight="semibold" color="white" className="text-2xl" />
            <Paragraph text={t(available.length ? 'company:features.subtitle' : 'company:features.allActive')} size="sm" color="white" />
          </div>
          <Paragraph text={t('company:features.count', { active: active.length, total: features.length })} size="sm" weight="medium" color="white" />
        </div>
        <div className="h-2 overflow-hidden rounded-button bg-white/20">
          <div className="h-full rounded-button bg-green-border transition-all" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <FeatureGroup {...group} title={t('company:features.available')} features={available} />
      <FeatureGroup {...group} title={t('company:features.yours')} features={active} />
    </div>
  )
}

export default CompanyFeatures
