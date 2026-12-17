import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react'
import { FieldValues, FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import MainButton from '@/src/components/core/buttons/MainButton'
import SingleSelect from '@/src/components/core/select/SingleSelect'
import customToast from '@/src/components/core/toast/CustomToast'
import ErrorMessage from '@/src/components/core/typography/ErrorMessage'
import FieldTitle from '@/src/components/core/typography/FieldTitle'
import Heading from '@/src/components/core/typography/Heading'
import Paragraph from '@/src/components/core/typography/Paragraph'
import UploadIcon from '@/src/components/purchase-import/UploadIcon'
import { ModalEnums } from '@/src/enum'
import { useRefreshData } from '@/src/hooks/queries/use-refresh-data'
import { useWarehousesQuery } from '@/src/hooks/queries/use-warehouse-queries'
import { useErrorToast } from '@/src/hooks/use-error-toast'
import { IWarehouse, SelectOption } from '@/src/interfaces'
import { usePurchaseImportService } from '@/src/services/use-purchase-import-service'
import { useAppDispatch } from '@/src/state/redux-hooks/reduxHooks'
import { openModal } from '@/src/state/shared/modal'
import { shrinkImage } from '@/src/utils/image'

const NO_WAREHOUSES: IWarehouse[] = []
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
const ACCEPTED_FILES = ACCEPTED_TYPES.join(',')
const DOCUMENT_MAX_MB = 5

const toOption = (w: IWarehouse): SelectOption => ({ id: String(w.warehouseId), name: w.name, value: String(w.warehouseId) })

// the warehouse and the document; the document is read and opens in a window to be checked
const PurchaseUploadModal = () => {
  const { t } = useTranslation(['purchase', 'g'])
  const dispatch = useAppDispatch()
  const showError = useErrorToast()
  const { parse } = usePurchaseImportService()
  const { afterPurchaseImport } = useRefreshData()
  const fileInput = useRef<HTMLInputElement>(null)
  const warehouses = useWarehousesQuery().data ?? NO_WAREHOUSES
  const methods = useForm<FieldValues>()
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [isBusy, setIsBusy] = useState(false)

  // the default warehouse is picked at the start
  useEffect(() => {
    if (warehouses.length && !methods.getValues('warehouse')?.value) {
      methods.setValue('warehouse', toOption(warehouses.find((w) => w.isDefault) ?? warehouses[0]))
    }
  }, [warehouses])

  const handleChooseFile = useCallback(() => fileInput.current?.click(), [])
  const handleRemoveFile = useCallback(() => setFile(null), [])

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]
    // the same document can be chosen again
    e.target.value = ''

    if (!picked) return

    if (!ACCEPTED_TYPES.includes(picked.type)) {
      setFileError(t('purchase:wrongType'))

      return
    }

    setFileError('')
    setFile(picked)
  }

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    const warehouseId = Number(values.warehouse?.value)

    if (!file) {
      setFileError(t('purchase:fileRequired'))

      return
    }

    if (!warehouseId) return

    setIsBusy(true)

    try {
      const shrunk = await shrinkImage(file)

      // the same limit as the api, so a big PDF is stopped here and not after the upload
      if (shrunk.size > DOCUMENT_MAX_MB * 1024 * 1024) {
        customToast.error(t('purchase:tooBig', { maxMb: DOCUMENT_MAX_MB }))

        return
      }

      const result = await parse(warehouseId, shrunk)
      dispatch(openModal({ modal: ModalEnums.PURCHASE_IMPORT, data: { purchaseImportId: result.purchaseImportId } }))
    } catch (error) {
      showError(error)
    } finally {
      // the history shows every upload, also the ones that failed
      await afterPurchaseImport()
      setIsBusy(false)
    }
  }

  return (
    <FormProvider {...methods}>
      <div className="w-[480px] max-w-full">
        <Heading text={t('purchase:upload')} variant="2" size="base" color="grey" />
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-4 mt-6">
          <SingleSelect
            isRequired
            name="warehouse"
            label={t('purchase:warehouse')}
            placeholder={t('purchase:warehousePlh')}
            options={warehouses.map(toOption)}
          />

          {/* laid out the same as the image of a product */}
          <div className="flex flex-col gap-y-2">
            <FieldTitle text={t('purchase:file')} />
            <div className="flex items-start gap-x-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                <UploadIcon />
              </div>
              <div className="flex min-w-0 flex-col gap-y-2">
                <div className="flex gap-x-2">
                  <MainButton
                    text={file ? t('purchase:changeFile') : t('purchase:chooseFile')}
                    variant="outlined"
                    size="small"
                    onClick={handleChooseFile}
                  />
                  {file && <MainButton text={t('purchase:removeFile')} variant="outlined" size="small" onClick={handleRemoveFile} />}
                </div>
                {file && <Paragraph text={file.name} size="sm" color="black" className="break-all" />}
                <Paragraph text={t('purchase:formats')} color="dark-grey" />
                {fileError && <ErrorMessage message={fileError} />}
              </div>
            </div>
            <input ref={fileInput} type="file" accept={ACCEPTED_FILES} onChange={handleFile} className="hidden" />
          </div>

          {isBusy && <Paragraph text={t('purchase:reading', { name: file?.name })} size="sm" color="grey" className="text-center break-all" />}
          <div className="flex justify-center">
            <MainButton text={t('g:button.submit')} variant="contained" size="medium" htmlType="submit" disabled={isBusy} />
          </div>
        </form>
      </div>
    </FormProvider>
  )
}

export default PurchaseUploadModal
