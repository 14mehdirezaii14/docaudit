import type { Invoice, LineItem } from '@/types/invoice'
import { getLineTotal } from './invoice-utils'

export const PRIMARY_MODEL = 'groq/openai/gpt-oss-20b'
export const FALLBACK_MODEL = 'google/gemini-2.5-flash'

function item(
  id: string,
  description: string,
  quantity: number,
  unitPrice: number,
): LineItem {
  return { id, description, quantity, unitPrice, total: getLineTotal(quantity, unitPrice) }
}

const northwind: Invoice = {
  id: 'doc-nes-2041',
  fileName: 'northwind-electronics-NES-2041.pdf',
  format: 'pdf',
  fileSizeKb: 248,
  kind: 'invoice',
  pages: 1,
  uploadedAt: '2026-12-14T09:12:04.000Z',
  processedAt: '2026-12-14T09:12:09.000Z',
  model: PRIMARY_MODEL,
  status: 'verified',
  merchant: { value: 'Northwind Electronics Supply', confidence: 0.98 },
  invoiceNumber: { value: 'NES-2041', confidence: 0.96 },
  date: { value: '2026-12-14', confidence: 0.99 },
  currency: { value: 'USD', confidence: 0.99 },
  subtotal: { value: 1933.4, confidence: 0.97 },
  tax: { value: 164.34, confidence: 0.94 },
  taxLabel: 'Sales tax (8.5%)',
  total: { value: 2097.74, confidence: 0.98 },
  lineItems: [
    item('nes-1', 'Inductive Proximity Sensor IN-18', 24, 18.75),
    item('nes-2', 'Stepper Driver Board A4988-XL', 16, 32.4),
    item('nes-3', '24V 5A DIN Power Supply', 8, 41.25),
    item('nes-4', 'Shielded Sensor Cable, 3 m', 40, 6.85),
    item('nes-5', 'DIN Rail Mounting Kit', 10, 12.9),
    item('nes-6', 'Surge Protection Module', 4, 58),
  ],
  lineItemsConfidence: 0.96,
  billTo: {
    name: 'Brightline Robotics, Inc.',
    lines: ['Attn: Accounts Payable', '88 Foundry Street', 'Seattle, WA 98104'],
  },
  merchantMeta: {
    name: 'Northwind Electronics Supply',
    lines: ['4100 Harbor Way, Suite 220', 'Portland, OR 97210'],
  },
  contact: {
    email: 'billing@northwind-electronics.com',
    phone: '(503) 555-0117',
    taxId: 'EIN 93-4187720',
  },
  details: [
    { label: 'PO Number', value: 'PO-88214' },
    { label: 'Payment Terms', value: 'Net 30' },
    { label: 'Due Date', value: '2027-01-13' },
  ],
  notes: [
    'Payment due within 30 days of the invoice date.',
    'Late balances accrue 1.5% interest per month.',
    'Returns require an RMA number issued within 14 days.',
  ],
  theme: { ink: '#1f4e79', tint: '#e8f0f8', monogram: 'NE' },
}

const helio: Invoice = {
  id: 'doc-hc-03380',
  fileName: 'helio-cloud-HC-2026-03380.pdf',
  format: 'pdf',
  fileSizeKb: 412,
  kind: 'invoice',
  pages: 1,
  uploadedAt: '2026-12-02T08:04:41.000Z',
  processedAt: '2026-12-02T08:04:47.000Z',
  model: PRIMARY_MODEL,
  status: 'verified',
  merchant: { value: 'Helio Cloud Services, Inc.', confidence: 0.97 },
  invoiceNumber: { value: 'HC-2026-03380', confidence: 0.9 },
  date: { value: '2026-12-01', confidence: 0.98 },
  currency: { value: 'USD', confidence: 0.99 },
  subtotal: { value: 496.34, confidence: 0.95 },
  tax: { value: 0, confidence: 0.91 },
  taxLabel: 'Cloud services tax',
  total: { value: 496.34, confidence: 0.96 },
  lineItems: [
    item('hc-1', 'Compute · c7g.xlarge · 1,284 instance-hours', 1284, 0.085),
    item('hc-2', 'Object Storage · 4.2 TB-month', 4.2, 23),
    item('hc-3', 'Managed PostgreSQL · primary + replica', 2, 58),
    item('hc-4', 'Egress Bandwidth · 1.8 TB', 1.8, 42),
    item('hc-5', 'Support Plan · Business (monthly)', 1, 99),
  ],
  lineItemsConfidence: 0.93,
  billTo: {
    name: 'Brightline Robotics, Inc.',
    lines: ['Billing account helio-billing-4412', '88 Foundry Street', 'Seattle, WA 98104'],
  },
  merchantMeta: {
    name: 'Helio Cloud Services, Inc.',
    lines: ['220 Market Street, Floor 9', 'San Francisco, CA 94105'],
  },
  contact: { email: 'billing@helio.cloud', taxId: 'VAT US-7712048' },
  details: [
    { label: 'Billing Period', value: 'Dec 1 – Dec 31, 2026' },
    { label: 'Account', value: 'helio-billing-4412' },
    { label: 'Payment', value: 'Auto-pay on file' },
  ],
  notes: [
    'Charges reflect usage recorded through the end of the billing period.',
    'Cloud services are exempt from state sales tax in this jurisdiction.',
  ],
  theme: { ink: '#0e7490', tint: '#e4f4f7', monogram: 'HC' },
}

