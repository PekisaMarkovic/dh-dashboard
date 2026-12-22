import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import MainLink from '@/src/components/core/buttons/MainLink'
import MainButton from '@/src/components/core/buttons/MainButton'
import customToast from '@/src/components/core/toast/CustomToast'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import Skeleton from '@/src/components/skeleton/Skeleton'
import TableSkeleton from '@/src/components/skeleton/TableSkeleton'
import PurchaseImportLineRow, { COLUMNS, Row } from '@/src/components/purchase-import/PurchaseImportLineRow'
import PurchaseImportStatusPill from '@/src/components/purchase-import/PurchaseImportStatusPill'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { usePurchaseImportQuery } from '@/src/hooks/queries/use-purchase-import-queries'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { SelectOption } from '@/src/interfaces'
import { PurchaseImportDetail, usePurchaseImportService } from '@/src/services/use-purchase-import-service'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { removeModal, selectModal } from '@/src/state/shared/modal'
import { formatDate } from '@/src/utils/date'

const toOption = (product: { productId: number; name: string }): SelectOption => ({
  id: String(product.productId),
  name: product.name,
  value: String(product.productId),
})

// the lines the AI read: the matched product is already chosen, the user changes what is wrong and adds the rest to the stock.
// A document can be opened again later to add the lines that were left out.
const PurchaseImportModal = () => {
  const { t } = useTranslation(['purchase', 'g'])
  const dispatch = useAppDispatch()
  const showError = useErrorToast()
  const { apply, retry } = usePurchaseImportService()
  const { afterPurchaseImport } = useRefreshData()
  const { data } = useAppSelector(selectModal)
  const purchaseImportId = (data as { purchaseImportId: number } | null)?.purchaseImportId
  const { data: detail, isError } = usePurchaseImportQuery(purchaseImportId)
  const [rows, setRows] = useState<Row[]>([])
  const [isBusy, setIsBusy] = useState(false)

  // the message about the error comes from the cache, the window is of no use then
  useEffect(() => {
    if (isError) dispatch(removeModal())
  }, [isError])

  // the lines come from the api, again after every change, so the added ones become fixed
  useEffect(() => {
    if (detail) setRows(toRows(detail))
  }, [detail])

  const handleClose = useCallback(() => dispatch(removeModal()), [dispatch])
  const updateRow = useCallback(
    (id: number, change: Partial<Row>) => setRows((current) => current.map((r) => (r.id === id ? { ...r, ...change } : r))),
    [],
  )

  // only the lines with a product and a quantity are added
  const items = useMemo(
    () =>
      rows.flatMap((r) => {
        const quantity = Math.trunc(Number(r.quantity))

        return !r.isAdded && !r.skip && r.product && quantity > 0
          ? [{ purchaseImportItemId: r.id, productId: Number(r.product.value), quantity }]
          : []
      }),
    [rows],
  )
  const isEverythingAdded = rows.length > 0 && rows.every((r) => r.isAdded)

  // the failed document is read again, the window shows the result (also when it fails again)
  const handleRetry = useCallback(async () => {
    if (!detail) return
    setIsBusy(true)

    try {
      await retry(detail.purchaseImportId)
    } catch (error) {
      showError(error)
    } finally {
      await afterPurchaseImport()
      setIsBusy(false)
    }
  }, [detail, retry, afterPurchaseImport, showError])

  const handleApply = useCallback(async () => {
    if (!detail || !items.length) return
    setIsBusy(true)

    try {
      await apply(detail.purchaseImportId, items)
      await afterPurchaseImport()
      customToast.success(t('purchase:modal.added_toast', { count: items.length }))

      // nothing is left to add, so the window is of no use any more
      if (rows.filter((r) => !r.isAdded).length === items.length) handleClose()
    } catch (error) {
      showError(error)
    } finally {
      setIsBusy(false)
    }
  }, [detail, items, apply, afterPurchaseImport, t, rows, handleClose, showError])

  if (!detail) {
    return (
      <div className="w-[760px] max-w-full">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-4 w-96 max-w-full mt-3" />
        <div className="mt-6">
          <TableSkeleton columns={[2, 2, 1]} rows={4} />
        </div>
      </div>
    )
  }

  const appliedCount = detail.items.filter((i) => i.appliedProductId !== null).length
  const productOptions = detail.products.map(toOption)

  return (
    <div className="w-[760px] max-w-full">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <Heading text={detail.title || detail.fileName} variant="2" size="base" color="black" className="break-words" />
          <Paragraph
            text={t('purchase:modal.subtitle', { warehouse: detail.warehouseName, user: detail.userName, date: formatDate(detail.createdAt) })}
            size="sm"
            color="grey"
            className="mt-1"
          />
        </div>
        <PurchaseImportStatusPill status={detail.status} linesCount={detail.items.length} appliedCount={appliedCount} />
      </div>

      {detail.status === 'failed' && <Paragraph text={detail.errorMessage || t('purchase:modal.failed')} size="sm" color="red" className="mt-6 min-w-0 break-words" />}

      {detail.status === 'failed' && detail.fileUrl && (
        <div className="mt-3 flex flex-col gap-3">
          {/* the picture the AI could not read, click to see it in full size */}
          {detail.mimeType.startsWith('image/') && (
            <a href={detail.fileUrl} target="_blank" rel="noopener noreferrer" title={t('purchase:modal.openFile')} className="block">
              <img
                src={detail.fileUrl}
                alt={detail.fileName}
                className="max-h-80 w-full object-contain rounded-sm border-1 border-light-grey-alt border-solid bg-light-grey-alt"
              />
            </a>
          )}
          <div className="flex flex-wrap gap-3">
            <MainButton text={t('purchase:modal.retry')} variant="contained" size="medium" disabled={isBusy} onClick={handleRetry} />
            <MainLink href={detail.fileUrl} target="_blank" text={t('purchase:modal.openFile')} variant="outlined" size="medium" />
          </div>
        </div>
      )}

      {detail.status !== 'failed' && !detail.items.length && <Paragraph text={t('purchase:modal.nothingFound')} size="sm" className="mt-6" />}

      {rows.length > 0 && (
        <div className="mt-6">
          <div className={`hidden md:grid ${COLUMNS} gap-x-4 px-1 pb-2 border-b-1 border-b-light-grey-alt border-solid`}>
            <Heading text={t('purchase:modal.onDocument')} variant="2" size="sm" color="grey" weight="medium" />
            <Heading text={t('purchase:modal.product')} variant="2" size="sm" color="grey" weight="medium" />
            <Heading text={t('purchase:modal.quantity')} variant="2" size="sm" color="grey" weight="medium" />
            <span />
          </div>

          {/* the window scrolls, not the list: an open list of products must not be cut off by the edge of the list */}
          {rows.map((row) => (
            <PurchaseImportLineRow key={`${row.id}-${detail.items.length}-${row.isAdded}`} row={row} options={productOptions} onChange={updateRow} />
          ))}
        </div>
      )}

      {/* stays at the bottom of the window while a long document is scrolled */}
      <div className="sticky bottom-0 bg-white flex flex-wrap items-center justify-between gap-3 pt-4 mt-2">
        <Paragraph
          text={isEverythingAdded ? t('purchase:modal.allAdded') : t('purchase:modal.ready', { count: items.length })}
          size="sm"
          color="grey"
        />

        <div className="flex flex-wrap justify-end gap-3">
          <MainButton text={t('purchase:modal.close')} variant="outlined" size="medium" onClick={handleClose} />
          {!isEverythingAdded && detail.status !== 'failed' && (
            <MainButton
              text={t('purchase:modal.apply', { count: items.length })}
              variant="contained"
              size="medium"
              onClick={handleApply}
              disabled={isBusy}
              isInactive={!items.length}
            />
          )}
        </div>
      </div>
    </div>
  )
}

const toRows = (detail: PurchaseImportDetail): Row[] =>
  detail.items.map((item) => {
    const isAdded = item.appliedProductId !== null
    const product = detail.products.find((d) => d.productId === (item.appliedProductId ?? item.suggestedProductId))

    return {
      id: item.purchaseImportItemId,
      name: item.name,
      baseName: item.baseName,
      size: item.size,
      package: item.package,
      quantity: String(item.appliedQuantity ?? item.quantity),
      product: product ? toOption(product) : null,
      skip: false,
      isAdded,
    }
  })

export default PurchaseImportModal
