'use client'

import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { ChevronRight, Search } from 'lucide-react'
import { QUESTION_TYPE_LABELS, VERDICT_LABELS } from '@/lib/mock-evals'
import { cn } from '@/lib/utils'
import type { EvalQuestionType, EvalRun, GoldenCase } from '@/types/eval'
import { VerdictPill } from './verdict-pill'

type TypeFilter = 'all' | EvalQuestionType

const TYPE_FILTERS: Array<{ value: TypeFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'direct', label: 'Direct' },
  { value: 'math-check', label: 'Math Check' },
  { value: 'out-of-domain', label: 'Out-of-Domain Refusal' },
]

interface GoldenTableProps {
  cases: GoldenCase[]
  baseline: EvalRun
  challenger: EvalRun
  onSelectCase: (caseItem: GoldenCase) => void
}

export function GoldenTable({ cases, baseline, challenger, onSelectCase }: GoldenTableProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    const map = new Map<TypeFilter, number>([['all', cases.length]])
    for (const caseItem of cases) {
      map.set(caseItem.type, (map.get(caseItem.type) ?? 0) + 1)
    }
    return map
  }, [cases])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return cases.filter((caseItem) => {
      if (typeFilter !== 'all' && caseItem.type !== typeFilter) return false
      if (!needle) return true
      return (
        caseItem.question.toLowerCase().includes(needle) ||
        caseItem.expectedSource.toLowerCase().includes(needle) ||
        QUESTION_TYPE_LABELS[caseItem.type].toLowerCase().includes(needle)
      )
    })
  }, [cases, typeFilter, query])

  return (
    <section
      aria-label="Golden dataset"
      className="overflow-hidden rounded-xl border border-border bg-card"
    >
      <header className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="eyebrow">Golden dataset</p>
          <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">
            Labelled question set
          </h2>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div
            role="group"
            aria-label="Filter by question type"
            className="flex flex-wrap items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5"
          >
            {TYPE_FILTERS.map((option) => {
              const active = typeFilter === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTypeFilter(option.value)}
                  aria-pressed={active}
                  className={cn(
                    'relative rounded-md px-2.5 py-1.5 text-[11.5px] whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    active ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="golden-type-filter"
                      className="absolute inset-0 rounded-md border border-border bg-card shadow-sm"
                      transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                    />
                  ) : null}
                  <span className="relative z-10">
                    {option.label}{' '}
                    <span className="numeric ml-1.5 font-mono text-[10px] text-muted-foreground">
                      {counts.get(option.value) ?? 0}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="golden-search" className="sr-only">
              Search golden questions
            </label>
            <input
              id="golden-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search questions…"
              className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-8 text-[13px] outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-[210px]"
            />
          </div>
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th scope="col" className="px-4 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                Question
              </th>
              <th scope="col" className="w-[170px] px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                Type
              </th>
              <th scope="col" className="w-[190px] px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                Expected source
              </th>
              <th scope="col" className="w-[210px] px-3 py-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                Verdict · {challenger.label}
              </th>
              <th scope="col" className="w-[56px] px-3 py-2.5">
                <span className="sr-only">Inspect</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((caseItem) => {
              const result = caseItem.results[challenger.id]
              const baselineResult = caseItem.results[baseline.id]
              const changed = baselineResult && result && baselineResult.verdict !== result.verdict
              return (
                <tr
                  key={caseItem.id}
                  className="group border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onSelectCase(caseItem)}
                      className="text-left text-[13px] leading-snug text-foreground text-pretty underline-offset-4 outline-none group-hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {caseItem.question}
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-flex rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-muted-foreground">
                      {QUESTION_TYPE_LABELS[caseItem.type]}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-muted-foreground">
                    {caseItem.expectedSource}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {result ? (
                        <VerdictPill verdict={result.verdict} size="sm" />
                      ) : (
                        <span className="text-xs text-muted-foreground">Not evaluated</span>
                      )}
                      {changed ? (
                        <span
                          className="rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                          title={
                            baselineResult
                              ? `Baseline (${baseline.label}): ${VERDICT_LABELS[baselineResult.verdict]}`
                              : undefined
                          }
                        >
                          changed
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectCase(caseItem)}
                      aria-label={`Inspect case: ${caseItem.question}`}
                      className="inline-grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-xs text-muted-foreground">
                  No golden cases match this filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-[11.5px] text-muted-foreground">
        <span>
          Showing {filtered.length} of {cases.length} sampled cases
        </span>
        <span className="font-mono text-[10.5px]">
          Sample of the {challenger.sampleSize}-case evaluation suite · judge rubric v3
        </span>
      </footer>
    </section>
  )
}
