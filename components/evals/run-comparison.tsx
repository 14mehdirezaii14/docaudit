'use client'

import { ChevronDown } from 'lucide-react'
import { formatTimestamp } from '@/lib/format'
import { METRIC_DEFINITIONS, getDelta, getRunDisplayName } from '@/lib/mock-evals'
import { cn } from '@/lib/utils'
import type { EvalRun } from '@/types/eval'
import { DeltaBadge, formatMetricValue } from './delta-badge'

function configChips(run: EvalRun): string[] {
  return [
    `chunk=${run.config.chunkSize}`,
    `top-k=${run.config.topK}`,
    `critic ${run.config.critic ? 'on' : 'off'}`,
    `rerank ${run.config.rerank ? 'on' : 'off'}`,
    `judge ${run.config.judge ? 'on' : 'off'}`,
  ]
}

function RunCard({
  role,
  run,
  runs,
  tone,
  onSelect,
}: {
  role: string
  run: EvalRun
  runs: EvalRun[]
  tone: 'baseline' | 'challenger'
  onSelect: (runId: string) => void
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4',
        tone === 'challenger' ? 'border-primary/30 bg-primary/[0.035]' : 'border-border bg-card',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow">{role}</p>
        <span className="font-mono text-[10px] text-muted-foreground">
          n={run.sampleSize} · {formatTimestamp(run.createdAt)}
        </span>
      </div>

      <div className="relative mt-2">
        <label htmlFor={`run-select-${tone}`} className="sr-only">
          {role} run
        </label>
        <select
          id={`run-select-${tone}`}
          value={run.id}
          onChange={(event) => onSelect(event.target.value)}
          className="h-9 w-full appearance-none rounded-lg border border-input bg-card px-3 pr-9 text-[13px] font-medium outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {runs.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>
              {getRunDisplayName(candidate)}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {configChips(run).map((chip) => (
          <span
            key={chip}
            className={cn(
              'rounded-md border px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap',
              tone === 'challenger'
                ? 'border-primary/25 bg-card text-foreground'
                : 'border-border bg-muted/50 text-muted-foreground',
            )}
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  )
}

interface RunComparisonProps {
  runs: EvalRun[]
  baseline: EvalRun
  challenger: EvalRun
  onSelectBaseline: (runId: string) => void
  onSelectChallenger: (runId: string) => void
}

export function RunComparison({
  runs,
  baseline,
  challenger,
  onSelectBaseline,
  onSelectChallenger,
}: RunComparisonProps) {
  return (
    <section aria-label="Run comparison" className="overflow-hidden rounded-xl border border-border bg-card">
      <header className="flex flex-col gap-1.5 border-b border-border p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Run comparison</p>
          <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">
            Configuration A/B
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground text-pretty">
          Deltas are challenger minus baseline. Lower is better for latency and hallucination
          rate.
        </p>
      </header>

      <div className="grid gap-3 p-4 lg:grid-cols-2">
        <RunCard
          role="Baseline"
          run={baseline}
          runs={runs}
          tone="baseline"
          onSelect={onSelectBaseline}
        />
        <RunCard
          role="Challenger"
          run={challenger}
          runs={runs}
          tone="challenger"
          onSelect={onSelectChallenger}
        />
      </div>

      <dl className="grid gap-px border-t border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {METRIC_DEFINITIONS.map((definition) => {
          const delta = getDelta(baseline.metrics, challenger.metrics, definition.key)
          return (
            <div key={definition.key} className="bg-card p-4">
              <dt className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">{definition.label}</span>
                <DeltaBadge
                  delta={delta}
                  unit={definition.unit}
                  higherIsBetter={definition.higherIsBetter}
                />
              </dt>
              <dd className="numeric mt-1.5 font-mono text-[13px]">
                <span className="text-muted-foreground">
                  {formatMetricValue(baseline.metrics[definition.key], definition.unit)}
                </span>
                <span className="mx-1.5 text-muted-foreground/60" aria-hidden="true">
                  →
                </span>
                <span className="font-medium text-foreground">
                  {formatMetricValue(challenger.metrics[definition.key], definition.unit)}
                </span>
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
