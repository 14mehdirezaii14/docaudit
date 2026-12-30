import type {
  CurrencyCode,
  DocumentKind,
  DocumentStatus,
  Invoice,
  LineItem,
  MathCheck,
  NumericFieldKey,
  TextFieldKey,
} from '@/types/invoice'
import { roundCurrency } from './format'

export function cloneInvoice(invoice: Invoice): Invoice {
  return {
    ...invoice,
    merchant: { ...invoice.merchant },
    invoiceNumber: { ...invoice.invoiceNumber },
    date: { ...invoice.date },
    currency: { ...invoice.currency },
    subtotal: { ...invoice.subtotal },
    tax: { ...invoice.tax },
    total: { ...invoice.total },
    lineItems: invoice.lineItems.map((item) => ({ ...item })),
    billTo: invoice.billTo ? { ...invoice.billTo, lines: [...invoice.billTo.lines] } : null,
    merchantMeta: { ...invoice.merchantMeta, lines: [...invoice.merchantMeta.lines] },
    contact: { ...invoice.contact },
    details: invoice.details.map((detail) => ({ ...detail })),
    notes: [...invoice.notes],
    theme: { ...invoice.theme },
  }
}

export function getLineTotal(quantity: number, unitPrice: number): number {
  return roundCurrency(quantity * unitPrice)
}

export function checkMath(invoice: Invoice): MathCheck {
  const computedTotal = roundCurrency(invoice.subtotal.value + invoice.tax.value)
  const difference = roundCurrency(invoice.total.value - computedTotal)
  return {
    balanced: Math.abs(difference) < 0.005,
    computedTotal,
    difference,
  }
}

export function getDerivedStatus(invoice: Invoice): DocumentStatus {
  if (invoice.status === 'processing') return 'processing'
  return checkMath(invoice).balanced ? 'verified' : 'math-mismatch'
}

export const FIELD_VERIFIED_THRESHOLD = 0.9

export function isFieldVerified(confidence: number): boolean {
  return confidence >= FIELD_VERIFIED_THRESHOLD
}

export function getDocumentConfidence(invoice: Invoice): number {
  const scores = [
    invoice.merchant.confidence,
    invoice.invoiceNumber.confidence,
    invoice.date.confidence,
    invoice.currency.confidence,
    invoice.subtotal.confidence,
    invoice.tax.confidence,
    invoice.total.confidence,
    invoice.lineItemsConfidence,
  ]
  const total = scores.reduce((sum, score) => sum + score, 0)
  return total / scores.length
}

const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP']

export function updateTextField(
  invoice: Invoice,
  key: Exclude<TextFieldKey, 'currency'>,
  value: string,
): Invoice {
  return { ...invoice, [key]: { ...invoice[key], value } }
}

export function updateCurrency(invoice: Invoice, value: string): Invoice {
  const code = CURRENCIES.find((item) => item === value) ?? invoice.currency.value
  return { ...invoice, currency: { ...invoice.currency, value: code } }
}

export function updateNumericField(
  invoice: Invoice,
  key: NumericFieldKey,
  value: number,
): Invoice {
  const safeValue = Number.isFinite(value) ? Math.max(value, 0) : 0
  return { ...invoice, [key]: { ...invoice[key], value: roundCurrency(safeValue) } }
}

export function toggleMismatchPreview(invoice: Invoice): Invoice {
  const math = checkMath(invoice)
  const nextTotal = math.balanced
    ? roundCurrency(math.computedTotal + 2)
    : math.computedTotal
  return { ...invoice, total: { ...invoice.total, value: nextTotal } }
}

export function updateLineItem(invoice: Invoice, itemId: string, patch: Partial<Omit<LineItem, 'id'>>): Invoice {
  return {
    ...invoice,
    lineItems: invoice.lineItems.map((item) => {
      if (item.id !== itemId) return item
      const next = { ...item, ...patch }
      return { ...next, total: getLineTotal(next.quantity, next.unitPrice) }
    }),
  }
}

export function addLineItem(invoice: Invoice): Invoice {
  const id = `li-${Date.now().toString(36)}`
  return {
    ...invoice,
    lineItems: [
      ...invoice.lineItems,
      { id, description: 'New item', quantity: 1, unitPrice: 0, total: 0 },
    ],
  }
}

export function removeLineItem(invoice: Invoice, itemId: string): Invoice {
  return {
    ...invoice,
    lineItems: invoice.lineItems.filter((item) => item.id !== itemId),
  }
}

export interface ExtractionPayload {
  schema_version: string
  document: {
    id: string
    file_name: string
    kind: DocumentKind
    pages: number
    processed_at: string
    model: string
  }
  merchant: { value: string; confidence: number }
  invoice_number: { value: string; confidence: number }
  date: { value: string; confidence: number }
  currency: { value: string; confidence: number }
  line_items: Array<{
    description: string
    quantity: number
    unit_price: number
    total: number
  }>
  subtotal: { value: number; confidence: number }
  tax: { value: number; confidence: number; label: string }
  total: { value: number; confidence: number }
  validation: {
    math_check: 'passed' | 'failed'
    expected_total: number
    reported_total: number
    difference: number
    status: 'verified' | 'needs_review'
  }
}

export function buildExtractionPayload(invoice: Invoice): ExtractionPayload {
  const math = checkMath(invoice)
  return {
    schema_version: 'invoice.v2',
    document: {
      id: invoice.id,
      file_name: invoice.fileName,
      kind: invoice.kind,
      pages: invoice.pages,
      processed_at: invoice.processedAt,
      model: invoice.model,
    },
    merchant: { value: invoice.merchant.value, confidence: invoice.merchant.confidence },
    invoice_number: {
      value: invoice.invoiceNumber.value,
      confidence: invoice.invoiceNumber.confidence,
    },
    date: { value: invoice.date.value, confidence: invoice.date.confidence },
    currency: { value: invoice.currency.value, confidence: invoice.currency.confidence },
    line_items: invoice.lineItems.map((item) => ({
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      total: getLineTotal(item.quantity, item.unitPrice),
    })),
    subtotal: { value: invoice.subtotal.value, confidence: invoice.subtotal.confidence },
    tax: {
      value: invoice.tax.value,
      confidence: invoice.tax.confidence,
      label: invoice.taxLabel,
    },
    total: { value: invoice.total.value, confidence: invoice.total.confidence },
    validation: {
      math_check: math.balanced ? 'passed' : 'failed',
      expected_total: math.computedTotal,
      reported_total: invoice.total.value,
      difference: math.difference,
      status: math.balanced ? 'verified' : 'needs_review',
    },
  }
}

export function getDocumentKindLabel(kind: DocumentKind): string {
  return kind === 'invoice' ? 'Invoice' : 'Receipt'
}

export function getStatusLabel(status: DocumentStatus): string {
  switch (status) {
    case 'verified':
      return 'Verified'
    case 'math-mismatch':
      return 'Math Mismatch'
    case 'processing':
      return 'Processing'
  }
}
