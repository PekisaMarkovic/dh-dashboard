import { ChangeEvent, ReactNode, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import customToast from '@/src/components/core/toast/CustomToast'
import ErrorMessage from '@/src/components/core/typography/ErrorMessage'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import { useErrorToast } from '@/src/hooks/use-error-toast'

// the same numbers as the api (storage.constants.ts)
const IMAGE_MAX_MB = 5
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

type Props = {
  // the picture, or what stands for it while there is none
  preview: ReactNode
  title: string
  subtitle?: string
  hasImage: boolean
  upload: (file: File) => Promise<void>
  remove: () => Promise<void>
  uploadedText: string
  removedText: string
}

// a picture with its name, it is saved the moment it is picked (it is always optional)
const ImageUploadCard = ({ preview, title, subtitle, hasImage, upload, remove, uploadedText, removedText }: Props) => {
  const { t } = useTranslation(['user'])
  const showError = useErrorToast()
  const input = useRef<HTMLInputElement>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (action: () => Promise<void>, doneText: string) => {
    setIsBusy(true)

    try {
      await action()
      customToast.success(doneText)
    } catch (e) {
      showError(e)
    } finally {
      setIsBusy(false)
    }
  }

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!IMAGE_ACCEPT.split(',').includes(file.type)) return setError(t('user:image.notImage'))
    if (file.size > IMAGE_MAX_MB * 1024 * 1024) return setError(t('user:image.tooBig', { maxMb: IMAGE_MAX_MB }))

    setError('')
    void run(() => upload(file), uploadedText)
  }

  return (
    <div className="flex flex-col items-center gap-y-3 bg-white rounded-sm border-1 border-light-grey-alt border-solid px-4 py-6 sm:flex-row sm:items-center sm:gap-x-6 sm:px-6">
      {preview}
      <div className="flex flex-col items-center gap-y-3 min-w-0 sm:items-start">
        <div className="flex flex-col items-center gap-y-1 min-w-0 sm:items-start">
          <Heading variant="2" text={title} size="xl" color="black" />
          {subtitle && <Paragraph text={subtitle} size="sm" color="grey" className="truncate max-w-full" />}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <MainButton
            text={hasImage ? t('user:image.change') : t('user:image.choose')}
            variant="outlined"
            size="small"
            disabled={isBusy}
            onClick={() => input.current?.click()}
          />
          {hasImage && (
            <MainButton text={t('user:image.remove')} variant="outlined" size="small" disabled={isBusy} onClick={() => run(remove, removedText)} />
          )}
        </div>
        <Paragraph text={t('user:image.hint', { maxMb: IMAGE_MAX_MB })} color="dark-grey" className="text-center sm:text-left" />
        {error && <ErrorMessage message={error} />}
      </div>
      <input ref={input} type="file" accept={IMAGE_ACCEPT} onChange={handleFile} className="hidden" />
    </div>
  )
}

export default ImageUploadCard
