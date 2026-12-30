'use client'

import { formatCompact, formatLatency, formatNumber, formatTokens } from '@/lib/format'
import { getStageShare } from '@/lib/usage-utils'
import { cn } from '@/lib/utils'
import type { ProviderRow, StageRow } from '@/types/usage'

function ProviderTable({ rows }: { rows: ProviderRow[] }) {
  return (
    <section
      aria-label="Breakdown by model and provider"
      className="overflow-hidden rounded-xl border border-border bg-card"
    >
      <header className="border-b border-border p-4">
        <p className="eyebrow">By model / provider</p>
        <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">Routing mix</h2>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th scope="col" className="px-4 py-2 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Provider</th>
              <th scope="col" className="px-3 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Requests</th>
              <th scope="col" className="px-3 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Tokens</th>
              <th scope="col" className="px-3 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Avg latency</th>
              <th scope="col" className="px-4 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Est. cost</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.provider} className="border-b border-border/70 last:border-b-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'size-2 rounded-full',
                        row.fallbackRequests > 0 ? 'bg-chart-2' : 'bg-chart-1',
                      )}
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{row.provider}</p>
                      <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">
                        {row.model} · {row.role}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="numeric px-3 py-3 text-right font-mono text-[12px]">
                  {formatNumber(row.requests)}
                </td>
                <td
                  className="numeric px-3 py-3 text-right font-mono text-[12px]"
                  title={`${formatTokens(row.inputTokens)} input · ${formatTokens(row.outputTokens)} output`}
                >
                  {formatCompact(row.inputTokens + row.outputTokens)}
                </td>
                <td className="numeric px-3 py-3 text-right font-mono text-[12px]">
                  {formatLatency(row.avgLatencyMs)}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className="numeric block font-mono text-[12px]"
                    title="Billed at $0.00 under the current free tier; list price shown"
                  >
                    ${row.estCostUsd.toFixed(2)}
                  </span>
                  {row.freeTier ? (
                    <span className="mt-1 inline-block rounded-md border border-success/25 bg-success/10 px-1.5 py-0.5 font-mono text-[9.5px] whitespace-nowrap text-success">
                      free tier
                    </span>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function StageTable({ rows }: { rows: StageRow[] }) {
  const totalRequests = rows.reduce((sum, row) => sum + row.requests, 0)

  return (
    <section
      aria-label="Breakdown by workflow stage"
      className="overflow-hidden rounded-xl border border-border bg-card"
    >
      <header className="border-b border-border p-4">
        <p className="eyebrow">By workflow stage</p>
        <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">Where tokens go</h2>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th scope="col" className="px-4 py-2 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Stage</th>
              <th scope="col" className="px-3 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Requests</th>
              <th scope="col" className="px-3 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">In / out tokens</th>
              <th scope="col" className="px-3 py-2 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Avg latency</th>
              <th scope="col" className="w-[132px] px-4 py-2 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const share = getStageShare(row.requests, totalRequests)
              return (
                <tr key={row.stage} className="border-b border-border/70 last:border-b-0">
                  <td className="px-4 py-3 font-medium text-foreground">{row.stage}</td>
                  <td className="numeric px-3 py-3 text-right font-mono text-[12px]">
                    {formatNumber(row.requests)}
                  </td>
                  <td
                    className="numeric px-3 py-3 text-right font-mono text-[12px]"
                    title={`${formatTokens(row.inputTokens)} input · ${formatTokens(row.outputTokens)} output`}
                  >
                    <span className="text-foreground">{formatCompact(row.inputTokens)}</span>
                    <span className="mx-1 text-muted-foreground/60">/</span>
                    <span className="text-muted-foreground">{formatCompact(row.outputTokens)}</span>
                  </td>
                  <td className="numeric px-3 py-3 text-right font-mono text-[12px]">
                    {formatLatency(row.avgLatencyMs)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-chart-1"
                          style={{ width: `${Math.min(100, share)}%` }}
                        />
                      </div>
                      <span className="numeric w-10 text-right font-mono text-[11px] text-muted-foreground">
                        {share.toFixed(0)}%
                      </span>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function UsageBreakdowns({
  providers,
  stages,
}: {
  providers: ProviderRow[]
  stages: StageRow[]
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ProviderTable rows={providers} />
      <StageTable rows={stages} />
    </div>
  )
}
