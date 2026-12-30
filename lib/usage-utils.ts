import type { ProviderRow, TokenPoint } from '@/types/usage'

export interface UsageSummary {
  inputTokens: number
  outputTokens: number
  totalTokens: number
  requests: number
  avgLatencyMs: number
  fallbackCount: number
  estSpendUsd: number
  avgTokensPerRequest: number
}

export function summarizeUsage(series: TokenPoint[], providers: ProviderRow[]): UsageSummary {
  const inputTokens = series.reduce((sum, point) => sum + point.input, 0)
  const outputTokens = series.reduce((sum, point) => sum + point.output, 0)
  const requests = series.reduce((sum, point) => sum + point.requests, 0)
  const providerRequests = providers.reduce((sum, row) => sum + row.requests, 0) || requests
  const weightedLatency =
    providers.reduce((sum, row) => sum + row.avgLatencyMs * row.requests, 0) / providerRequests
  const fallbackCount = providers.reduce((sum, row) => sum + row.fallbackRequests, 0)
  const estSpendUsd = providers.reduce((sum, row) => sum + row.estCostUsd, 0)

  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    requests,
    avgLatencyMs: Math.round(weightedLatency),
    fallbackCount,
    estSpendUsd,
    avgTokensPerRequest: requests > 0 ? Math.round((inputTokens + outputTokens) / requests) : 0,
  }
}

export function getStageShare(requests: number, totalRequests: number): number {
  if (totalRequests <= 0) return 0
  return Number(((requests / totalRequests) * 100).toFixed(1))
}
