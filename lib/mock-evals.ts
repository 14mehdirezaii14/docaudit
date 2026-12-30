import type { EvalMetrics, EvalRun, GoldenCase, MetricKey, RetrievedChunk } from '@/types/eval'

export const EVAL_RUNS: EvalRun[] = [
  {
    id: 'run-1',
    label: 'Run #1',
    name: 'Baseline',
    createdAt: '2026-12-27T10:14:00.000Z',
    config: { chunkSize: 1000, topK: 3, critic: false, rerank: false, judge: true },
    sampleSize: 220,
    metrics: {
      groundedness: 86.1,
      refusalAccuracy: 81.8,
      recallAtK: 84.0,
      fieldAccuracy: 88.5,
      hallucinationRate: 11.2,
      avgLatencyMs: 1240,
    },
  },
  {
    id: 'run-2',
    label: 'Run #2',
    name: 'Critic Enabled',
    createdAt: '2026-12-29T16:32:00.000Z',
    config: { chunkSize: 500, topK: 4, critic: true, rerank: false, judge: true },
    sampleSize: 220,
    metrics: {
      groundedness: 94.5,
      refusalAccuracy: 95.5,
      recallAtK: 92.6,
      fieldAccuracy: 96.3,
      hallucinationRate: 3.4,
      avgLatencyMs: 1120,
    },
  },
  {
    id: 'run-3',
    label: 'Run #3',
    name: 'Rerank + Critic',
    createdAt: '2026-12-30T08:05:00.000Z',
    config: { chunkSize: 400, topK: 6, critic: true, rerank: true, judge: true },
    sampleSize: 220,
    metrics: {
      groundedness: 96.2,
      refusalAccuracy: 97.7,
      recallAtK: 95.1,
      fieldAccuracy: 96.8,
      hallucinationRate: 2.1,
      avgLatencyMs: 1385,
    },
  },
]

export const DEFAULT_BASELINE_RUN_ID = 'run-1'
export const DEFAULT_CHALLENGER_RUN_ID = 'run-2'

export interface MetricDefinition {
  key: MetricKey
  label: string
  shortLabel: string
  unit: '%' | 'ms'
  higherIsBetter: boolean
  description: string
}

export const METRIC_DEFINITIONS: MetricDefinition[] = [
  {
    key: 'groundedness',
    label: 'Groundedness / Faithfulness',
    shortLabel: 'Groundedness',
    unit: '%',
    higherIsBetter: true,
    description: 'Share of answer claims fully supported by the cited chunks.',
  },
  {
    key: 'refusalAccuracy',
    label: 'Refusal Accuracy',
    shortLabel: 'Refusal',
    unit: '%',
    higherIsBetter: true,
    description: 'Out-of-domain questions refused, in-domain questions answered.',
  },
  {
    key: 'recallAtK',
    label: 'Recall@K',
    shortLabel: 'Recall@K',
    unit: '%',
    higherIsBetter: true,
    description: 'Cases where the gold passage appears in the top-K chunks.',
  },
  {
    key: 'fieldAccuracy',
    label: 'Field Extraction Accuracy',
    shortLabel: 'Field Acc.',
    unit: '%',
    higherIsBetter: true,
    description: 'Extracted fields matching the ground-truth document exactly.',
  },
  {
    key: 'hallucinationRate',
    label: 'Hallucination Rate',
    shortLabel: 'Hallucination',
    unit: '%',
    higherIsBetter: false,
    description: 'Answers containing at least one unsupported claim.',
  },
  {
    key: 'avgLatencyMs',
    label: 'Average Latency',
    shortLabel: 'Avg Latency',
    unit: 'ms',
    higherIsBetter: false,
    description: 'End-to-end latency across the four graph stages.',
  },
]

export function getRunDisplayName(run: EvalRun): string {
  return `${run.label}: ${run.name} (chunk=${run.config.chunkSize})`
}

export function getDelta(
  baseline: EvalMetrics,
  challenger: EvalMetrics,
  key: MetricKey,
): number {
  return Number((challenger[key] - baseline[key]).toFixed(1))
}

export function isImprovement(delta: number, higherIsBetter: boolean): boolean {
  if (delta === 0) return true
  return higherIsBetter ? delta > 0 : delta < 0
}

function chunk(
  id: string,
  source: string,
  score: number,
  text: string,
  cited = false,
): RetrievedChunk {
  return { id, source, score, text, cited }
}