const kestrel: Invoice = {
  id: 'doc-rec-0417',
  fileName: 'kestrel-hardware-REC-0417.jpg',
  format: 'jpg',
  fileSizeKb: 1806,
  kind: 'receipt',
  pages: 1,
  uploadedAt: '2026-12-18T17:46:12.000Z',
  processedAt: '2026-12-18T17:46:18.000Z',
  model: PRIMARY_MODEL,
  status: 'math-mismatch',
  merchant: { value: 'Kestrel Hardware & Supply', confidence: 0.97 },
  invoiceNumber: { value: 'REC-0417', confidence: 0.9 },
  date: { value: '2026-12-18', confidence: 0.95 },
  currency: { value: 'USD', confidence: 0.97 },
  subtotal: { value: 148.54, confidence: 0.95 },
  tax: { value: 8.91, confidence: 0.92 },
  taxLabel: 'Sales tax (6%)',
  total: { value: 159.45, confidence: 0.88 },
  lineItems: [
    item('kh-1', 'Cordless Drill Kit, 20V', 1, 89.99),
    item('kh-2', 'Titanium Bit Set (24 pc)', 2, 14.5),
    item('kh-3', 'Exterior Screws 3 in (5 lb)', 3, 9.85),
  ],
  lineItemsConfidence: 0.9,
  billTo: { name: 'Walk-in customer', lines: [] },
  merchantMeta: {
    name: 'Kestrel Hardware & Supply',
    lines: ['1274 Cedar Avenue', 'Boise, ID 83702'],
  },
  contact: { phone: '(208) 555-0143' },
  details: [
    { label: 'Register', value: '02' },
    { label: 'Cashier', value: 'M. Alvarez' },
    { label: 'Payment', value: 'Visa •••• 4242' },
  ],
  notes: ['All sales final on opened power tools.', 'Retain this receipt for warranty registration.'],
  theme: { ink: '#8a4b12', tint: '#f7eee2', monogram: 'KH' },
}

const alba: Invoice = {
  id: 'doc-txn-88120',
  fileName: 'alba-street-cafe-TXN-88120.png',
  format: 'png',
  fileSizeKb: 894,
  kind: 'receipt',
  pages: 1,
  uploadedAt: '2026-12-22T13:21:55.000Z',
  processedAt: '2026-12-22T13:22:00.000Z',
  model: FALLBACK_MODEL,
  status: 'verified',
  merchant: { value: 'Alba Street Café', confidence: 0.95 },
  invoiceNumber: { value: 'TXN-88120', confidence: 0.86 },
  date: { value: '2026-12-22', confidence: 0.93 },
  currency: { value: 'USD', confidence: 0.98 },
  subtotal: { value: 27, confidence: 0.93 },
  tax: { value: 2.23, confidence: 0.9 },
  taxLabel: 'Sales tax (8.25%)',
  total: { value: 29.23, confidence: 0.94 },
  lineItems: [
    item('al-1', 'Espresso, double', 2, 3.25),
    item('al-2', 'Avocado Toast, seeded sourdough', 1, 11.5),
    item('al-3', 'Cold Brew, 16 oz', 1, 4.75),
    item('al-4', 'Almond Croissant', 1, 4.25),
  ],
  lineItemsConfidence: 0.92,
  billTo: { name: 'Walk-in customer', lines: [] },
  merchantMeta: {
    name: 'Alba Street Café',
    lines: ['68 Orchard Lane', 'Austin, TX 78701'],
  },
  contact: { phone: '(512) 555-0198' },
  details: [
    { label: 'Register', value: 'Counter' },
    { label: 'Served By', value: 'J. Okafor' },
    { label: 'Payment', value: 'Apple Pay' },
  ],
  notes: ['Thank you — roasted in-house since 2016.'],
  theme: { ink: '#9a3412', tint: '#fbeee6', monogram: 'AC' },
}

