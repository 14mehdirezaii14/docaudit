import type { Invoice } from '@/types/invoice'
import { cloneInvoice } from './invoice-utils'
import { MOCK_INVOICES } from './mock-data'

/**
 * In-memory repository shared by the library and the workspace so a document
 * uploaded on /documents can be opened at /?doc=<id>. Swap this module for the
 * real API client when wiring the FastAPI backend.
 */
let documents: Invoice[] | null = null

function ensureLoaded(): Invoice[] {
  if (!documents) documents = MOCK_INVOICES.map(cloneInvoice)
  return documents
}

export function loadDocuments(): Invoice[] {
  return ensureLoaded().map(cloneInvoice)
}

export function saveDocuments(next: Invoice[]): void {
  documents = next.map(cloneInvoice)
}

export function findDocument(id: string | null | undefined): Invoice | undefined {
  if (!id) return undefined
  return ensureLoaded().find((document) => document.id === id)
}
