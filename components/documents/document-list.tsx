'use client'

import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  ChevronRight,
  FileImage,
  FileText,
  LayoutGrid,
  List,
  Search,
  TriangleAlert,
} from 'lucide-react'
import { DocumentStatusPill } from '@/components/status-pill'
import { formatCurrency, formatDate } from '@/lib/format'
import { getDerivedStatus, getDocumentConfidence } from '@/lib/invoice-utils'
import { cn } from '@/lib/utils'
import type { DocumentStatus, Invoice } from '@/types/invoice'

type StatusFilter = 'all' | DocumentStatus
type ViewMode = 'table' | 'grid'

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'verified', label: 'Verified' },
  { value: 'math-mismatch', label: 'Math Mismatch' },
  { value: 'processing', label: 'Processing' },
]

function FormatIcon({ invoice }: { invoice: Invoice }) {
  const Icon = invoice.format === 'pdf' ? FileText : FileImage
  return <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
}

function confidenceLabel(invoice: Invoice, status: DocumentStatus): string {
  if (status === 'processing') return '—'
  return `${(getDocumentConfidence(invoice) * 100).toFixed(1)}%`
}

function ConfidenceMeter({ invoice, status }: { invoice: Invoice; status: DocumentStatus }) {
  if (status === 'processing') {
    return <span className="text-muted-foreground">—</span>
  }
  const confidence = getDocumentConfidence(invoice)
  const percent = Math.round(confidence * 100)
  return (
    <div className="flex items-center justify-end gap-2">
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="w-11 text-right">{confidenceLabel(invoice, status)}</span>
    </div>
  )
}

interface DocumentLibraryProps {
  documents: Invoice[]
  onOpen: (id: string) => void
}

