import { useTranslation } from 'react-i18next'
import ImageUploadCard from '@/src/components/core/image/ImageUploadCard'
import { QUERY_KEYS } from '@/src/constatns/query-keys'
import { ICompany } from '@/src/interfaces'
import { useCompanyService } from '@/src/services/use-company-service'
import { queryClient } from '@/src/state/query-client'
import { extractFirstLetters } from '@/src/utils/string'

// the logo of the company, it is shown in the menu and in the tab of the browser
const CompanyLogo = ({ company }: { company: ICompany }) => {
  const { t } = useTranslation(['company'])
  const { uploadLogo, deleteLogo } = useCompanyService()
  const url = company.logoImage?.url
  const save = (updated: ICompany) => queryClient.setQueryData([...QUERY_KEYS.company, company.companyId], updated)

  return (
    <ImageUploadCard
      preview={
        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-sm border-1 border-solid border-lighy-grey">
          {url ? (
            <img src={url} alt={company.name} className="h-full w-full object-contain" />
          ) : (
            <span className="font-poppins text-3xl font-extrabold text-black">{extractFirstLetters(company.name).slice(0, 3)}</span>
          )}
        </div>
      }
      title={t('company:logo.title')}
      subtitle={t('company:logo.subtitle')}
      hasImage={!!url}
      upload={async (file) => {
        save(await uploadLogo(company.companyId, file))
      }}
      remove={async () => {
        save(await deleteLogo(company.companyId))
      }}
      uploadedText={t('company:logo.uploaded')}
      removedText={t('company:logo.removed')}
    />
  )
}

export default CompanyLogo
