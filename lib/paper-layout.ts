import type { Invoice, PaperRegion, RegionId } from '@/types/invoice'

/**
 * Shared geometry for the rendered document sheet. The paper component and the
 * bounding-box overlay both read from these values so highlights always land on
 * the text they cite.
 */
export const PAPER = {
  width: 720,
  height: 1018,
  accentBar: 6,
  marginX: 48,
  merchantBlock: { x: 44, y: 38, width: 392, height: 80 },
  rightColumn: { x: 482, width: 190 },
  dateLabelTop: 92,
  dateBlock: { x: 482, y: 88, width: 190, height: 44 },
  billToTop: 168,
  dividerY: 272,
  itemsTop: 292,
  itemsLeft: 40,
  itemsWidth: 640,
  itemsHeaderHeight: 30,
  itemRowHeight: 36,
  totalsLeft: 420,
  totalsWidth: 252,
  totalsGap: 20,
  totalsRowHeight: 26,
  totalRowOffset: 58,
  totalRowHeight: 42,
  notesTop: 824,
  footerRuleY: 944,
} as const

export const REGION_LABELS: Record<RegionId, string> = {
  merchant: 'Merchant',
  date: 'Date',
  items: 'Line Items',
  subtotal: 'Subtotal',
  tax: 'Tax',
  total: 'Total',
}

export function getTotalsTop(itemCount: number): number {
  return (
    PAPER.itemsTop +
    PAPER.itemsHeaderHeight +
    itemCount * PAPER.itemRowHeight +
    PAPER.totalsGap
  )
}

export function getPaperRegions(invoice: Invoice): PaperRegion[] {
  const itemCount = Math.max(invoice.lineItems.length, 1)
  const totalsTop = getTotalsTop(itemCount)
  const itemsHeight = PAPER.itemsHeaderHeight + itemCount * PAPER.itemRowHeight

  return [
    {
      id: 'merchant',
      label: REGION_LABELS.merchant,
      confidence: invoice.merchant.confidence,
      rect: { ...PAPER.merchantBlock },
    },
    {
      id: 'date',
      label: REGION_LABELS.date,
      confidence: invoice.date.confidence,
      rect: { ...PAPER.dateBlock },
    },
    {
      id: 'items',
      label: REGION_LABELS.items,
      confidence: invoice.lineItemsConfidence,
      rect: { x: PAPER.itemsLeft, y: PAPER.itemsTop, width: PAPER.itemsWidth, height: itemsHeight + 2 },
    },
    {
      id: 'subtotal',
      label: REGION_LABELS.subtotal,
      confidence: invoice.subtotal.confidence,
      rect: {
        x: PAPER.totalsLeft,
        y: totalsTop - 2,
        width: PAPER.totalsWidth,
        height: PAPER.totalsRowHeight + 4,
      },
    },
    {
      id: 'tax',
      label: REGION_LABELS.tax,
      confidence: invoice.tax.confidence,
      rect: {
        x: PAPER.totalsLeft,
        y: totalsTop + PAPER.totalsRowHeight + 2,
        width: PAPER.totalsWidth,
        height: PAPER.totalsRowHeight + 4,
      },
    },
    {
      id: 'total',
      label: REGION_LABELS.total,
      confidence: invoice.total.confidence,
      rect: {
        x: PAPER.totalsLeft - 8,
        y: totalsTop + PAPER.totalRowOffset - 6,
        width: PAPER.totalsWidth + 8,
        height: PAPER.totalRowHeight + 6,
      },
    },
  ]
}
