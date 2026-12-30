import type { AnswerSegment, ChatAnswerPlan, Citation } from '@/types/chat'
import type { Invoice, RegionId } from '@/types/invoice'
import type { TraceStep } from '@/types/usage'
import {
  formatCurrency,
  formatDate,
  formatUnitPrice,
  hashString,
  roundCurrency,
} from './format'
import { checkMath } from './invoice-utils'

type Intent =
  | 'merchant'
  | 'invoice-number'
  | 'date'
  | 'items'
  | 'tax'
  | 'total'
  | 'math-check'
  | 'terms'

const RENDER_ORDER: Intent[] = [
  'merchant',
  'invoice-number',
  'date',
  'items',
  'tax',
  'total',
  'math-check',
  'terms',
]

const INTENT_PATTERNS: Array<{ intent: Intent; pattern: RegExp }> = [
  {
    intent: 'math-check',
    pattern:
      /\b(add up|adds up|arithmetic|math|maths|mismatch|discrepan\w*|reconcile|verify|check the (total|math)|correct total|wrong total|balance)\b/i,
  },
  {
    intent: 'invoice-number',
    pattern: /\b(invoice number|invoice no\.?|receipt number|reference|ref number|transaction id|document number)\b/i,
  },
  {
    intent: 'items',
    pattern: /\b(line items?|items?|products?|charges?|list|breakdown|most expensive|largest|purchased|bought|bought|what was bought)\b/i,
  },
  { intent: 'tax', pattern: /\b(tax|taxes|vat)\b/i },
  {
    intent: 'total',
    pattern: /\b(total|amount due|grand total|how much|balance due|owed|owe|cost)\b/i,
  },
  { intent: 'date', pattern: /\b(when|date|dated|issued|issue)\b/i },
  {
    intent: 'merchant',
    pattern: /\b(who|merchant|vendor|supplier|seller|from whom|company|business|issued by)\b/i,
  },
  {
    intent: 'terms',
    pattern: /\b(terms|payment|notes?|warranty|returns?|refund|policy|due)\b/i,
  },
]

const OUT_OF_DOMAIN =
  /\b(revenue|profit|profits|earnings|ceo|founder|headcount|employees|staff|stock price|share price|competitors?|market share|forecast|predict\w*|weather|salary|salaries|roadmap|valuation|funding|investors?|lawsuit|lawsuits|net worth|last year|next quarter|next year)\b/i

function text(value: string): AnswerSegment {
  return { kind: 'text', text: value }
}

