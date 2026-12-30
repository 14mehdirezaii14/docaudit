'use client'

import { SlideOver } from '@/components/slide-over'
import { QUESTION_TYPE_LABELS } from '@/lib/mock-evals'
import { cn } from '@/lib/utils'
import type { EvalRun, GoldenCase } from '@/types/eval'
import { VerdictPill } from './verdict-pill'

interface CaseDrawerProps {
  caseItem: GoldenCase | null
  runs: EvalRun[]
  activeRun: EvalRun
  open: boolean
  onClose: () => void
}

export function CaseDrawer({ caseItem, runs, activeRun, open, onClose }: CaseDrawerProps) {
  const result = caseItem ? caseItem.results[activeRun.id] : undefined
  const chunks = result?.chunks ?? []

  return (
    <SlideOver
      open={open && caseItem !== null}
      onClose={onClose}
      eyebrow={caseItem ? `Golden case ${caseItem.id}` : 'Golden case'}
      title={caseItem ? caseItem.question : 'Case detail'}
    >
      {caseItem ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {QUESTION_TYPE_LABELS[caseItem.type]}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              Expected source: {caseItem.expectedSource}
            </span>
          </div>

          <section>
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">
                Generated answer · {activeRun.label} {activeRun.name}
              </p>
              {result ? <VerdictPill verdict={result.verdict} size="sm" /> : null}
            </div>
            {result?.answer ? (
              <blockquote className="mt-2 rounded-lg border border-border bg-muted/40 p-3.5 text-[13px] leading-relaxed text-foreground text-pretty">
                {result.answer}
              </blockquote>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                No full answer was recorded for this run in the sample set.
              </p>
            )}
            {result?.rationale ? (
              <div className="mt-3">
                <p className="eyebrow">Judge rationale</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground text-pretty">
                  {result.rationale}
                </p>
              </div>
            ) : null}
          </section>

          <section>
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">Retrieved chunks</p>
              <span className="font-mono text-[10px] text-muted-foreground">
                top-k={activeRun.config.topK} · τ 0.72
              </span>
            </div>
            {chunks.length > 0 ? (
              <ol className="mt-2 flex flex-col gap-2">
                {chunks.map((chunkItem, index) => {
                  const passesGate = chunkItem.score >= 0.72
                  return (
                    <li
                      key={chunkItem.id}
                      className={cn(
                        'rounded-lg border p-3',
                        chunkItem.cited
                          ? 'border-primary/25 bg-primary/[0.035]'
                          : 'border-border bg-card',
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] text-muted-foreground">
                          #{index + 1} · {chunkItem.id} · {chunkItem.source}
                        </span>
                        <span className="flex items-center gap-1.5">
                          {chunkItem.cited ? (
                            <span className="rounded-md border border-primary/25 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                              cited
                            </span>
                          ) : null}
                          <span className="numeric font-mono text-[10.5px] text-muted-foreground">
                            score {chunkItem.score.toFixed(2)}
                          </span>
                        </span>
                      </div>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.round(chunkItem.score * 100)}%`,
                            background: passesGate ? 'var(--primary)' : 'var(--muted-foreground)',
                          }}
                        />
                      </div>
                      <p className="mt-2 font-mono text-[11px] leading-relaxed text-foreground/85">
                        {chunkItem.text}
                      </p>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">
                No chunk detail was recorded for this case in this run.
              </p>
            )}
          </section>

          <section>
            <p className="eyebrow">Verdict by run</p>
            <ul className="mt-2 flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border">
              {runs.map((run) => {
                const runResult = caseItem.results[run.id]
                return (
                  <li key={run.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <span
                      className={cn(
                        'text-[12.5px]',
                        run.id === activeRun.id ? 'font-medium text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {run.label}: {run.name}{' '}
                      <span className="font-mono text-[10px] text-muted-foreground">
                        chunk={run.config.chunkSize} · critic {run.config.critic ? 'on' : 'off'}
                      </span>
                    </span>
                    {runResult ? (
                      <VerdictPill verdict={runResult.verdict} size="sm" />
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      ) : null}
    </SlideOver>
  )
}
