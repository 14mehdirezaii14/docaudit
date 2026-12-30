'use client'

import { motion } from 'motion/react'
import { AnimatedNumber } from '@/components/animated-number'
import { METRIC_DEFINITIONS, getDelta } from '@/lib/mock-evals'
import type { EvalRun } from '@/types/eval'
import { DeltaBadge } from './delta-badge'

const KPI_KEYS = new Set(['groundedness', 'refusalAccuracy', 'recallAtK', 'fieldAccuracy'])

export function KpiRow({ run, baseline }: { run: EvalRun; baseline: EvalRun }) {
  const definitions = METRIC_DEFINITIONS.filter((definition) => KPI_KEYS.has(definition.key))

  return (
    <section aria-label="Headline evaluation metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {definitions.map((definition, index) => {
        const value = run.metrics[definition.key]
        const delta = getDelta(baseline.metrics, run.metrics, definition.key)
        return (
          <article
            key={definition.key}
            title={definition.description}
            className="rounded-xl border border-border bg-card p-4"
          >
            <p className="eyebrow">{definition.shortLabel}</p>
            <div className="mt-2 flex items-baseline gap-1">
              <AnimatedNumber
                value={value}
                delay={index * 0.06}
                duration={1.2}
                format={(latest) => latest.toFixed(1)}
                className="text-[28px] leading-none font-semibold tracking-[-0.03em]"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
            <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
                transition={{ duration: 0.9, delay: index * 0.06 + 0.1, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <DeltaBadge delta={delta} unit="%" higherIsBetter />
              <span className="text-[11.5px] text-muted-foreground">vs {baseline.label}</span>
            </div>
          </article>
        )
      })}
    </section>
  )
}
