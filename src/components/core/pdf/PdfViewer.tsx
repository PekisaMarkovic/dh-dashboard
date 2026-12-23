import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import IconButton from '@/src/components/core/buttons/IconButton'
import LineIcon from '@/src/components/core/icons/LineIcon'
import { ICONS } from '@/src/components/core/icons/paths'

export type PdfPreview = { url: string; type: string }

type Props = {
  // a blob object URL: the caller creates and revokes it
  preview: PdfPreview
  filename: string
  // when given, the toolbar gets a print button
  onPrint?: () => void
}

const ZOOM_MIN = 50
const ZOOM_MAX = 300
const ZOOM_STEP = 25
const MAX_PIXELS = 12_000_000
const MAX_SIDE = 8192

const isImage = ({ url, type }: PdfPreview, filename: string) => type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(filename || url)

export const PdfError = ({ text }: { text: string }) => (
  <p role="alert" className="rounded-lg bg-red/5 p-2.5 text-xs text-red">
    {text}
  </p>
)

const Spinner = () => <div className="h-8 w-8 animate-spin rounded-full border-2 border-solid border-light-grey-alt border-t-green" />

type PageProps = { pdf: PDFDocumentProxy; page: number; onError: () => void }

// one page on a canvas; sharp for the screen's pixel density, but never more than the browser can hold
const PdfPage = ({ pdf, page, onError }: PageProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    let render: RenderTask | undefined
    let timer: number | undefined
    let first = true

    const draw = async () => {
      try {
        const pdfPage = await pdf.getPage(page)
        if (cancelled) return

        const base = pdfPage.getViewport({ scale: 1 })
        const width = canvas.clientWidth || base.width
        const scale = Math.min(
          (width * window.devicePixelRatio) / base.width,
          Math.sqrt(MAX_PIXELS / (base.width * base.height)),
          MAX_SIDE / Math.max(base.width, base.height),
        )
        const viewport = pdfPage.getViewport({ scale })

        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        render?.cancel()
        render = pdfPage.render({ canvas, viewport })
        await render.promise
      } catch (error) {
        if ((error as Error)?.name === 'RenderingCancelledException' || cancelled) return
        onError()
      }
    }

    const observer = new ResizeObserver(() => {
      // the first paint is at once, a resize (zoom, window) waits until it stops
      window.clearTimeout(timer)
      if (first) {
        first = false
        void draw()
      } else {
        timer = window.setTimeout(() => void draw(), 100)
      }
    })

    observer.observe(canvas)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      observer.disconnect()
      render?.cancel()
    }
  }, [pdf, page, onError])

  return <canvas ref={canvasRef} className="block h-auto w-full" />
}

const PdfViewer = ({ preview, filename, onPrint }: Props) => {
  const { t } = useTranslation('g')
  const image = isImage(preview, filename)
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(100)
  const [failed, setFailed] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (image) return

    let closed = false
    let task: { destroy: () => Promise<void> } | undefined

    const load = async () => {
      try {
        const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')])
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default
        const loading = pdfjs.getDocument({ url: preview.url })
        task = loading
        const doc = await loading.promise
        if (!closed) setPdf(doc)
      } catch {
        if (!closed) setFailed(true)
      }
    }

    void load()

    return () => {
      closed = true
      void task?.destroy()
    }
  }, [image, preview.url])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [page])

  const numPages = pdf?.numPages ?? 1
  const showToolbar = !failed && (image || pdf)

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border-1 border-solid border-light-grey-alt">
      {showToolbar && (
        <div className="flex items-center gap-2 border-b-1 border-b-light-grey-alt border-solid px-3 py-2">
          {!image && (
            <>
              <IconButton label={t('pdf.previousPage')} icon={ICONS.left} disabled={page <= 1} onClick={() => setPage(page - 1)} />
              <span className="text-sm tabular-nums">
                {page} / {numPages}
              </span>
              <IconButton label={t('pdf.nextPage')} icon={ICONS.right} disabled={page >= numPages} onClick={() => setPage(page + 1)} />
            </>
          )}
          <div className="ml-auto flex items-center gap-2">
            {onPrint && <IconButton label={t('pdf.print')} icon={ICONS.print} onClick={onPrint} />}
            <a
              href={preview.url}
              download={filename}
              aria-label={t('pdf.download')}
              title={t('pdf.download')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-1 border-solid border-light-grey-alt bg-white text-grey-secondary transition-colors hover:border-green hover:text-green"
            >
              <LineIcon d={ICONS.download} />
            </a>
            <IconButton label={t('pdf.zoomOut')} icon={ICONS.minus} disabled={zoom <= ZOOM_MIN} onClick={() => setZoom(zoom - ZOOM_STEP)} />
            <IconButton label={t('pdf.zoomIn')} icon={ICONS.plus} disabled={zoom >= ZOOM_MAX} onClick={() => setZoom(zoom + ZOOM_STEP)} />
            <IconButton label={t('pdf.fitWidth')} icon={ICONS.fit} disabled={zoom === 100} onClick={() => setZoom(100)} />
          </div>
        </div>
      )}

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-auto bg-light-grey-in-active p-3 [overscroll-behavior:contain] [scrollbar-gutter:stable]"
      >
        {failed ? (
          <PdfError text={t('pdf.previewFailed')} />
        ) : image ? (
          <div className="mx-auto bg-white shadow-sm" style={{ width: `${zoom}%` }}>
            <img src={preview.url} alt={filename} className="block h-auto w-full" onError={() => setFailed(true)} />
          </div>
        ) : pdf ? (
          <div className="mx-auto bg-white shadow-sm" style={{ width: `${zoom}%` }}>
            <PdfPage key={page} pdf={pdf} page={page} onError={() => setFailed(true)} />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        )}
      </div>
    </div>
  )
}

export default PdfViewer
