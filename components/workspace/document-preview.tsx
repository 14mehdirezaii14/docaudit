'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Check,
  ChevronDown,
  FileText,
  Maximize2,
  ScanSearch,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { DocumentStatusPill } from '@/components/status-pill'
import { formatCurrency, formatDate } from '@/lib/format'
import { getDerivedStatus } from '@/lib/invoice-utils'
import { PAPER, getPaperRegions } from '@/lib/paper-layout'
import { cn } from '@/lib/utils'
import type { DocumentStatus, Invoice, PaperRegion, RegionId } from '@/types/invoice'
import { DocumentPaper } from './document-paper'

const MIN_SCALE = 0.4
const MAX_SCALE = 2
const ZOOM_STEP = 0.12

const REGION_COLORS: Record<RegionId, string> = {
  merchant: 'var(--chart-1)',
  date: 'var(--chart-2)',
  items: 'var(--muted-foreground)',
  subtotal: 'var(--chart-3)',
  tax: 'var(--chart-3)',
  total: 'var(--primary)',
}

interface DocumentPreviewProps {
  invoice: Invoice
  documents: Invoice[]
  showBoxes: boolean
  highlightedRegion: RegionId | null
  highlightNonce: number
  onShowBoxesChange: (value: boolean) => void
  onSelectDocument: (id: string) => void
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function RegionOverlay({
  region,
  highlighted,
  dimmed,
  nonce,
}: {
  region: PaperRegion
  highlighted: boolean
  dimmed: boolean
  nonce: number
}) {
  const color = REGION_COLORS[region.id]
  return (
    <motion.div
      className="pointer-events-none absolute"
      style={{
        left: region.rect.x,
        top: region.rect.y,
        width: region.rect.width,
        height: region.rect.height,
        border: `${highlighted ? 2 : 1.5}px solid ${color}`,
        borderRadius: 4,
        background: `color-mix(in oklab, ${color} ${highlighted ? 14 : 7}%, transparent)`,
        boxShadow: highlighted
          ? `0 0 0 4px color-mix(in oklab, ${color} 24%, transparent)`
          : undefined,
      }}
      initial={false}
      animate={{ opacity: dimmed ? 0.3 : 1 }}
      transition={{ duration: 0.18 }}
    >
      <span
        className="absolute rounded-[3px] px-1.5 font-mono text-[9.5px] font-medium tracking-[0.08em] whitespace-nowrap uppercase"
        style={{
          left: -1.5,
          top: -22,
          color: '#0f172a',
          background: 'rgba(255,255,255,0.9)',
          border: `1px solid ${color}`,
        }}
      >
        {region.label} · {Math.round(region.confidence * 100)}%
      </span>
      {highlighted ? (
        <motion.span
          key={nonce}
          className="absolute -inset-[2px] rounded-[5px]"
          style={{ border: `2px solid ${color}` }}
          initial={{ opacity: 0.9, scale: 1 }}
          animate={{ opacity: 0, scale: 1.045 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
        />
      ) : null}
    </motion.div>
  )
}

export function DocumentPreview({
  invoice,
  documents,
  showBoxes,
  highlightedRegion,
  highlightNonce,
  onShowBoxesChange,
  onSelectDocument,
}: DocumentPreviewProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.75)
  const [fitMode, setFitMode] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)

  const status: DocumentStatus = getDerivedStatus(invoice)
  const regions = getPaperRegions(invoice)

  const computeFit = useCallback(() => {
    const element = canvasRef.current
    if (!element) return
    const { width, height } = element.getBoundingClientRect()
    if (width === 0 || height === 0) return
    const next = Math.min((width - 56) / PAPER.width, (height - 56) / PAPER.height)
    setScale(clamp(Number(next.toFixed(3)), MIN_SCALE, 1.25))
  }, [])

  useEffect(() => {
    if (!fitMode) return
    computeFit()
    const element = canvasRef.current
    if (!element) return
    const observer = new ResizeObserver(() => computeFit())
    observer.observe(element)
    return () => observer.disconnect()
  }, [fitMode, computeFit])

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const zoomBy = (delta: number) => {
    setFitMode(false)
    setScale((current) => clamp(Number((current + delta).toFixed(3)), MIN_SCALE, MAX_SCALE))
  }

  const resetZoom = () => {
    setFitMode(false)
    setScale(1)
  }

  const scaledWidth = PAPER.width * scale
  const scaledHeight = PAPER.height * scale

  return (
    <section
      aria-label="Document preview"
      className="flex h-[540px] min-h-0 shrink-0 flex-col bg-background sm:h-[620px] xl:h-auto xl:flex-1 xl:border-r xl:border-border"
    >
      {/* Row 1: document switcher */}
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
        <div className="relative min-w-0 flex-1" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            className="flex h-8 w-full min-w-0 items-center gap-2 rounded-lg px-2 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
              {invoice.fileName}
            </span>
            <ChevronDown
              className={cn(
                'size-3.5 shrink-0 text-muted-foreground transition-transform',
                menuOpen && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {menuOpen ? (
              <motion.div
                role="listbox"
                aria-label="Switch document"
                className="absolute top-full left-0 z-30 mt-1.5 max-h-[340px] w-[320px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg scroll-thin"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.14 }}
              >
                {documents.map((document) => {
                  const documentStatus = getDerivedStatus(document)
                  const isCurrent = document.id === invoice.id
                  const isProcessing = documentStatus === 'processing'
                  return (
                    <button
                      key={document.id}
                      type="button"
                      role="option"
                      aria-selected={isCurrent}
                      disabled={isProcessing}
                      onClick={() => {
                        onSelectDocument(document.id)
                        setMenuOpen(false)
                      }}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors',
                        isCurrent ? 'bg-accent' : 'hover:bg-muted',
                        isProcessing && 'cursor-not-allowed opacity-50',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-2 shrink-0 rounded-full',
                          documentStatus === 'verified' && 'bg-success',
                          documentStatus === 'math-mismatch' && 'bg-warning',
                          documentStatus === 'processing' && 'bg-muted-foreground/50',
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {document.merchant.value}
                        </span>
                        <span className="mt-0.5 block font-mono text-[10px] text-muted-foreground">
                          {document.invoiceNumber.value || 'Pending'} ·{' '}
                          {formatDate(document.date.value)} ·{' '}
                          {isProcessing
                            ? 'Processing'
                            : formatCurrency(document.total.value, document.currency.value)}
                        </span>
                      </span>
                      {isCurrent ? (
                        <Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                      ) : null}
                    </button>
                  )
                })}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <DocumentStatusPill status={status} size="sm" className="shrink-0" />
        <span className="hidden shrink-0 font-mono text-[11px] text-muted-foreground sm:inline">
          Page 1 of {invoice.pages}
        </span>
      </div>

      {/* Row 2: zoom + overlays */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b border-border bg-muted/40 px-3">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => zoomBy(-ZOOM_STEP)}
            aria-label="Zoom out"
            disabled={scale <= MIN_SCALE}
          >
            <ZoomOut />
          </Button>
          <button
            type="button"
            onClick={resetZoom}
            className="numeric min-w-[52px] rounded-md px-1.5 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            title="Reset zoom to 100%"
            aria-label={`Zoom ${Math.round(scale * 100)} percent. Reset to 100%`}
          >
            {Math.round(scale * 100)}%
          </button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => zoomBy(ZOOM_STEP)}
            aria-label="Zoom in"
            disabled={scale >= MAX_SCALE}
          >
            <ZoomIn />
          </Button>
          <Button
            variant={fitMode ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => setFitMode(true)}
            aria-pressed={fitMode}
            className="ml-1"
          >
            <Maximize2 />
            Fit
          </Button>
        </div>

        <label
          htmlFor="bounding-box-toggle"
          className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none"
        >
          <ScanSearch className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Bounding boxes</span>
          <Switch
            id="bounding-box-toggle"
            size="sm"
            checked={showBoxes}
            onCheckedChange={(checked) => onShowBoxesChange(checked)}
          />
        </label>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="canvas-dots scroll-thin relative min-h-0 flex-1 overflow-auto bg-muted/30"
      >
        <div className="flex min-h-full min-w-full items-start justify-center p-7">
          <div
            className="relative shrink-0"
            style={{ width: scaledWidth, height: scaledHeight }}
          >
            <div
              className="absolute top-0 left-0 origin-top-left bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08),0_18px_40px_-18px_rgba(15,23,42,0.35)]"
              style={{
                width: PAPER.width,
                height: PAPER.height,
                transform: `scale(${scale})`,
              }}
            >
              <DocumentPaper invoice={invoice} />
              {showBoxes
                ? regions.map((region) => (
                    <RegionOverlay
                      key={region.id}
                      region={region}
                      highlighted={highlightedRegion === region.id}
                      dimmed={highlightedRegion !== null && highlightedRegion !== region.id}
                      nonce={highlightNonce}
                    />
                  ))
                : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
