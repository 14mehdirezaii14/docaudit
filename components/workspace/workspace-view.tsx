'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { Braces, FileCheck2, MessageSquareText, type LucideIcon } from 'lucide-react'
import { useAuditChat } from '@/hooks/use-audit-chat'
import {
  addLineItem,
  checkMath,
  cloneInvoice,
  removeLineItem,
  toggleMismatchPreview,
  updateCurrency,
  updateLineItem,
  updateNumericField,
  updateTextField,
} from '@/lib/invoice-utils'
import { loadDocuments } from '@/lib/document-store'
import { DEFAULT_INVOICE_ID } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import type {
  DocumentStatus,
  Invoice,
  LineItem,
  NumericFieldKey,
  RegionId,
  TextFieldKey,
} from '@/types/invoice'
import { AuditChatTab } from './audit-chat-tab'
import { DocumentPreview } from './document-preview'
import { ExtractedDataTab } from './extracted-data-tab'
import { RawJsonTab } from './raw-json-tab'

type TabId = 'data' | 'json' | 'chat'

const TABS: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
  { id: 'data', label: 'Extracted Data', icon: FileCheck2 },
  { id: 'json', label: 'Raw JSON', icon: Braces },
  { id: 'chat', label: 'Audit & Chat', icon: MessageSquareText },
]

const HIGHLIGHT_DURATION_MS = 3200

function resolveInitialId(requestedId: string | null, documents: Invoice[]): string {
  const requested = documents.find((document) => document.id === requestedId)
  if (requested && requested.status !== 'processing') return requested.id
  return DEFAULT_INVOICE_ID
}