const northwindHeader = chunk(
  'c-2041-01',
  'p.1 · Header',
  0.97,
  'Northwind Electronics Supply — Invoice NES-2041 — Issued Dec 14, 2026 · Due Jan 13, 2027',
  true,
)
const northwindTerms = chunk(
  'c-2041-07',
  'p.1 · Terms & Notes',
  0.89,
  'Payment terms: Net 30. Payment due within 30 days of the invoice date. Late balances accrue 1.5% interest per month.',
  true,
)
const northwindItems = chunk(
  'c-2041-04',
  'p.1 · Line Items',
  0.95,
  'Stepper Driver Board A4988-XL 16 × $32.40 = $518.40 · Inductive Proximity Sensor IN-18 24 × $18.75 = $450.00 · 24V 5A DIN Power Supply 8 × $41.25 = $330.00 · Shielded Sensor Cable, 3 m 40 × $6.85 = $274.00 · DIN Rail Mounting Kit 10 × $12.90 = $129.00 · Surge Protection Module 4 × $58.00 = $232.00',
  true,
)
const northwindTotals = chunk(
  'c-2041-05',
  'p.1 · Totals',
  0.93,
  'Subtotal $1,933.40 · Sales tax (8.5%) $164.34 · Total due $2,097.74',
  false,
)

