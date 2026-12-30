'use client'

import { SlideOver } from '@/components/slide-over'
import { TraceSteps } from '@/components/trace-steps'
import { formatLatency, formatTimestamp } from '@/lib/format'
import type { RequestLogEntry } from '@/types/usage'

const OUTCOME_LABELS: Record<RequestLogEntry['outcome'], string> = {
  ok: '200 OK',
  fallback: '429 Fallback',
  refused: 'Refused',
}

interface RequestTraceDrawerProps {
  entry: RequestLogEntry | null
  open: boolean
  onClose: () => void
}

export function RequestTraceDrawer({ entry, open, onClose }: RequestTraceDrawerProps) {
  return (
    <SlideOver
      open={open && entry !== null}
      onClose={onClose}
      eyebrow={entry ? `Request ${entry.id}` : 'Request'}
      title={entry ? `${entry.stage} · ${entry.document}` : 'Request trace'}
    >
      {entry ? (
        <div className="flex flex-col gap-5">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border text-[12.5px]">
            <div className="bg-card px-3.5 py-3">
              <dt className="eyebrow">Timestamp</dt>
              <dd className="mt-1 font-mono text-[12px]">{formatTimestamp(entry.timestamp)} UTC</dd>
            </div>
            <div className="bg-card px-3.5 py-3">
              <dt className="eyebrow">Outcome</dt>
              <dd className="mt-1 font-medium">{OUTCOME_LABELS[entry.outcome]}</dd>
            </div>
            <div className="bg-card px-3.5 py-3">
              <dt className="eyebrow">Model</dt>
              <dd className="mt-1 font-mono text-[12px]">
                {entry.provider} · {entry.model}
              </dd>
            </div>
            <div className="bg-card px-3.5 py-3">
              <dt className="eyebrow">Latency</dt>
              <dd className="numeric mt-1 font-mono text-[12px]">{formatLatency(entry.latencyMs)}</dd>
            </div>
            <div className="bg-card px-3.5 py-3">
              <dt className="eyebrow">Prompt tokens</dt>
              <dd className="numeric mt-1 font-mono text-[12px]">
                {entry.promptTokens.toLocaleString('en-US')}
              </dd>
            </div>
            <div className="bg-card px-3.5 py-3">
              <dt className="eyebrow">Completion tokens</dt>
              <dd className="numeric mt-1 font-mono text-[12px]">
                {entry.completionTokens.toLocaleString('en-US')}
              </dd>
            </div>
          </dl>

          <section>
            <p className="eyebrow">Graph trace</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
              Recorded stages for this request, including any failover hop after a 429 rate
              limit.
            </p>
            <div className="mt-4">
              <TraceSteps steps={entry.steps} />
            </div>
          </section>
        </div>
      ) : null}
    </SlideOver>
  )
}
