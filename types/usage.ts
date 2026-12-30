export type TraceStepId = 'retrieve' | 'gate' | 'draft' | 'critic' | 'failover'

export interface TraceStep {
  id: TraceStepId
  label: string
  detail: string
  latencyMs: number
  promptTokens: number
  completionTokens: number
  skipped?: boolean
  blocked?: boolean
}

export interface TokenPoint {
  date: string
  input: number
  output: number
  requests: number
}

export interface ProviderRow {
  provider: string
  model: string
  role: string
  requests: number
  inputTokens: number
  outputTokens: number
  avgLatencyMs: number
  fallbackRequests: number
  estCostUsd: number
  freeTier: boolean
}

export interface StageRow {
  stage: string
  requests: number
  inputTokens: number
  outputTokens: number
  avgLatencyMs: number
}

export type RequestOutcome = 'ok' | 'fallback' | 'refused'

export interface RequestLogEntry {
  id: string
  timestamp: string
  stage: string
  provider: string
  model: string
  outcome: RequestOutcome
  latencyMs: number
  promptTokens: number
  completionTokens: number
  document: string
  steps: TraceStep[]
}

export interface ModelIndicator {
  provider: string
  model: string
  fallbackLabel: string
}
