import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DocumentsView } from '@/components/documents/documents-view'

export const metadata: Metadata = {
  title: 'Documents',
  description:
    'Upload receipts and invoices, then search, filter and open processed documents in the DocAudit workspace.',
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<div className="h-full bg-background" aria-hidden="true" />}>
      <DocumentsView />
    </Suspense>
  )
}