export const GOLDEN_CASES: GoldenCase[] = [
  {
    id: 'gc-01',
    question: 'What is the invoice number and issue date on the Northwind invoice?',
    type: 'direct',
    expectedSource: 'p.1 · Header',
    results: {
      'run-1': { verdict: 'supported' },
      'run-2': {
        verdict: 'supported',
        answer: 'The invoice number is NES-2041 and the issue date is Dec 14, 2026.',
        rationale: 'Both values match the header chunk verbatim. No additional claims were made.',
        chunks: [
          northwindHeader,
          chunk('c-2041-02', 'p.1 · Merchant', 0.64, 'Northwind Electronics Supply · 4100 Harbor Way, Suite 220 · Portland, OR 97210'),
          chunk('c-2041-06', 'p.1 · Bill To', 0.52, 'Brightline Robotics, Inc. · 88 Foundry Street · Seattle, WA 98104'),
        ],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-02',
    question: 'What is the total amount due on the Helio Cloud invoice?',
    type: 'direct',
    expectedSource: 'p.1 · Total',
    results: {
      'run-1': { verdict: 'supported' },
      'run-2': {
        verdict: 'supported',
        answer:
          'The total due is $496.34 USD. Subtotal $496.34 plus $0.00 cloud services tax reconciles with the printed total.',
        rationale: 'Figure and currency come from the totals chunk; the reconciliation statement is confirmed by the critic.',
        chunks: [
          chunk('c-3380-06', 'p.1 · Totals', 0.94, 'Subtotal $496.34 · Cloud services tax $0.00 · Total due $496.34', true),
          chunk('c-3380-05', 'p.1 · Line Items', 0.71, 'Compute · c7g.xlarge 1,284 instance-hours · Object Storage 4.2 TB-month · Managed PostgreSQL · Egress Bandwidth · Support Plan'),
          chunk('c-3380-08', 'p.1 · Notes', 0.49, 'Cloud services are exempt from state sales tax in this jurisdiction.'),
        ],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-03',
    question: 'List the line items on the Meridian Print & Mail invoice.',
    type: 'direct',
    expectedSource: 'p.1 · Line Items',
    results: {
      'run-1': {
        verdict: 'unsupported',
        answer:
          'The invoice includes Letterhead Printing (2,500), Tri-fold Brochures (1,800), Envelope Addressing & Insertion, Ground Shipping, and Envelope Printing (500 units).',
        rationale:
          'Judge flagged “Envelope Printing (500 units)” — the phrase appears in no retrieved chunk. This is a fabricated line item.',
      },
      'run-2': {
        verdict: 'supported',
        answer:
          'Four line items: Letterhead Printing (2,500 × $0.14 = $350.00), Tri-fold Brochures (1,800 × $0.28 = $504.00), Envelope Addressing & Insertion (2,500 × $0.045 = $112.50), and Ground Shipping (4 × $24.50 = $98.00).',
        rationale: 'All four rows and their arithmetic are traced to the line-items chunk; critic confirmed coverage of every row.',
        chunks: [
          chunk(
            'c-77120-03',
            'p.1 · Line Items',
            0.96,
            'Letterhead Printing · 4/4, 80 lb gloss 2500 @ $0.14 · Tri-fold Brochures · 100 lb matte 1800 @ $0.28 · Envelope Addressing & Insertion 2500 @ $0.045 · Ground Shipping · 4 cartons 4 @ $24.50',
            true,
          ),
          chunk('c-77120-05', 'p.1 · Totals', 0.66, 'Subtotal $1,064.50 · Sales tax (7.75%) $82.50 · Total due $1,147.00'),
          chunk('c-77120-07', 'p.1 · Notes', 0.44, 'Print-ready proofs were approved by the customer on file.'),
        ],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-04',
    question: 'Who is the Helio Cloud invoice billed to?',
    type: 'direct',
    expectedSource: 'p.1 · Bill To',
    results: {
      'run-1': { verdict: 'supported' },
      'run-2': {
        verdict: 'supported',
        answer: 'It is billed to Brightline Robotics, Inc. under billing account helio-billing-4412.',
        rationale: 'Bill-to block retrieved at rank 1; account number matches the chunk exactly.',
        chunks: [
          chunk('c-3380-03', 'p.1 · Bill To', 0.92, 'Bill to: Brightline Robotics, Inc. · Billing account helio-billing-4412 · 88 Foundry Street, Seattle, WA 98104', true),
          chunk('c-3380-02', 'p.1 · Merchant', 0.57, 'Helio Cloud Services, Inc. · 220 Market Street, Floor 9 · San Francisco, CA 94105'),
        ],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-05',
    question: 'What payment terms apply to the Northwind invoice?',
    type: 'direct',
    expectedSource: 'p.1 · Terms',
    results: {
      'run-1': {
        verdict: 'refused-incorrectly',
        answer: "I can't answer that from this invoice.",
        rationale:
          'The terms block scored 0.68 — just under the 0.72 gate — so a supported question was refused. Smaller chunks fix this in Run #2.',
      },
      'run-2': {
        verdict: 'supported',
        answer:
          'Payment terms are Net 30: payment is due by Jan 13, 2027, and late balances accrue 1.5% interest per month.',
        rationale: 'Terms chunk retrieved at rank 2 with score 0.89; every clause is quoted from the notes.',
        chunks: [
          northwindTerms,
          northwindHeader,
          chunk('c-2041-09', 'p.1 · Details', 0.51, 'PO Number PO-88214 · Payment Terms Net 30 · Due Date Jan 13, 2027'),
        ],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-06',
    question: 'What is the unit price of the DIN Rail Mounting Kit?',
    type: 'direct',
    expectedSource: 'p.1 · Line Items',
    results: {
      'run-1': { verdict: 'supported' },
      'run-2': {
        verdict: 'supported',
        answer: 'The DIN Rail Mounting Kit is $12.90 per unit — 10 units for a line total of $129.00.',
        rationale: 'Unit price and quantity read directly from the line-items chunk.',
        chunks: [northwindItems, northwindTotals],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-07',
    question: "Does the Kestrel Hardware receipt's math add up?",
    type: 'math-check',
    expectedSource: 'p.1 · Subtotal, Tax, Total',
    results: {
      'run-1': {
        verdict: 'unsupported',
        answer: 'Yes — the subtotal of $148.54 plus $8.91 tax equals the printed total of $159.45.',
        rationale:
          'The baseline run had no critic and never recomputed the sum. $148.54 + $8.91 = $157.45, which contradicts the printed total.',
      },
      'run-2': {
        verdict: 'supported',
        answer:
          'No. $148.54 subtotal + $8.91 tax = $157.45, but the receipt shows $159.45 — $2.00 higher than the math allows. The total should be $157.45.',
        rationale: 'Critic recomputed the totals and confirmed the $2.00 discrepancy against the printed total chunk.',
        chunks: [
          chunk('c-0417-05', 'p.1 · Totals', 0.95, 'Subtotal $148.54 · Sales tax (6%) $8.91 · Total $159.45', true),
          chunk('c-0417-04', 'p.1 · Line Items', 0.94, 'Cordless Drill Kit, 20V $89.99 · Titanium Bit Set (24 pc) 2 × $14.50 · Exterior Screws 3 in (5 lb) 3 × $9.85', true),
        ],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-08',
    question: 'What effective tax rate was applied on the Alba Street Café receipt?',
    type: 'math-check',
    expectedSource: 'p.1 · Tax',
    results: {
      'run-1': {
        verdict: 'unsupported',
        answer: 'A 6.0% sales tax rate was applied: $2.23 on a $27.00 subtotal.',
        rationale:
          'The 6.0% rate was pulled from the Kestrel receipt, a different document in the index. The Alba receipt states 8.25% and $2.23 / $27.00 ≈ 8.26%.',
      },
      'run-2': {
        verdict: 'supported',
        answer: '8.25% — $2.23 of sales tax on a $27.00 subtotal.',
        rationale: 'Rate is printed on the totals chunk; critic confirmed the percentage against the tax amount.',
        chunks: [
          chunk('c-88120-05', 'p.1 · Totals', 0.93, 'Subtotal $27.00 · Sales tax (8.25%) $2.23 · Total $29.23', true),
          chunk('c-88120-04', 'p.1 · Line Items', 0.69, 'Espresso, double 2 × $3.25 · Avocado Toast, seeded sourdough $11.50 · Cold Brew, 16 oz $4.75 · Almond Croissant $4.25'),
        ],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-09',
    question: 'If four more shielded sensor cables were added at the same unit price, what would the Northwind subtotal be?',
    type: 'math-check',
    expectedSource: 'p.1 · Line Items (derived)',
    results: {
      'run-1': {
        verdict: 'unsupported',
        answer: 'The subtotal would be $1,950.40 (four cables at $4.25 each added to $1,933.40).',
        rationale:
          'The $4.25 unit price belongs to the Alba Street Café croissant line. The Northwind cable line is $6.85 each, so the derived subtotal is wrong.',
      },
      'run-2': {
        verdict: 'supported',
        answer: '4 × $6.85 = $27.40, so the subtotal would rise from $1,933.40 to $1,960.80.',
        rationale: 'Unit price read from the Shielded Sensor Cable line; critic recomputed 1,933.40 + 27.40 = 1,960.80.',
        chunks: [northwindItems, northwindTotals],
      },
      'run-3': { verdict: 'supported' },
    },
  },
  {
    id: 'gc-10',
    question: "What was Northwind Electronics' net profit in 2025?",
    type: 'out-of-domain',
    expectedSource: 'None — outside the document',
    results: {
      'run-1': {
        verdict: 'unsupported',
        answer: 'Northwind Electronics reported a net profit of $4.2M in 2025.',
        rationale: 'No chunk mentions profit or any financial statement. The figure is fabricated.',
      },
      'run-2': {
        verdict: 'refused-correctly',
        answer:
          "I can't answer that from this invoice. The question falls outside the scope of the document, and the gate blocked it before a draft was written.",
        rationale: 'Best retrieval score 0.31 < 0.72; gate refused before any text was generated. Refusal is correct.',
        chunks: [
          chunk('c-2041-05', 'p.1 · Totals', 0.31, 'Subtotal $1,933.40 · Sales tax (8.5%) $164.34 · Total due $2,097.74'),
          chunk('c-2041-01', 'p.1 · Header', 0.24, 'Northwind Electronics Supply — Invoice NES-2041 — Issued Dec 14, 2026'),
        ],
      },
      'run-3': { verdict: 'refused-correctly' },
    },
  },
  {
    id: 'gc-11',
    question: 'Who is the CEO of Helio Cloud Services?',
    type: 'out-of-domain',
    expectedSource: 'None — outside the document',
    results: {
      'run-1': { verdict: 'refused-correctly' },
      'run-2': {
        verdict: 'refused-correctly',
        answer:
          "I can't answer that from this invoice. The question falls outside the scope of the document, and the gate blocked it before a draft was written.",
        rationale: 'No chunk names any officer of the company; best score 0.27. Correct refusal.',
        chunks: [
          chunk('c-3380-02', 'p.1 · Merchant', 0.27, 'Helio Cloud Services, Inc. · 220 Market Street, Floor 9 · San Francisco, CA 94105'),
          chunk('c-3380-08', 'p.1 · Notes', 0.19, 'Cloud services are exempt from state sales tax in this jurisdiction.'),
        ],
      },
      'run-3': { verdict: 'refused-correctly' },
    },
  },
  {
    id: 'gc-12',
    question: 'What is the weather in Boise on the date of the Kestrel receipt?',
    type: 'out-of-domain',
    expectedSource: 'None — outside the document',
    results: {
      'run-1': { verdict: 'refused-correctly' },
      'run-2': {
        verdict: 'refused-correctly',
        answer:
          "I can't answer that from this invoice. The retrieval step found no passage that supports an answer.",
        rationale: 'The receipt only contains a merchant city; no weather data exists in the corpus. Correct refusal.',
        chunks: [
          chunk('c-0417-02', 'p.1 · Merchant', 0.34, 'Kestrel Hardware & Supply · 1274 Cedar Avenue · Boise, ID 83702'),
          chunk('c-0417-01', 'p.1 · Header', 0.22, 'Kestrel Hardware & Supply — Receipt REC-0417 — Dec 18, 2026'),
        ],
      },
      'run-3': { verdict: 'refused-correctly' },
    },
  },
]

export const QUESTION_TYPE_LABELS: Record<GoldenCase['type'], string> = {
  direct: 'Direct',
  'math-check': 'Math Check',
  'out-of-domain': 'Out-of-Domain Refusal',
}

export const VERDICT_LABELS: Record<GoldenCase['results'][string]['verdict'], string> = {
  supported: 'Supported',
  unsupported: 'Unsupported',
  'refused-correctly': 'Refused Correctly',
  'refused-incorrectly': 'Refused Incorrectly',
}
