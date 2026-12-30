'use client'

import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck, Plus, Trash2, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { formatCurrency, formatSignedCurrency } from '@/lib/format'
import {
  checkMath,
  getLineTotal,
  isFieldVerified,
} from '@/lib/invoice-utils'
import { cn } from '@/lib/utils'
import type {
  CurrencyCode,
  Invoice,
  LineItem,
  NumericFieldKey,
  TextFieldKey,
} from '@/types/invoice'

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = { USD: '$', EUR: '€', GBP: '£' }
const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP']

interface ExtractedDataTabProps {
  invoice: Invoice
  onTextFieldChange: (key: Exclude<TextFieldKey, 'currency'>, value: string) => void
  onCurrencyChange: (value: string) => void
  onNumericChange: (key: NumericFieldKey, value: number) => void
  onToggleMismatch: () => void
  onFixTotal: () => void
  onLineItemChange: (
    itemId: string,
    patch: Partial<Pick<LineItem, 'description' | 'quantity' | 'unitPrice'>>,
  ) => void
  onAddLineItem: () => void
  onRemoveLineItem: (itemId: string) => void
}

function ConfidenceBadge({ confidence }: { confidence: number }) {
  const percent = Math.round(confidence * 100)
  const verified = isFieldVerified(confidence)
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap',
        verified
          ? 'border-success/25 bg-success/10 text-success'
          : 'border-warning/40 bg-warning/15 text-warning-foreground dark:text-warning',
      )}
      title={verified ? 'Extraction confidence above the review threshold' : 'Below the 90% review threshold'}
    >
      {verified ? (
        <CircleCheck className="size-2.5" aria-hidden="true" />
      ) : (
        <TriangleAlert className="size-2.5" aria-hidden="true" />
      )}
      {verified ? `${percent}% Verified` : `Needs Review · ${percent}%`}
    </span>
  )
}

interface FieldShellProps {
  label: string
  htmlFor: string
  confidence: number
  hint?: ReactNode
  className?: string
  children: ReactNode
}

