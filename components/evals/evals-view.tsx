'use client'

import { useCallback, useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import {
  DEFAULT_BASELINE_RUN_ID,
  DEFAULT_CHALLENGER_RUN_ID,
  EVAL_RUNS,
  GOLDEN_CASES,
} from '@/lib/mock-evals'
import type { GoldenCase } from '@/types/eval'
import { CaseDrawer } from './case-drawer'
import { GoldenTable } from './golden-table'
import { KpiRow } from './kpi-row'
import { MetricsCharts } from './metrics-charts'
import { RunComparison } from './run-comparison'

export function EvalsView() {
  const [baselineId, setBaselineId] = useState(DEFAULT_BASELINE_RUN_ID)
  const [challengerId, setChallengerId] = useState(DEFAULT_CHALLENGER_RUN_ID)
  const [selectedCase, setSelectedCase] = useState<GoldenCase | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const baseline = EVAL_RUNS.find((run) => run.id === baselineId) ?? EVAL_RUNS[0]
  const challenger = EVAL_RUNS.find((run) => run.id === challengerId) ?? EVAL_RUNS[1]

  const openCase = useCallback((caseItem: GoldenCase) => {
    setSelectedCase(caseItem)
    setDrawerOpen(true)
  }, [])

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  return (
    <div className="scroll-thin h-full overflow-y-auto">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <PageHeader
          eyebrow="Evals & Grounding"
          title="Grounded Evaluation Studio"
          description="Track groundedness, refusal behaviour and extraction accuracy across retrieval configurations. Compare two runs side by side, then open any golden case to inspect the retrieved chunks against the generated answer."
        >
          <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 font-mono text-[10.5px] text-muted-foreground sm:inline-flex">
            <FlaskConical className="size-3.5" aria-hidden="true" />
            rubric v3 · judge on
          </span>
        </PageHeader>

        <KpiRow run={challenger} baseline={baseline} />

        <RunComparison
          runs={EVAL_RUNS}
          baseline={baseline}
          challenger={challenger}
          onSelectBaseline={setBaselineId}
          onSelectChallenger={setChallengerId}
        />

        <MetricsCharts runs={EVAL_RUNS} baseline={baseline} challenger={challenger} />

        <GoldenTable
          cases={GOLDEN_CASES}
          baseline={baseline}
          challenger={challenger}
          onSelectCase={openCase}
        />
      </div>

      <CaseDrawer
        caseItem={selectedCase}
        runs={EVAL_RUNS}
        activeRun={challenger}
        open={drawerOpen}
        onClose={closeDrawer}
      />
    </div>
  )
}
