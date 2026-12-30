import { formatCurrency, formatDate, formatUnitPrice } from '@/lib/format'
import { getLineTotal } from '@/lib/invoice-utils'
import { PAPER, getTotalsTop } from '@/lib/paper-layout'
import type { Invoice } from '@/types/invoice'

const INK = '#0f172a'
const MUTED = '#5b6779'
const FAINT = '#94a3b8'
const HAIRLINE = '#e2e8f0'
const ROW_HAIRLINE = '#edf1f6'

/**
 * Renders the "scanned" source document as a crisp sheet. The sheet stays
 * light in both themes because it represents the original paper artifact.
 */
export function DocumentPaper({ invoice }: { invoice: Invoice }) {
  const money = (value: number) => formatCurrency(value, invoice.currency.value)
  const unit = (value: number) => formatUnitPrice(value, invoice.currency.value)
  const isReceipt = invoice.kind === 'receipt'
  const rows = invoice.lineItems.length > 0 ? invoice.lineItems : []
  const rowCount = Math.max(rows.length, 1)
  const totalsTop = getTotalsTop(rowCount)
  const { theme } = invoice

  return (
    <div
      className="relative overflow-hidden bg-white"
      style={{ width: PAPER.width, height: PAPER.height, color: INK }}
    >
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: PAPER.accentBar, background: theme.ink }}
      />

      {/* Merchant block */}
      <div
        className="absolute flex items-center gap-3"
        style={{
          left: PAPER.merchantBlock.x,
          top: PAPER.merchantBlock.y,
          width: PAPER.merchantBlock.width,
          height: PAPER.merchantBlock.height,
        }}
      >
        <div
          className="grid shrink-0 place-items-center rounded-[8px] text-[15px] font-semibold tracking-[-0.02em]"
          style={{ width: 46, height: 46, background: theme.tint, color: theme.ink }}
        >
          {theme.monogram}
        </div>
        <div className="min-w-0">
          <div className="text-[21px] leading-[1.12] font-semibold tracking-[-0.025em]">
            {invoice.merchant.value}
          </div>
          <div
            className="mt-1.5 font-mono text-[10px] tracking-[0.14em] uppercase"
            style={{ color: theme.ink }}
          >
            {isReceipt ? 'Receipt' : 'Invoice'} · {invoice.invoiceNumber.value || '—'}
          </div>
        </div>
      </div>

      {/* Merchant address */}
      {invoice.merchantMeta.lines.length > 0 ? (
        <div
          className="absolute space-y-0.5 text-[10.5px] leading-[1.5]"
          style={{ left: PAPER.marginX, top: 128, width: 360, color: MUTED }}
        >
          {invoice.merchantMeta.lines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      ) : null}

      {/* Issue date */}
      <div
        className="absolute text-right"
        style={{ left: PAPER.dateBlock.x, top: PAPER.dateBlock.y, width: PAPER.dateBlock.width }}
      >
        <div className="font-mono text-[9px] tracking-[0.16em] uppercase" style={{ color: FAINT }}>
          Issue date
        </div>
        <div className="mt-1 text-[15px] font-medium">{formatDate(invoice.date.value)}</div>
      </div>

      <div
        className="absolute"
        style={{ left: PAPER.marginX, right: PAPER.marginX, top: PAPER.dividerY, height: 1, background: HAIRLINE }}
      />

      {/* Bill to */}
      {invoice.billTo ? (
        <div
          className="absolute"
          style={{ left: PAPER.marginX, top: PAPER.billToTop, width: 300 }}
        >
          <div className="font-mono text-[9px] tracking-[0.16em] uppercase" style={{ color: FAINT }}>
            {isReceipt ? 'Customer' : 'Bill to'}
          </div>
          <div className="mt-1.5 text-[13px] font-medium">{invoice.billTo.name}</div>
          {invoice.billTo.lines.length > 0 ? (
            <div className="mt-1 space-y-0.5 text-[11px] leading-[1.55]" style={{ color: MUTED }}>
              {invoice.billTo.lines.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Document details */}
      <div
        className="absolute"
        style={{ left: 392, top: PAPER.billToTop, width: 280 }}
      >
        <dl className="flex flex-col gap-1.5">
          {invoice.details.map((detail) => (
            <div key={detail.label} className="flex items-baseline justify-between gap-4">
              <dt className="font-mono text-[9px] tracking-[0.14em] uppercase" style={{ color: FAINT }}>
                {detail.label}
              </dt>
              <dd className="font-mono text-[11px] font-medium" style={{ color: INK }}>
                {detail.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Line items */}
      <div
        className="absolute"
        style={{ left: PAPER.itemsLeft, top: PAPER.itemsTop, width: PAPER.itemsWidth }}
      >
        <div
          className="flex items-end gap-2 px-2 pb-2"
          style={{ height: PAPER.itemsHeaderHeight, borderBottom: `1px solid ${HAIRLINE}` }}
        >
          <span className="flex-1 font-mono text-[9px] tracking-[0.14em] uppercase" style={{ color: FAINT }}>
            Description
          </span>
          <span className="w-[52px] text-right font-mono text-[9px] tracking-[0.14em] uppercase" style={{ color: FAINT }}>
            Qty
          </span>
          <span className="w-[88px] text-right font-mono text-[9px] tracking-[0.14em] uppercase" style={{ color: FAINT }}>
            Unit price
          </span>
          <span className="w-[100px] text-right font-mono text-[9px] tracking-[0.14em] uppercase" style={{ color: FAINT }}>
            Amount
          </span>
        </div>

        {rows.length === 0 ? (
          <div
            className="flex items-center px-2 text-[12px] italic"
            style={{ height: PAPER.itemRowHeight, color: FAINT, borderBottom: `1px solid ${ROW_HAIRLINE}` }}
          >
            No line items extracted
          </div>
        ) : (
          rows.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 px-2"
              style={{ height: PAPER.itemRowHeight, borderBottom: `1px solid ${ROW_HAIRLINE}` }}
            >
              <span className="flex-1 truncate text-[12.5px] font-medium">{item.description}</span>
              <span className="numeric w-[52px] text-right font-mono text-[11.5px]" style={{ color: MUTED }}>
                {item.quantity}
              </span>
              <span className="numeric w-[88px] text-right font-mono text-[11.5px]" style={{ color: MUTED }}>
                {unit(item.unitPrice)}
              </span>
              <span className="numeric w-[100px] text-right font-mono text-[12px] font-medium">
                {money(getLineTotal(item.quantity, item.unitPrice))}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Totals */}
      <div
        className="absolute"
        style={{ left: PAPER.totalsLeft, top: totalsTop, width: PAPER.totalsWidth }}
      >
        <div className="flex items-center justify-between" style={{ height: PAPER.totalsRowHeight }}>
          <span className="text-[12px]" style={{ color: MUTED }}>
            Subtotal
          </span>
          <span className="numeric font-mono text-[12.5px]">{money(invoice.subtotal.value)}</span>
        </div>
        <div className="flex items-center justify-between" style={{ height: PAPER.totalsRowHeight }}>
          <span className="text-[12px]" style={{ color: MUTED }}>
            {invoice.taxLabel}
          </span>
          <span className="numeric font-mono text-[12.5px]">{money(invoice.tax.value)}</span>
        </div>
        <div
          className="absolute"
          style={{ left: 0, right: 0, top: PAPER.totalsRowHeight * 2, height: 1, background: '#cbd5e1' }}
        />
        <div
          className="flex items-center justify-between"
          style={{ height: PAPER.totalRowHeight, marginTop: 6 }}
        >
          <span className="font-mono text-[10px] font-medium tracking-[0.16em] uppercase">
            {isReceipt ? 'Total' : 'Total due'}
          </span>
          <span className="numeric font-mono text-[21px] font-semibold tracking-[-0.02em]">
            {money(invoice.total.value)}
          </span>
        </div>
      </div>

      {/* Notes */}
      {invoice.notes.length > 0 ? (
        <div
          className="absolute"
          style={{ left: PAPER.marginX, top: PAPER.notesTop, width: 420 }}
        >
          <div className="font-mono text-[9px] tracking-[0.16em] uppercase" style={{ color: FAINT }}>
            Notes
          </div>
          <div className="mt-1.5 space-y-1">
            {invoice.notes.map((note) => (
              <p key={note} className="text-[11px] leading-[1.55]" style={{ color: MUTED }}>
                {note}
              </p>
            ))}
          </div>
        </div>
      ) : null}

      {/* Footer */}
      <div
        className="absolute"
        style={{ left: PAPER.marginX, right: PAPER.marginX, top: PAPER.footerRuleY, height: 1, background: HAIRLINE }}
      />
      <div
        className="absolute flex items-center justify-between font-mono text-[9px] tracking-[0.06em]"
        style={{ left: PAPER.marginX, right: PAPER.marginX, top: PAPER.footerRuleY + 14, color: FAINT }}
      >
        <span>
          {[invoice.contact.email, invoice.contact.phone, invoice.contact.taxId]
            .filter(Boolean)
            .join(' · ')}
        </span>
        <span>Page 1 of {invoice.pages}</span>
      </div>
    </div>
  )
}
