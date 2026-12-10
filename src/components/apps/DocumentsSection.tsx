import { useRef, useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { FileText, Loader2, Trash2, Upload } from 'lucide-react'

import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  ALLOWED_DOCUMENT_EXTENSIONS,
  MAX_DOCUMENT_BYTES,
  MAX_DOCUMENTS,
} from '#/constants/assessment'
import { formatFileSize, toBase64 } from '#/lib/format'
import {
  deleteAppDocument,
  getAppDocument,
  uploadAppDocument,
} from '#/server/apps'
import type { DocumentMeta } from '#/types/apps'

interface DocumentsSectionProps {
  appId?: string
  documents: DocumentMeta[]
  editable: boolean
}

export function DocumentsSection({
  appId,
  documents,
  editable,
}: DocumentsSectionProps) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  const handleFiles = async (files: FileList | null) => {
    if (!files || !appId) return
    setError(undefined)
    setBusy(true)
    try {
      for (const file of Array.from(files)) {
        if (file.size > MAX_DOCUMENT_BYTES) {
          throw new Error(
            `${file.name} is larger than ${MAX_DOCUMENT_BYTES / 1024} KB. Please share a link to it instead.`,
          )
        }
        await uploadAppDocument({
          data: {
            appId,
            fileName: file.name,
            dataBase64: await toBase64(file),
          },
        })
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      await router.invalidate()
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleDelete = async (id: string) => {
    setError(undefined)
    try {
      await deleteAppDocument({ data: { id } })
      await router.invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not remove the file.')
    }
  }

  const handleDownload = async (id: string) => {
    setError(undefined)
    try {
      const { fileName, dataBase64 } = await getAppDocument({ data: { id } })
      const bytes = Uint8Array.from(atob(dataBase64), (c) => c.charCodeAt(0))
      const url = URL.createObjectURL(new Blob([bytes]))
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not download the file.')
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {documents.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No supporting documents uploaded.
        </p>
      )}
      <ul className="space-y-2">
        {documents.map((doc) => (
          <li
            key={doc.id}
            className="flex items-center justify-between gap-3 rounded-md border bg-background px-3 py-2 text-sm"
          >
            <button
              type="button"
              onClick={() => void handleDownload(doc.id)}
              className="flex min-w-0 items-center gap-2 text-left text-primary hover:underline"
            >
              <FileText className="size-4 shrink-0" />
              <span className="truncate">{doc.fileName}</span>
              <span className="shrink-0 text-muted-foreground">
                {formatFileSize(doc.size)}
              </span>
            </button>
            {editable && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Remove ${doc.fileName}`}
                onClick={() => void handleDelete(doc.id)}
              >
                <Trash2 />
              </Button>
            )}
          </li>
        ))}
      </ul>
      {editable &&
        (appId ? (
          <div>
            <input
              ref={inputRef}
              type="file"
              multiple
              hidden
              accept={ALLOWED_DOCUMENT_EXTENSIONS.map((e) => `.${e}`).join(',')}
              onChange={(e) => void handleFiles(e.target.files)}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy || documents.length >= MAX_DOCUMENTS}
              onClick={() => inputRef.current?.click()}
            >
              {busy ? <Loader2 className="animate-spin" /> : <Upload />}
              Upload documents
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">
              PDF, Word or image files, up to {MAX_DOCUMENT_BYTES / 1024} KB
              each and {MAX_DOCUMENTS} files in total. For larger documents,
              include a link in the purpose or third-party fields. Files must be
              Restricted / Sensitive Normal or lower.
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Save your draft first, then you can upload documents.
          </p>
        ))}
    </div>
  )
}
