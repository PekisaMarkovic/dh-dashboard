/**
 * Saves a blob (e.g. a PDF from the api) as a file in the browser
 */
export const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

/**
 * Opens the print dialog for a PDF blob, without leaving the page.
 * The PDF is loaded in a hidden frame and that frame is printed.
 * With Chrome started with --kiosk-printing the dialog is skipped and it goes straight to the default printer.
 */
export const printBlob = (blob: Blob) =>
  new Promise<void>((resolve, reject) => {
    const url = window.URL.createObjectURL(blob)
    const frame = document.createElement('iframe')

    const cleanup = () => {
      frame.remove()
      window.URL.revokeObjectURL(url)
    }

    frame.style.position = 'fixed'
    frame.style.right = '0'
    frame.style.bottom = '0'
    frame.style.width = '0'
    frame.style.height = '0'
    frame.style.border = '0'

    frame.onload = () => {
      try {
        frame.contentWindow?.focus()
        frame.contentWindow?.print()
        resolve()
      } catch (error) {
        reject(error)
      } finally {
        // the print dialog keeps the document it needs, the frame can go a bit later
        window.setTimeout(cleanup, 60_000)
      }
    }

    frame.src = url
    document.body.appendChild(frame)
  })

/**
 * A size in bytes as people read it: 840 B, 35.2 KB, 1.4 MB
 */
export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
