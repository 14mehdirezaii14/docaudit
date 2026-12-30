'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { PageHeader } from '@/components/page-header'
import { loadDocuments, saveDocuments } from '@/lib/document-store'
import { getDerivedStatus } from '@/lib/invoice-utils'
import {
  MAX_UPLOAD_BYTES,
  createInvoiceFromUpload,
  isAcceptedUpload,
} from '@/lib/mock-upload'
import type { Invoice } from '@/types/invoice'
import { DocumentLibrary } from './document-list'
import { UploadDropzone, type UploadTask } from './upload-dropzone'

const EXTRACT_DELAY_MS = 1100
const VERIFY_DELAY_MS = 2200

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export function DocumentsView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const highlightUpload = searchParams.get('focus') === 'upload'

  const [documents, setDocuments] = useState<Invoice[]>(() => loadDocuments())
  const [queue, setQueue] = useState<UploadTask[]>([])
  const taskTimers = useRef<Set<number>>(new Set())
  const mounted = useRef(true)
  const sequence = useRef(0)

  useEffect(() => {
    saveDocuments(documents)
  }, [documents])

  useEffect(() => {
    mounted.current = true
    const timers = taskTimers.current
    return () => {
      mounted.current = false
      timers.forEach((timer) => window.clearInterval(timer))
      timers.clear()
    }
  }, [])

  const runTask = useCallback(async (file: File) => {
    sequence.current += 1
    const taskId = `up-${Date.now().toString(36)}-${sequence.current}`
    const sizeKb = Math.max(1, Math.round(file.size / 1024))

    setQueue((previous) => [
      ...previous,
      { id: taskId, name: file.name, sizeKb, progress: 0, phase: 'uploading' },
    ])

    await new Promise<void>((resolve) => {
      let progress = 0
      const timer = window.setInterval(() => {
        progress = Math.min(100, progress + 8 + Math.round(Math.random() * 10))
        if (mounted.current) {
          setQueue((previous) =>
            previous.map((task) => (task.id === taskId ? { ...task, progress } : task)),
          )
        }
        if (progress >= 100) {
          window.clearInterval(timer)
          taskTimers.current.delete(timer)
          resolve()
        }
      }, 110)
      taskTimers.current.add(timer)
    })
    if (!mounted.current) return

    setQueue((previous) =>
      previous.map((task) =>
        task.id === taskId ? { ...task, phase: 'extracting', progress: 100 } : task,
      ),
    )
    await sleep(EXTRACT_DELAY_MS)
    if (!mounted.current) return

    const invoice = createInvoiceFromUpload(file.name, sizeKb)
    setDocuments((previous) => [invoice, ...previous])
    setQueue((previous) => previous.filter((task) => task.id !== taskId))

    await sleep(VERIFY_DELAY_MS)
    if (!mounted.current) return

    setDocuments((previous) =>
      previous.map((document) => {
        if (document.id !== invoice.id) return document
        const promoted: Invoice = { ...document, status: 'verified' }
        return { ...promoted, status: getDerivedStatus(promoted) }
      }),
    )
    toast.success(`${invoice.merchant.value} extracted`, {
      description: `${invoice.invoiceNumber.value} · ready to audit in the workspace`,
    })
  }, [])

  const handleFiles = useCallback(
    (files: File[]) => {
      for (const file of files) {
        if (file.size > MAX_UPLOAD_BYTES) {
          toast.error(`${file.name} is larger than 10 MB`)
          continue
        }
        if (!isAcceptedUpload(file)) {
          toast.error(`${file.name} is not a PDF, PNG or JPG`)
          continue
        }
        void runTask(file)
      }
    },
    [runTask],
  )

  const openDocument = useCallback(
    (id: string) => {
      router.push(`/?doc=${encodeURIComponent(id)}`)
    },
    [router],
  )

  return (
    <div className="scroll-thin h-full overflow-y-auto">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <PageHeader
          eyebrow="Documents"
          title="Receipts & invoices library"
          description="Every processed document lives here with its extraction confidence and reconciliation status. Upload a scan or open any record to audit it in the workspace."
        >
          <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 font-mono text-[10.5px] text-muted-foreground sm:inline-flex">
            {documents.length} documents · 1 pipeline
          </span>
        </PageHeader>

        <UploadDropzone queue={queue} highlight={highlightUpload} onFiles={handleFiles} />

        <DocumentLibrary documents={documents} onOpen={openDocument} />
      </div>
    </div>
  )
}
