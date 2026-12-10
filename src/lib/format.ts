const dateTimeFormat = new Intl.DateTimeFormat('en-SG', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Singapore',
})
const dateFormat = new Intl.DateTimeFormat('en-SG', {
  dateStyle: 'medium',
  timeZone: 'Asia/Singapore',
})

export const formatDateTime = (iso: string): string =>
  iso ? dateTimeFormat.format(new Date(iso)) : '-'

export const formatDate = (iso: string): string =>
  iso ? dateFormat.format(new Date(iso)) : '-'

export const formatFileSize = (bytes: number): string =>
  `${Math.max(1, Math.round(bytes / 1024))} KB`

export const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result.slice(result.indexOf(',') + 1))
    }
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.readAsDataURL(file)
  })
