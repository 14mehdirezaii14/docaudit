import { hashString, roundCurrency, slugify } from './format'
import { getLineTotal } from './invoice-utils'
import { PRIMARY_MODEL } from './mock-data'
import type { FileFormat, Invoice, InvoiceTheme, LineItem } from '@/types/invoice'

export const ACCEPTED_UPLOAD_TYPES = ['application/pdf', 'image/png', 'image/jpeg'] as const
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

const PALETTES: InvoiceTheme[] = [
  { ink: '#1f4e79', tint: '#e8f0f8', monogram: '' },
  { ink: '#0e7490', tint: '#e4f4f7', monogram: '' },
  { ink: '#334155', tint: '#eef1f5', monogram: '' },
  { ink: '#166534', tint: '#e7f2ea', monogram: '' },
  { ink: '#8a4b12', tint: '#f7eee2', monogram: '' },
]

export function getFileFormat(fileName: string): FileFormat | null {
  const extension = fileName.toLowerCase().split('.').pop()
  if (extension === 'pdf') return 'pdf'
  if (extension === 'png') return 'png'
  if (extension === 'jpg' || extension === 'jpeg') return 'jpg'
  return null
}

export function isAcceptedUpload(file: { name: string; type: string; size: number }): boolean {
  if (file.size > MAX_UPLOAD_BYTES) return false
  if (file.type && (ACCEPTED_UPLOAD_TYPES as readonly string[]).includes(file.type)) return true
  return getFileFormat(file.name) !== null
}

function titleCase(input: string): string {
  return input
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function monogram(name: string): string {
  const words = name.split(/\s+/).filter(Boolean)
  const letters = words.slice(0, 2).map((word) => word.charAt(0).toUpperCase())
  return letters.join('') || 'ND'
}

/**
 * Builds a plausible extraction result for a mocked upload so the new document
 * behaves like every other record in the library.
 */
export function createInvoiceFromUpload(fileName: string, sizeKb: number): Invoice {
  const format = getFileFormat(fileName) ?? 'pdf'
  const baseName = titleCase(
    fileName
      .replace(/\.[^.]+$/, '')
      .replace(/[_\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  )
  const merchantName = baseName || 'Scanned Document'
  const hash = hashString(fileName)
  const palette = PALETTES[hash % PALETTES.length]
  const subtotal = roundCurrency(120 + (hash % 680) + (hash % 100) / 100)
  const taxRate = [0.06, 0.0725, 0.08, 0.085, 0.0925][hash % 5]
  const tax = roundCurrency(subtotal * taxRate)
  const total = roundCurrency(subtotal + tax)
  const today = new Date().toISOString().slice(0, 10)

  const serviceTotal = roundCurrency(subtotal * 0.6)
  const unitMaterials = roundCurrency((subtotal - serviceTotal) / 2)
  const materialsTotal = getLineTotal(2, unitMaterials)
  const adjustedService = roundCurrency(subtotal - materialsTotal)

  const lineItems: LineItem[] = [
    { id: `up-${hash}-1`, description: 'Professional services', quantity: 1, unitPrice: adjustedService, total: getLineTotal(1, adjustedService) },
    { id: `up-${hash}-2`, description: 'Materials & handling', quantity: 2, unitPrice: unitMaterials, total: materialsTotal },
  ]

  const now = new Date().toISOString()

  return {
    id: `doc-up-${hash.toString(36)}`,
    fileName,
    format,
    fileSizeKb: sizeKb,
    kind: 'invoice',
    pages: 1,
    uploadedAt: now,
    processedAt: now,
    model: PRIMARY_MODEL,
    status: 'processing',
    merchant: { value: merchantName, confidence: 0.93 },
    invoiceNumber: { value: `SCN-${(hash % 9000) + 1000}`, confidence: 0.9 },
    date: { value: today, confidence: 0.95 },
    currency: { value: 'USD', confidence: 0.97 },
    subtotal: { value: subtotal, confidence: 0.95 },
    tax: { value: tax, confidence: 0.92 },
    taxLabel: `Sales tax (${Number((taxRate * 100).toFixed(2))}%)`,
    total: { value: total, confidence: 0.95 },
    lineItems,
    lineItemsConfidence: 0.91,
    billTo: null,
    merchantMeta: { name: merchantName, lines: ['Address not detected on scan'] },
    contact: {},
    details: [
      { label: 'Source', value: 'Uploaded scan' },
      { label: 'Reference', value: slugify(fileName) },
    ],
    notes: ['Uploaded from the documents library — extracted with the default invoice schema.'],
    theme: { ...palette, monogram: monogram(merchantName) },
  }
}
