'use client'

import { ArrowRight, Coins, Timer, TriangleAlert, Waves } from 'lucide-react'
import { AnimatedNumber } from '@/components/animated-number'
import { formatCompact, formatNumber, formatPercent, formatTokens } from '@/lib/format'
import type { UsageSummary } from '@/lib/usage-utils'

export function UsageKpiCards({ summary }: { summary: UsageSummary }) {
  const inputShare = formatPercent((summary.inputTokens / summary.totalTokens) * 100, 0)
  const outputShare = formatPercent((summary.outputTokens / summary.totalTokens) * 100, 0)

  return (
    <section aria-label="Usage summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="eyebrow">Total tokens used</p>
          <Coins className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </div>
        <AnimatedNumber
          value={summary.totalTokens}
          duration={1.3}
          format={(value) => formatCompact(value)}
          className="mt-2 block text-[28px] leading-none font-semibold tracking-[-0.03em]"
        />
        <p className="mt-3 text-[11.5px] text-muted-foreground" title={formatTokens(summary.totalTokens)}>
          {formatCompact(summary.inputTokens)} input ({inputShare}) ·{' '}
          {formatCompact(summary.outputTokens)} output ({outputShare})
        </p>
      </article>

      <article className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="eyebrow">Avg latency</p>
          <Timer className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <AnimatedNumber
            value={summary.avgLatencyMs}
            duration={1.1}
            delay={0.05}
            format={(value) => formatNumber(value)}
            className="text-[28px] leading-none font-semibold tracking-[-0.03em]"
          />
          <span className="text-sm text-muted-foreground">ms</span>
        </div>
        <p className="mt-3 text-[11.5px] text-muted-foreground">
          Request-weighted across primary and fallback models
        </p>
      </article>

      <article className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="eyebrow">Total requests</p>
          <Waves className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </div>
        <AnimatedNumber
          value={summary.requests}
          duration={1.2}
          delay={0.1}
          format={(value) => formatNumber(value)}
          className="mt-2 block text-[28px] leading-none font-semibold tracking-[-0.03em]"
        />
        <p className="mt-3 text-[11.5px] text-muted-foreground">
          ≈ {formatTokens(summary.avgTokensPerRequest)} tokens per request · est. spend $
          {summary.estSpendUsd.toFixed(2)} at list price
        </p>
      </article>

      <article className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="eyebrow">Fallback triggers</p>
          <TriangleAlert className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </div>
        <AnimatedNumber
          value={summary.fallbackCount}
          duration={1.0}
          delay={0.15}
          format={(value) => formatNumber(value)}
          className="mt-2 block text-[28px] leading-none font-semibold tracking-[-0.03em]"
        />
        <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <span>Groq 429</span>
          <ArrowRight className="size-3" aria-hidden="true" />
          <span>Gemini Free Tier</span>
        </p>
      </article>
    </section>
  )
}
