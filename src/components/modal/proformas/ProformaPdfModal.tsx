import { useEffect, useState } from 'react'
import PdfViewer, { PdfError, PdfPreview } from '@/src/components/core/pdf/PdfViewer'
import Heading from '@/src/components/core/typography/Heading'
import { useTranslation } from 'react-i18next'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { printBlob } from '@/src/utils/files'
import { useProformaService } from '@/src/services/use-proforma-service'
import { useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { selectModal } from '@/src/state/shared/modal'

// the PDF of a proforma, shown inside the page (no iframe)
const ProformaPdfModal = () => {
  const { t } = useTranslation('g')
  const { data } = useAppSelector(selectModal)
  const { proformaId, number } = data as { proformaId: number; number: string }
  const { getProformaPdf } = useProformaService()
  const showError = useErrorToast()
  const [blob, setBlob] = useState<Blob | null>(null)
  const [preview, setPreview] = useState<PdfPreview | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let url: string | undefined
    let closed = false

    getProformaPdf(proformaId)
      .then((blob) => {
        if (closed) return
        url = URL.createObjectURL(blob)
        setBlob(blob)
        setPreview({ url, type: blob.type })
      })
      .catch(() => !closed && setFailed(true))

    return () => {
      closed = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [proformaId, getProformaPdf])

  return (
    <div className="w-[720px] max-w-full">
      <div className="flex h-8 items-center">
        <Heading text={`${number}.pdf`} variant="2" size="base" color="black" />
      </div>
      {preview ? (
        <div className="clear-both mt-2 h-[calc(90vh-5.5rem)]">
          <PdfViewer key={preview.url} preview={preview} filename={`${number}.pdf`} onPrint={() => blob && printBlob(blob).catch(showError)} />
        </div>
      ) : failed ? (
        <PdfError text={t('pdf.previewFailed')} />
      ) : null}
    </div>
  )
}

export default ProformaPdfModal