function detectIntents(question: string): Intent[] {
  const matched = new Set<Intent>()
  const normalized = question.replace(/[’']/g, "'")
  for (const { intent, pattern } of INTENT_PATTERNS) {
    if (pattern.test(normalized) && !matched.has(intent)) matched.add(intent)
  }
  return RENDER_ORDER.filter((intent) => matched.has(intent))
}

class SegmentBuilder {
  segments: AnswerSegment[] = []
  citations: Record<string, Citation> = {}

  text(value: string): this {
    this.segments.push(text(value))
    return this
  }

  cite(region: RegionId, label: string): this {
    const id = `cite-${region}`
    if (!this.citations[id]) {
      this.citations[id] = { id, page: 1, region, label }
    }
    this.segments.push({ kind: 'citation', citationId: id })
    return this
  }
}

function listLineItems(invoice: Invoice, builder: SegmentBuilder): void {
  const { currency } = invoice
  const items = invoice.lineItems
  if (items.length === 0) {
    builder.text('No line items were extracted from this document. ')
    return
  }

  builder.text(
    items.length === 1
      ? 'There is 1 line item on this document: '
      : `There are ${items.length} line items on this document: `,
  )

  const ranked = [...items].sort((a, b) => b.total - a.total)
  const shown = ranked.slice(0, 5)
  shown.forEach((item, index) => {
    const separator = index === 0 ? '' : '; '
    builder.text(
      `${separator}${item.description} — ${item.quantity} × ${formatUnitPrice(item.unitPrice, currency.value)} = ${formatCurrency(item.total, currency.value)}`,
    )
  })
  if (ranked.length > shown.length) {
    builder.text(`; and ${ranked.length - shown.length} more`)
  }
  builder.text(' ').cite('items', 'Line Items').text('. ')

  const largest = ranked[0]
  builder.text(
    `The largest line is ${largest.description} at ${formatCurrency(largest.total, currency.value)}. `,
  )
}

function buildGroundedAnswer(invoice: Invoice, intents: Intent[]): SegmentBuilder {
  const builder = new SegmentBuilder()
  const currency = invoice.currency.value
  const noun = invoice.kind === 'invoice' ? 'invoice' : 'receipt'
  const math = checkMath(invoice)

  for (const intent of intents) {
    if (builder.segments.length >= 12) break

    switch (intent) {
      case 'merchant': {
        builder
          .text(`This ${noun} was issued by ${invoice.merchant.value} `)
          .cite('merchant', 'Merchant')
          .text('. ')
        if (invoice.billTo && invoice.billTo.name.toLowerCase() !== 'walk-in customer') {
          builder.text(`It is billed to ${invoice.billTo.name}. `)
        }
        break
      }
      case 'invoice-number': {
        const reference = invoice.invoiceNumber.value || 'not legible'
        builder
          .text(`The reference number printed on the ${noun} is ${reference} `)
          .cite('merchant', 'Header')
          .text('. ')
        break
      }
      case 'date': {
        builder
          .text(`The document is dated ${formatDate(invoice.date.value)} `)
          .cite('date', 'Date')
          .text('. ')
        break
      }
      case 'items': {
        listLineItems(invoice, builder)
        break
      }
      case 'tax': {
        if (invoice.tax.value === 0) {
          builder
            .text(`No tax is charged: the "${invoice.taxLabel}" line is recorded at ${formatCurrency(0, currency)} `)
            .cite('tax', 'Tax')
            .text('. ')
        } else {
          builder
            .text(`Tax is ${formatCurrency(invoice.tax.value, currency)} under "${invoice.taxLabel}" `)
            .cite('tax', 'Tax')
            .text('. ')
        }
        break
      }
      case 'total': {
        builder
          .text(`The total due is ${formatCurrency(invoice.total.value, currency)} ${currency} `)
          .cite('total', 'Total')
          .text('. ')
        if (!math.balanced && !intents.includes('math-check')) {
          builder.text(
            `That figure does not reconcile with the subtotal plus tax, which comes to ${formatCurrency(math.computedTotal, currency)}. `,
          )
        }
        break
      }
      case 'math-check': {
        if (math.balanced) {
          builder
            .text('The arithmetic reconciles: subtotal ')
            .text(formatCurrency(invoice.subtotal.value, currency))
            .text(' ')
            .cite('subtotal', 'Subtotal')
            .text(' + tax ')
            .text(formatCurrency(invoice.tax.value, currency))
            .text(' ')
            .cite('tax', 'Tax')
            .text(` = ${formatCurrency(math.computedTotal, currency)}, which matches the printed total of ${formatCurrency(invoice.total.value, currency)} `)
            .cite('total', 'Total')
            .text('. ')
        } else {
          const direction = math.difference > 0 ? 'higher' : 'lower'
          builder
            .text('The arithmetic does not add up. Subtotal ')
            .text(formatCurrency(invoice.subtotal.value, currency))
            .text(' ')
            .cite('subtotal', 'Subtotal')
            .text(' + tax ')
            .text(formatCurrency(invoice.tax.value, currency))
            .text(' ')
            .cite('tax', 'Tax')
            .text(` = ${formatCurrency(math.computedTotal, currency)}, but the document prints a total of ${formatCurrency(invoice.total.value, currency)} `)
            .cite('total', 'Total')
            .text(
              ` — ${formatCurrency(Math.abs(math.difference), currency)} ${direction} than the math allows. Recommended correction: set the total to ${formatCurrency(math.computedTotal, currency)}. `,
            )
        }
        break
      }
      case 'terms': {
        const terms = invoice.details.find((detail) => /term/i.test(detail.label))
        if (terms) {
          builder.text(`Payment terms are ${terms.value}. `)
        }
        if (invoice.notes.length > 0) {
          builder.text(`The notes read: “${invoice.notes[0]}” `)
        } else if (!terms) {
          builder.text('No payment terms are printed on this document. ')
        }
        break
      }
    }
  }

  // Trim the trailing space so the final sentence closes cleanly.
  const last = builder.segments[builder.segments.length - 1]
  if (last && last.kind === 'text') last.text = last.text.replace(/\s+$/, '')
  return builder
}

function buildRefusal(invoice: Invoice, outOfDomain: boolean): SegmentBuilder {
  const builder = new SegmentBuilder()
  const noun = invoice.kind === 'invoice' ? 'invoice' : 'receipt'
  builder
    .text(`I can't answer that from this ${noun}. `)
    .text(
      outOfDomain
        ? 'The question falls outside the scope of the document, and the gate blocked it before a draft was written. '
        : 'The retrieval step found no passage that supports an answer, and the gate blocked the request before a draft was written. ',
    )
    .text('Try asking about the total, tax, line items, or dates on this document.')
  return builder
}

function textLength(segments: AnswerSegment[]): number {
  return segments.reduce((sum, seg) => (seg.kind === 'text' ? sum + seg.text.length : sum), 0)
}

export function buildChatPlan(invoice: Invoice, question: string): ChatAnswerPlan {
  const seed = hashString(`${invoice.id}:${question.toLowerCase()}`)
  const intents = detectIntents(question)
  const outOfDomain = OUT_OF_DOMAIN.test(question)
  const refused = outOfDomain || intents.length === 0

  const builder = refused
    ? buildRefusal(invoice, outOfDomain)
    : buildGroundedAnswer(invoice, intents)
  const builderSegments = builder.segments

  const completionTokens = refused
    ? 22 + (seed % 9)
    : Math.max(52, Math.round(textLength(builderSegments) / 3.6))
  const draftPromptTokens = refused ? 0 : 1180 + (seed % 240)
  const criticCompletionTokens = refused ? 0 : 32 + (seed % 18)
  const embeddingTokens = 12 + (seed % 9)

  const retrieveMs = 188 + (seed % 104)
  const gateMs = 42 + (seed % 34)
  const draftMs = refused ? 0 : 640 + (seed % 240) + (intents.includes('items') ? invoice.lineItems.length * 22 : 0)
  const criticMs = refused ? 0 : 264 + (seed % 148)

  const math = checkMath(invoice)
  const topScore = refused ? 0.29 + ((seed % 13) / 100) : 0.81 + ((seed % 12) / 100)
  const intentLabel = refused ? 'none' : intents.join(', ')

  const steps: TraceStep[] = [
    {
      id: 'retrieve',
      label: 'Retrieve',
      detail: refused
        ? `Hybrid BM25 + vector · top-k=4 · best score ${topScore.toFixed(2)} < τ 0.72`
        : `Hybrid BM25 + vector · top-k=4 · ${Math.max(2, intents.length + 1)} chunks pass τ 0.72`,
      latencyMs: retrieveMs,
      promptTokens: embeddingTokens,
      completionTokens: 0,
    },
    {
      id: 'gate',
      label: 'Gate',
      detail: refused
        ? 'Blocked — no supporting passage, refusing before draft'
        : `In scope · intent [${intentLabel}]`,
      latencyMs: gateMs,
      promptTokens: 0,
      completionTokens: 0,
      blocked: refused,
    },
    {
      id: 'draft',
      label: 'Draft',
      detail: refused
        ? 'Skipped — the gate blocked this question'
        : `Streaming from ${invoice.model}`,
      latencyMs: draftMs,
      promptTokens: draftPromptTokens,
      completionTokens,
      skipped: refused,
    },
    {
      id: 'critic',
      label: 'Critic',
      detail: refused
        ? 'Skipped — nothing was drafted'
        : !math.balanced
          ? 'Recomputed subtotal + tax · mismatch confirmed, flagged for review'
          : 'Every claim traced to a cited chunk · 0 retries',
      latencyMs: criticMs,
      promptTokens: refused ? 0 : draftPromptTokens + completionTokens,
      completionTokens: criticCompletionTokens,
      skipped: refused,
    },
  ]

  const latencyMs = steps.reduce((sum, step) => sum + step.latencyMs, 0) + (refused ? 150 : 0)
  const promptTokens = refused ? embeddingTokens : draftPromptTokens
  const totalCompletion = refused ? completionTokens : completionTokens + criticCompletionTokens

  const refusalReason = refused
    ? outOfDomain
      ? 'Out-of-domain question — no supporting passage in the document.'
      : 'No retrieved chunk cleared the relevance gate.'
    : undefined

  return {
    refused,
    refusalReason,
    segments: builderSegments,
    citations: builder.citations,
    steps,
    latencyMs,
    promptTokens,
    completionTokens: totalCompletion,
  }
}

export function getSuggestedQuestions(invoice: Invoice): string[] {
  const noun = invoice.kind === 'invoice' ? 'invoice' : 'receipt'
  const vendor = invoice.merchant.value.replace(/[,.]?\s*(Inc\.?|LLC|LLP|Co\.?|Ltd\.?)$/i, '')
  return [
    `What is the total due on this ${noun}?`,
    'List the line items and their prices.',
    'Does the arithmetic add up?',
    `What was ${vendor}'s net profit last year?`,
  ]
}

export function describeDifference(invoice: Invoice): number {
  return roundCurrency(checkMath(invoice).difference)
}