const meridian: Invoice = {
  id: 'doc-mpm-77120',
  fileName: 'meridian-print-MPM-77120.pdf',
  format: 'pdf',
  fileSizeKb: 316,
  kind: 'invoice',
  pages: 1,
  uploadedAt: '2026-12-19T15:02:31.000Z',
  processedAt: '2026-12-19T15:02:36.000Z',
  model: PRIMARY_MODEL,
  status: 'verified',
  merchant: { value: 'Meridian Print & Mail', confidence: 0.98 },
  invoiceNumber: { value: 'MPM-77120', confidence: 0.92 },
  date: { value: '2026-12-19', confidence: 0.96 },
  currency: { value: 'USD', confidence: 0.99 },
  subtotal: { value: 1064.5, confidence: 0.96 },
  tax: { value: 82.5, confidence: 0.93 },
  taxLabel: 'Sales tax (7.75%)',
  total: { value: 1147, confidence: 0.97 },
  lineItems: [
    item('mp-1', 'Letterhead Printing · 4/4, 80 lb gloss', 2500, 0.14),
    item('mp-2', 'Tri-fold Brochures · 100 lb matte', 1800, 0.28),
    item('mp-3', 'Envelope Addressing & Insertion', 2500, 0.045),
    item('mp-4', 'Ground Shipping · 4 cartons', 4, 24.5),
  ],
  lineItemsConfidence: 0.95,
  billTo: {
    name: 'Brightline Robotics, Inc.',
    lines: ['Attn: Marketing Operations', '88 Foundry Street', 'Seattle, WA 98104'],
  },
  merchantMeta: {
    name: 'Meridian Print & Mail',
    lines: ['3400 Industrial Parkway', 'Columbus, OH 43228'],
  },
  contact: { email: 'ar@meridianprint.com', taxId: 'EIN 31-5520941' },
  details: [
    { label: 'Order', value: 'PO-4471' },
    { label: 'Payment Terms', value: 'Net 15' },
    { label: 'Due Date', value: '2027-01-03' },
  ],
  notes: [
    'Print-ready proofs were approved by the customer on file.',
    'Please remit payment with the invoice number as reference.',
  ],
  theme: { ink: '#334155', tint: '#eef1f5', monogram: 'MP' },
}

const cascade: Invoice = {
  id: 'doc-cut-119204',
  fileName: 'cascade-utilities-december.png',
  format: 'png',
  fileSizeKb: 522,
  kind: 'invoice',
  pages: 1,
  uploadedAt: '2026-12-30T11:04:18.000Z',
  processedAt: '2026-12-30T11:04:19.000Z',
  model: PRIMARY_MODEL,
  status: 'processing',
  merchant: { value: 'Cascade Utilities District', confidence: 0.58 },
  invoiceNumber: { value: '', confidence: 0 },
  date: { value: '', confidence: 0 },
  currency: { value: 'USD', confidence: 0.6 },
  subtotal: { value: 0, confidence: 0 },
  tax: { value: 0, confidence: 0 },
  taxLabel: 'Utility tax',
  total: { value: 0, confidence: 0 },
  lineItems: [],
  lineItemsConfidence: 0,
  billTo: null,
  merchantMeta: { name: 'Cascade Utilities District', lines: [] },
  contact: {},
  details: [],
  notes: [],
  theme: { ink: '#166534', tint: '#e7f2ea', monogram: 'CU' },
}

export const MOCK_INVOICES: Invoice[] = [northwind, helio, kestrel, alba, meridian, cascade]

export function findInvoice(id: string | null | undefined): Invoice | undefined {
  if (!id) return undefined
  return MOCK_INVOICES.find((invoice) => invoice.id === id)
}

export const DEFAULT_INVOICE_ID = northwind.id
