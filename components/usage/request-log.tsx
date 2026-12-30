'use client'

import { Workflow } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatLatency, formatTimestamp } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { RequestLogEntry, RequestOutcome } from '@/types/usage'

const OUTCOME_META: Record<RequestOutcome, { label: string; className: string }> = {
  ok: { label: '200 OK', className: 'border-success/25 bg-success/10 text-success' },
  fallback: {
    label: '429 Fallback',
    className: 'border-warning/40 bg-warning/15 text-warning-foreground dark:text-warning',
  },
  refused: { label: 'Refused', className: 'border-primary/25 bg-primary/10 text-primary' },
}

interface RequestLogProps {
  entries: RequestLogEntry[]
  onInspect: (entry: RequestLogEntry) => void
}

export function RequestLog({ entries, onInspect }: RequestLogProps) {
  return (
    <section
      aria-label="Recent request log"
      className="overflow-hidden rounded-xl border border-border bg-card"
    >
      <header className="flex flex-wrap items-end justify-between gap-2 border-b border-border p-4">
        <div>
          <p className="eyebrow">Request log</p>
          <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">Recent requests</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Latest {entries.length} of today&apos;s 148 requests · UTC
        </p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th scope="col" className="px-4 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Request</th>
              <th scope="col" className="px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Stage</th>
              <th scope="col" className="px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Model</th>
              <th scope="col" className="px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Status</th>
              <th scope="col" className="px-3 py-2.5 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Latency</th>
              <th scope="col" className="px-3 py-2.5 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Tokens</th>
              <th scope="col" className="px-4 py-2.5 text-right font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">Trace</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const outcome = OUTCOME_META[entry.outcome]
              return (
                <tr
                  key={entry.id}
                  className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3">
                    <p className="font-mono text-[12px] text-foreground">{entry.id}</p>
                    <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">
                      {formatTimestamp(entry.timestamp)} · {entry.document}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-foreground">{entry.stage}</td>
                  <td className="px-3 py-3">
                    <p className="text-[12.5px] text-foreground">{entry.provider}</p>
                    <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">{entry.model}</p>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-medium whitespace-nowrap',
                        outcome.className,
                      )}
                    >
                      {outcome.label}
                    </span>
                  </td>
                  <td className="numeric px-3 py-3 text-right font-mono text-[12px]">
                    {formatLatency(entry.latencyMs)}
                  </td>
                  <td className="numeric px-3 py-3 text-right font-mono text-[12px]">
                    <span className="text-foreground">{entry.promptTokens.toLocaleString('en-US')}</span>
                    <span className="mx-1 text-muted-foreground/60">→</span>
                    <span className="text-muted-foreground">{entry.completionTokens}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => onInspect(entry)}
                      aria-label={`View graph trace for ${entry.id}`}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Workflow />
                      View
                    </Button>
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