export function DocumentLibrary({ documents, onOpen }: DocumentLibraryProps) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [view, setView] = useState<ViewMode>('table')

  const counts = useMemo(() => {
    const map = new Map<StatusFilter, number>([['all', documents.length]])
    for (const invoice of documents) {
      const status = getDerivedStatus(invoice)
      map.set(status, (map.get(status) ?? 0) + 1)
    }
    return map
  }, [documents])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return [...documents]
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
      .filter((invoice) => {
        const status = getDerivedStatus(invoice)
        if (statusFilter !== 'all' && status !== statusFilter) return false
        if (!needle) return true
        return (
          invoice.merchant.value.toLowerCase().includes(needle) ||
          invoice.fileName.toLowerCase().includes(needle) ||
          invoice.invoiceNumber.value.toLowerCase().includes(needle)
        )
      })
  }, [documents, statusFilter, query])

  return (
    <section
      aria-label="Document library"
      className="overflow-hidden rounded-xl border border-border bg-card"
    >
      <header className="flex flex-col gap-4 border-b border-border p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Library</p>
            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">
              Processed documents
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="document-search" className="sr-only">
                Search documents
              </label>
              <input
                id="document-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search merchant, file, number…"
                className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-8 text-[13px] outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-[250px]"
              />
            </div>

            <div
              role="group"
              aria-label="Switch view"
              className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5"
            >
              {(
                [
                  { mode: 'table', label: 'Table view', Icon: List },
                  { mode: 'grid', label: 'Grid view', Icon: LayoutGrid },
                ] as const
              ).map(({ mode, label, Icon }) => {
                const active = view === mode
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-label={label}
                    aria-pressed={active}
                    title={label}
                    onClick={() => setView(mode)}
                    className={cn(
                      'relative grid size-8 place-items-center rounded-md transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                      active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="document-view-toggle"
                        className="absolute inset-0 rounded-md border border-border bg-card shadow-sm"
                        transition={{ type: 'spring', stiffness: 480, damping: 40 }}
                      />
                    ) : null}
                    <Icon className="relative z-10 size-4" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter by status"
          className="flex flex-wrap items-center gap-1.5"
        >
          {STATUS_FILTERS.map((option) => {
            const active = statusFilter === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(option.value)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  active
                    ? 'border-primary/30 bg-primary/10 font-medium text-primary'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}{' '}
                <span className="numeric font-mono text-[10px] opacity-75">
                  {counts.get(option.value) ?? 0}
                </span>
              </button>
            )
          })}
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <p className="text-sm text-muted-foreground">No documents match these filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setStatusFilter('all')
            }}
            className="mt-2 text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            Clear search and filters
          </button>
        </div>
      ) : view === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th scope="col" className="px-4 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Document</th>
                <th scope="col" className="px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Merchant</th>
                <th scope="col" className="px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Date</th>
                <th scope="col" className="px-3 py-2.5 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Total</th>
                <th scope="col" className="px-3 py-2.5 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Confidence</th>
                <th scope="col" className="px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Status</th>
                <th scope="col" className="w-[44px] px-3 py-2.5">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((invoice) => {
                const status = getDerivedStatus(invoice)
                const processing = status === 'processing'
                return (
                  <tr
                    key={invoice.id}
                    className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <FormatIcon invoice={invoice} />
                        <div className="min-w-0">
                          <button
                            type="button"
                            disabled={processing}
                            onClick={() => onOpen(invoice.id)}
                            title={processing ? 'Extraction still running' : `Open ${invoice.merchant.value} in the workspace`}
                            className={cn(
                              'block max-w-[260px] truncate text-left text-[12.5px] font-medium text-foreground underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                              processing ? 'cursor-not-allowed text-muted-foreground' : 'hover:underline',
                            )}
                          >
                            {invoice.fileName}
                          </button>
                          <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground uppercase">
                            {invoice.format} · {invoice.fileSizeKb} KB ·{' '}
                            {invoice.kind === 'invoice' ? 'Invoice' : 'Receipt'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[220px] px-3 py-3">
                      <p className="truncate font-medium text-foreground">
                        {invoice.merchant.value}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10.5px] text-muted-foreground">
                        {invoice.invoiceNumber.value || 'Pending'}
                      </p>
                    </td>
                    <td className="numeric px-3 py-3 font-mono text-[12px] text-muted-foreground">
                      {formatDate(invoice.date.value)}
                    </td>
                    <td className="numeric px-3 py-3 text-right font-mono text-[12px] font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        {status === 'math-mismatch' ? (
                          <TriangleAlert
                            className="size-3.5 text-warning-foreground dark:text-warning"
                            aria-hidden="true"
                          />
                        ) : null}
                        {processing
                          ? '—'
                          : formatCurrency(invoice.total.value, invoice.currency.value)}
                      </span>
                    </td>
                    <td className="numeric px-3 py-3 text-right font-mono text-[11.5px]">
                      <ConfidenceMeter invoice={invoice} status={status} />
                    </td>
                    <td className="px-3 py-3">
                      <DocumentStatusPill status={status} size="sm" />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        disabled={processing}
                        onClick={() => onOpen(invoice.id)}
                        aria-label={`Open ${invoice.merchant.value} in workspace`}
                        className={cn(
                          'inline-grid size-7 place-items-center rounded-md text-muted-foreground transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                          processing
                            ? 'cursor-not-allowed opacity-40'
                            : 'hover:bg-muted hover:text-foreground',
                        )}
                      >
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((invoice) => {
            const status = getDerivedStatus(invoice)
            const processing = status === 'processing'
            return (
              <li key={invoice.id}>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => onOpen(invoice.id)}
                  className={cn(
                    'flex h-full w-full flex-col rounded-xl border border-border bg-background p-4 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    processing
                      ? 'cursor-not-allowed opacity-75'
                      : 'hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_10px_24px_-16px_rgba(15,23,42,0.35)]',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <FormatIcon invoice={invoice} />
                      <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
                        {invoice.format} · {invoice.fileSizeKb} KB
                      </span>
                    </div>
                    <DocumentStatusPill status={status} size="sm" />
                  </div>

                  <p className="mt-3 text-[14px] leading-snug font-semibold tracking-[-0.01em] text-foreground">
                    {invoice.merchant.value}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10.5px] text-muted-foreground">
                    {invoice.invoiceNumber.value || 'Pending'} · {formatDate(invoice.date.value)}
                  </p>

                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="eyebrow">Total</p>
                      <p className="numeric mt-1 font-mono text-[16px] font-semibold tracking-[-0.02em]">
                        {processing
                          ? '—'
                          : formatCurrency(invoice.total.value, invoice.currency.value)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="eyebrow">Confidence</p>
                      <p className="numeric mt-1 font-mono text-[13px] font-medium">
                        {confidenceLabel(invoice, status)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        status === 'math-mismatch' ? 'bg-warning' : 'bg-primary',
                      )}
                      style={{
                        width: `${status === 'processing' ? 35 : Math.round(getDocumentConfidence(invoice) * 100)}%`,
                      }}
                    />
                  </div>

                  <p
                    className={cn(
                      'mt-3 font-mono text-[10.5px]',
                      processing ? 'text-muted-foreground' : 'text-primary',
                    )}
                  >
                    {processing ? 'Extraction in progress…' : 'Open in workspace →'}
                  </p>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-[11.5px] text-muted-foreground">
        <span>
          Showing {filtered.length} of {documents.length} documents
        </span>
        <span className="font-mono text-[10.5px]">Accepted: PDF · PNG · JPG · max 10 MB</span>
      </footer>
    </section>
  )
}