export function WorkspaceView() {
  const searchParams = useSearchParams()
  const requestedParam = searchParams.get('doc')
  const [documents] = useState<Invoice[]>(() => loadDocuments())
  const [activeId, setActiveId] = useState<string>(() =>
    resolveInitialId(requestedParam, documents),
  )
  const baseInvoice = useMemo(
    () => documents.find((document) => document.id === activeId) ?? documents[0],
    [activeId, documents],
  )
  const [draft, setDraft] = useState<Invoice>(() => cloneInvoice(baseInvoice))
  const [tab, setTab] = useState<TabId>('data')
  const [showBoxes, setShowBoxes] = useState(true)
  const [highlight, setHighlight] = useState<{ region: RegionId; nonce: number } | null>(null)
  const clearTimer = useRef<number | null>(null)

  const chat = useAuditChat(draft)
  const resetChat = chat.reset

  useEffect(() => {
    return () => {
      if (clearTimer.current) window.clearTimeout(clearTimer.current)
    }
  }, [])

  const selectDocument = useCallback(
    (id: string) => {
      const next = documents.find((document) => document.id === id)
      if (!next || next.status === 'processing') return
      setActiveId(next.id)
      setDraft(cloneInvoice(next))
      setHighlight(null)
      resetChat()
    },
    [documents, resetChat],
  )

  // Keep the workspace in sync when arriving from the library with ?doc=…
  useEffect(() => {
    const requested = documents.find((document) => document.id === requestedParam)
    if (!requested || requested.status === 'processing') return
    if (requested.id !== activeId) selectDocument(requested.id)
  }, [requestedParam, activeId, documents, selectDocument])

  const highlightRegion = useCallback((region: RegionId) => {
    setShowBoxes(true)
    setHighlight({ region, nonce: Date.now() })
    if (clearTimer.current) window.clearTimeout(clearTimer.current)
    clearTimer.current = window.setTimeout(() => setHighlight(null), HIGHLIGHT_DURATION_MS)
  }, [])

  const handleTextField = useCallback(
    (key: Exclude<TextFieldKey, 'currency'>, value: string) => {
      setDraft((previous) => updateTextField(previous, key, value))
    },
    [],
  )

  const handleCurrency = useCallback((value: string) => {
    setDraft((previous) => updateCurrency(previous, value))
  }, [])

  const handleNumber = useCallback((key: NumericFieldKey, value: number) => {
    setDraft((previous) => updateNumericField(previous, key, value))
  }, [])

  const handleToggleMismatch = useCallback(() => {
    setDraft((previous) => toggleMismatchPreview(previous))
  }, [])

  const handleFixTotal = useCallback(() => {
    setDraft((previous) => ({
      ...previous,
      total: {
        value: checkMath(previous).computedTotal,
        confidence: Math.max(previous.total.confidence, 0.97),
      },
    }))
  }, [])

  const handleLineItemChange = useCallback(
    (itemId: string, patch: Partial<Pick<LineItem, 'description' | 'quantity' | 'unitPrice'>>) => {
      setDraft((previous) => updateLineItem(previous, itemId, patch))
    },
    [],
  )

  const handleAddLineItem = useCallback(() => {
    setDraft((previous) => addLineItem(previous))
  }, [])

  const handleRemoveLineItem = useCallback((itemId: string) => {
    setDraft((previous) => removeLineItem(previous, itemId))
  }, [])

  const status: DocumentStatus = checkMath(draft).balanced ? 'verified' : 'math-mismatch'

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto xl:flex-row xl:overflow-hidden">
      <DocumentPreview
        invoice={draft}
        documents={documents}
        showBoxes={showBoxes}
        highlightedRegion={highlight?.region ?? null}
        highlightNonce={highlight?.nonce ?? 0}
        onShowBoxesChange={setShowBoxes}
        onSelectDocument={selectDocument}
      />

      <section
        aria-label="Extraction and audit outputs"
        className="flex h-[620px] min-h-0 shrink-0 flex-col border-t border-border bg-background sm:h-[680px] xl:h-auto xl:flex-1 xl:border-t-0"
      >
        <div
          role="tablist"
          aria-label="Document outputs"
          className="scroll-thin flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border px-3 pt-2"
        >
          {TABS.map((item) => {
            const active = tab === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                id={`workspace-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`workspace-panel-${item.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setTab(item.id)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
                  event.preventDefault()
                  const index = TABS.findIndex((candidate) => candidate.id === tab)
                  const offset = event.key === 'ArrowRight' ? 1 : -1
                  const next = TABS[(index + offset + TABS.length) % TABS.length]
                  setTab(next.id)
                  document.getElementById(`workspace-tab-${next.id}`)?.focus()
                }}
                className={cn(
                  'relative flex shrink-0 items-center gap-1.5 rounded-t-md px-3 py-2.5 text-[13px] whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  active
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon
                  className={cn('size-3.5', active ? 'text-primary' : 'text-muted-foreground')}
                  aria-hidden="true"
                />
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="workspace-tab-indicator"
                    className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-primary"
                    transition={{ type: 'spring', stiffness: 480, damping: 40 }}
                  />
                ) : null}
              </button>
            )
          })}
          <span className="ml-auto hidden shrink-0 pb-2 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase xl:inline">
            status · {status === 'verified' ? 'reconciled' : 'needs review'}
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              id={`workspace-panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`workspace-tab-${tab}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-h-0 flex-1 flex-col"
            >
              {tab === 'data' ? (
                <ExtractedDataTab
                  invoice={draft}
                  onTextFieldChange={handleTextField}
                  onCurrencyChange={handleCurrency}
                  onNumericChange={handleNumber}
                  onToggleMismatch={handleToggleMismatch}
                  onFixTotal={handleFixTotal}
                  onLineItemChange={handleLineItemChange}
                  onAddLineItem={handleAddLineItem}
                  onRemoveLineItem={handleRemoveLineItem}
                />
              ) : null}
              {tab === 'json' ? <RawJsonTab invoice={draft} /> : null}
              {tab === 'chat' ? (
                <AuditChatTab invoice={draft} chat={chat} onHighlightRegion={highlightRegion} />
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  )
}