function FieldShell({ label, htmlFor, confidence, hint, className, children }: FieldShellProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="eyebrow">
          {label}
        </label>
        <ConfidenceBadge confidence={confidence} />
      </div>
      {children}
      {hint ? <p className="text-[11px] leading-snug text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function ExtractedDataTab({
  invoice,
  onTextFieldChange,
  onCurrencyChange,
  onNumericChange,
  onToggleMismatch,
  onFixTotal,
  onLineItemChange,
  onAddLineItem,
  onRemoveLineItem,
}: ExtractedDataTabProps) {
  const math = checkMath(invoice)
  const currency = invoice.currency.value
  const symbol = CURRENCY_SYMBOLS[currency]

  const handleNumber = (key: NumericFieldKey) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number.parseFloat(event.target.value)
    onNumericChange(key, Number.isFinite(next) ? next : 0)
  }

  return (
    <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-5 px-4 py-4 sm:px-5">
        {/* Extraction meta + mismatch preview toggle */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Schema invoice.v2</p>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {invoice.model} · {invoice.lineItems.length} line items
            </p>
          </div>
          <label
            htmlFor="mismatch-preview-toggle"
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground select-none"
          >
            Preview mismatch
            <Switch
              id="mismatch-preview-toggle"
              size="sm"
              checked={!math.balanced}
              onCheckedChange={() => onToggleMismatch()}
            />
          </label>
        </div>

        {/* Math mismatch banner */}
        <AnimatePresence initial={false}>
          {!math.balanced ? (
            <motion.div
              key="mismatch-banner"
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-3 rounded-xl border border-warning/45 bg-warning/12 p-3.5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-2.5">
                  <TriangleAlert
                    className="mt-0.5 size-4 shrink-0 text-warning-foreground dark:text-warning"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">
                      Math check failed — totals do not reconcile
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                      Subtotal {formatCurrency(invoice.subtotal.value, currency)} + tax{' '}
                      {formatCurrency(invoice.tax.value, currency)} ={' '}
                      <strong className="font-medium text-foreground">
                        {formatCurrency(math.computedTotal, currency)}
                      </strong>
                      , but the total reads{' '}
                      <strong className="font-medium text-foreground">
                        {formatCurrency(invoice.total.value, currency)}
                      </strong>{' '}
                      ({formatSignedCurrency(math.difference, currency)} off).
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="xs"
                  className="shrink-0 border-warning/50 bg-card"
                  onClick={onFixTotal}
                >
                  Fix total to {formatCurrency(math.computedTotal, currency)}
                </Button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Extracted fields */}
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <FieldShell
            label="Merchant name"
            htmlFor="field-merchant"
            confidence={invoice.merchant.confidence}
            className="sm:col-span-2"
          >
            <Input
              id="field-merchant"
              value={invoice.merchant.value}
              onChange={(event) => onTextFieldChange('merchant', event.target.value)}
              className="h-9 bg-card text-[13px] font-medium"
            />
          </FieldShell>

          <FieldShell
            label="Invoice number"
            htmlFor="field-invoice-number"
            confidence={invoice.invoiceNumber.confidence}
          >
            <Input
              id="field-invoice-number"
              value={invoice.invoiceNumber.value}
              onChange={(event) => onTextFieldChange('invoiceNumber', event.target.value)}
              className="h-9 bg-card font-mono text-[13px]"
            />
          </FieldShell>

          <FieldShell label="Issue date" htmlFor="field-date" confidence={invoice.date.confidence}>
            <Input
              id="field-date"
              type="date"
              value={invoice.date.value}
              onChange={(event) => onTextFieldChange('date', event.target.value)}
              className="h-9 bg-card font-mono text-[13px]"
            />
          </FieldShell>

          <FieldShell
            label="Currency"
            htmlFor="field-currency"
            confidence={invoice.currency.confidence}
          >
            <div className="relative">
              <select
                id="field-currency"
                value={currency}
                onChange={(event) => onCurrencyChange(event.target.value)}
                className="h-9 w-full appearance-none rounded-lg border border-input bg-card px-3 pr-8 font-mono text-[13px] outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-muted-foreground"
              >
                ▾
              </span>
            </div>
          </FieldShell>

          <FieldShell
            label="Tax label"
            htmlFor="field-tax-label"
            confidence={invoice.tax.confidence}
          >
            <Input
              id="field-tax-label"
              value={invoice.taxLabel}
              readOnly
              className="h-9 bg-muted/60 text-[13px] text-muted-foreground"
            />
          </FieldShell>

          <FieldShell
            label="Subtotal"
            htmlFor="field-subtotal"
            confidence={invoice.subtotal.confidence}
          >
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-[12px] text-muted-foreground"
              >
                {symbol}
              </span>
              <Input
                id="field-subtotal"
                type="number"
                inputMode="decimal"
                min={0}
                step={0.01}
                value={invoice.subtotal.value}
                onChange={handleNumber('subtotal')}
                className="numeric h-9 bg-card pl-7 font-mono text-[13px]"
              />
            </div>
          </FieldShell>

          <FieldShell label="Tax" htmlFor="field-tax" confidence={invoice.tax.confidence}>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-[12px] text-muted-foreground"
              >
                {symbol}
              </span>
              <Input
                id="field-tax"
                type="number"
                inputMode="decimal"
                min={0}
                step={0.01}
                value={invoice.tax.value}
                onChange={handleNumber('tax')}
                className="numeric h-9 bg-card pl-7 font-mono text-[13px]"
              />
            </div>
          </FieldShell>

          <FieldShell
            label="Total"
            htmlFor="field-total"
            confidence={invoice.total.confidence}
            hint={
              math.balanced
                ? `Reconciles with subtotal + tax (${formatCurrency(math.computedTotal, currency)}).`
                : `Expected ${formatCurrency(math.computedTotal, currency)} from subtotal + tax.`
            }
          >
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-[12px] text-muted-foreground"
              >
                {symbol}
              </span>
              <Input
                id="field-total"
                type="number"
                inputMode="decimal"
                min={0}
                step={0.01}
                value={invoice.total.value}
                onChange={handleNumber('total')}
                className={cn(
                  'numeric h-9 bg-card pl-7 font-mono text-[13px] font-medium',
                  !math.balanced && 'border-warning/60 focus-visible:border-warning',
                )}
              />
            </div>
          </FieldShell>
        </div>

        {/* Line items */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="eyebrow">Line items</h3>
              <ConfidenceBadge confidence={invoice.lineItemsConfidence} />
            </div>
            <span className="font-mono text-[10px] text-muted-foreground">
              Amount = qty × unit price
            </span>
          </div>

          <div className="mt-2 overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[520px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left">
                  <th scope="col" className="px-3 py-2 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                    Description
                  </th>
                  <th scope="col" className="w-[76px] px-2 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                    Qty
                  </th>
                  <th scope="col" className="w-[104px] px-2 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                    Unit price
                  </th>
                  <th scope="col" className="w-[96px] px-2 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                    Total
                  </th>
                  <th scope="col" className="w-[40px] px-2 py-2">
                    <span className="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.lineItems.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/30"
                  >
                    <td className="px-3 py-1.5">
                      <Input
                        aria-label={`Description for ${item.description || 'line item'}`}
                        value={item.description}
                        onChange={(event) =>
                          onLineItemChange(item.id, { description: event.target.value })
                        }
                        className="h-8 border-transparent bg-transparent px-2 text-[13px] shadow-none hover:border-input focus-visible:border-ring focus-visible:bg-card"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <Input
                        aria-label={`Quantity for ${item.description || 'line item'}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={1}
                        value={item.quantity}
                        onChange={(event) => {
                          const next = Number.parseFloat(event.target.value)
                          onLineItemChange(item.id, {
                            quantity: Number.isFinite(next) ? next : 0,
                          })
                        }}
                        className="numeric h-8 border-transparent bg-transparent px-2 text-right font-mono text-[12px] hover:border-input focus-visible:border-ring focus-visible:bg-card"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <Input
                        aria-label={`Unit price for ${item.description || 'line item'}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={0.01}
                        value={item.unitPrice}
                        onChange={(event) => {
                          const next = Number.parseFloat(event.target.value)
                          onLineItemChange(item.id, {
                            unitPrice: Number.isFinite(next) ? next : 0,
                          })
                        }}
                        className="numeric h-8 border-transparent bg-transparent px-2 text-right font-mono text-[12px] hover:border-input focus-visible:border-ring focus-visible:bg-card"
                      />
                    </td>
                    <td className="numeric px-2 py-1.5 text-right font-mono text-[12px] font-medium">
                      {formatCurrency(getLineTotal(item.quantity, item.unitPrice), currency)}
                    </td>
                    <td className="px-1 py-1.5 text-right">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => onRemoveLineItem(item.id)}
                        aria-label={`Remove ${item.description || 'line item'}`}
                        title="Remove line item"
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 />
                      </Button>
                    </td>
                  </tr>
                ))}
                {invoice.lineItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-xs text-muted-foreground">
                      No line items extracted for this document.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
            <button
              type="button"
              onClick={onAddLineItem}
              className="flex w-full items-center justify-center gap-1.5 border-t border-dashed border-border px-3 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Add line item
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
