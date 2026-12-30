export type EvalQuestionType = 'direct' | 'math-check' | 'out-of-domain'

export type Verdict =
  | 'supported'
  | 'unsupported'
  | 'refused-correctly'
  | 'refused-incorrectly'

export interface RetrievedChunk {
  id: string
  source: string
  score: number
  text: string
  cited: boolean
}

export interface EvalCaseResult {
  verdict: Verdict
  answer?: string
  rationale?: string
  chunks?: RetrievedChunk[]
}

export interface RunConfig {
  chunkSize: number
  topK: number
  critic: boolean
  rerank: boolean
  judge: boolean
}

export interface EvalMetrics {
  groundedness: number
  refusalAccuracy: number
  recallAtK: number
  fieldAccuracy: number
  hallucinationRate: number
  avgLatencyMs: number
}

export type MetricKey = keyof EvalMetrics

export interface EvalRun {
  id: string
  label: string
  name: string
  createdAt: string
  config: RunConfig
  sampleSize: number
  metrics: EvalMetrics
}

export interface GoldenCase {
  id: string
  question: string
  type: EvalQuestionType
  expectedSource: string
  results: Record<string, EvalCaseResult>
}
