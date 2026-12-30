'use client'

import { useCallback, useMemo, useState } from 'react'
import { PageHeader } from '@/components/page-header'
import {
  MODEL_INDICATOR,
  PROVIDER_ROWS,
  REQUEST_LOG,
  STAGE_ROWS,
  TOKEN_SERIES,
} from '@/lib/mock-usage'
import { summarizeUsage } from '@/lib/usage-utils'
import type { RequestLogEntry } from '@/types/usage'
import { UsageBreakdowns } from './breakdown-tables'
import { UsageKpiCards } from './kpi-cards'
import { RequestLog } from './request-log'
import { RequestTraceDrawer } from './request-trace-drawer'
import { TokenChart } from './token-chart'

export function UsageView() {
  const [inspected, setInspected] = useState<RequestLogEntry | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const summary = useMemo(() => summarizeUsage(TOKEN_SERIES, PROVIDER_ROWS), [])

  const inspectEntry = useCallback((entry: RequestLogEntry) => {
    setInspected(entry)
    setDrawerOpen(true)
  }, [])

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  return (
    <div className="scroll-thin h-full overflow-y-auto">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <PageHeader
          eyebrow="Token & Usage"
          title="Token, cost and latency report"
          description="Every extraction, draft, critique and judge call is metered here. Watch fallback frequency when Groq rate-limits and the router shifts load to the Gemini free tier."
        >
          <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 font-mono text-[10.5px] text-muted-foreground sm:inline-flex">
            <span className="relative flex size-1.5" aria-hidden="true">
              <span className="relative inline-flex size-1.5 rounded-full bg-success" />
            </span>
            {MODEL_INDICATOR.provider} • {MODEL_INDICATOR.model}
          </span>
        </PageHeader>

        <UsageKpiCards summary={summary} />

        <TokenChart series={TOKEN_SERIES} />

        <UsageBreakdowns providers={PROVIDER_ROWS} stages={STAGE_ROWS} />

        <RequestLog entries={REQUEST_LOG} onInspect={inspectEntry} />
      </div>

      <RequestTraceDrawer entry={inspected} open={drawerOpen} onClose={closeDrawer} />
    </div>
  )
}
