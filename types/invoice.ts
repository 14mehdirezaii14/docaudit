export type CurrencyCode = 'USD' | 'EUR' | 'GBP'

export type DocumentKind = 'invoice' | 'receipt'

export type DocumentStatus = 'verified' | 'math-mismatch' | 'processing'

export type FileFormat = 'pdf' | 'png' | 'jpg'

export interface LineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface ExtractedField<T> {
  value: T
  confidence: number
}

export type NumericFieldKey = 'subtotal' | 'tax' | 'total'
export type TextFieldKey = 'merchant' | 'invoiceNumber' | 'date' | 'currency'
export type FieldKey = NumericFieldKey | TextFieldKey

export interface PartyInfo {
  name: string
  lines: string[]
}

export interface DocumentDetail {
  label: string
  value: string
}

export interface InvoiceTheme {
  ink: string
  tint: string
  monogram: string
}

export interface Invoice {
  id: string
  fileName: string
  format: FileFormat
  fileSizeKb: number
  kind: DocumentKind
  pages: number
  uploadedAt: string
  processedAt: string
  model: string
  status: DocumentStatus
  merchant: ExtractedField<string>
  invoiceNumber: ExtractedField<string>
  date: ExtractedField<string>
  currency: ExtractedField<CurrencyCode>
  subtotal: ExtractedField<number>
  tax: ExtractedField<number>
  taxLabel: string
  total: ExtractedField<number>
  lineItems: LineItem[]
  lineItemsConfidence: number
  billTo: PartyInfo | null
  merchantMeta: PartyInfo
  contact: { email?: string; phone?: string; taxId?: string }
  details: DocumentDetail[]
  notes: string[]
  theme: InvoiceTheme
}

export type RegionId = 'merchant' | 'date' | 'items' | 'subtotal' | 'tax' | 'total'

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface PaperRegion {
  id: RegionId
  label: string
  rect: Rect
  confidence: number
}

export interface MathCheck {
  balanced: boolean
  computedTotal: number
  difference: number
}
