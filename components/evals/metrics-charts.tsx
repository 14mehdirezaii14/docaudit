'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { METRIC_DEFINITIONS } from '@/lib/mock-evals'
import type { EvalRun } from '@/types/eval'

const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: '1px solid var(--border)',
  background: 'var(--popover)',
  color: 'var(--popover-foreground)',
  fontSize: 12,
  boxShadow: '0 10px 28px -14px rgba(15, 23, 42, 0.45)',
}

const AXIS_TICK = { fill: 'var(--muted-foreground)', fontSize: 11 }

function LegendSwatch({
  color,
  opacity = 1,
  label,
}: {
  color: string
  opacity?: number
  label: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span
        aria-hidden="true"
        className="size-2.5 rounded-[3px]"
        style={{ background: color, opacity }}
      />
      {label}
    </span>
  )
}

interface MetricsChartsProps {
  runs: EvalRun[]
  baseline: EvalRun
  challenger: EvalRun
}

export function MetricsCharts({ runs, baseline, challenger }: MetricsChartsProps) {
  const accuracyDefinitions = METRIC_DEFINITIONS.filter(
    (definition) => definition.unit === '%' && definition.key !== 'hallucinationRate',
  )
  const accuracyData = accuracyDefinitions.map((definition) => ({
    metric: definition.shortLabel,
    baseline: baseline.metrics[definition.key],
    challenger: challenger.metrics[definition.key],
  }))
  const hallucinationData = runs.map((run) => ({
    id: run.id,
    name: run.label,
    rate: run.metrics.hallucinationRate,
  }))

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <section
        aria-label="Accuracy metrics by run"
        className="rounded-xl border border-border bg-card p-4 lg:col-span-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="eyebrow">Accuracy</p>
            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">
              Baseline vs challenger
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LegendSwatch color="var(--chart-5)" label={`${baseline.label} · ${baseline.name}`} />
            <LegendSwatch
              color="var(--chart-1)"
              label={`${challenger.label} · ${challenger.name}`}
            />
          </div>
        </div>

        <div className="mt-4 h-[248px] w-full" role="img" aria-label="Grouped bar chart comparing baseline and challenger accuracy metrics">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={accuracyData} barGap={5} margin={{ top: 8, right: 4, bottom: 0, left: -14 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="metric"
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
                dy={8}
                interval={0}
              />
              <YAxis
                domain={[70, 100]}
                ticks={[70, 80, 90, 100]}
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
                tickFormatter={(value: number) => `${value}%`}
                width={48}
              />
              <Tooltip
                cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: 'var(--muted-foreground)', marginBottom: 4 }}
                itemStyle={{ color: 'var(--popover-foreground)' }}
                formatter={(value, name) => [`${Number(value).toFixed(1)}%`, String(name)]}
              />
              <Bar
                dataKey="baseline"
                name={`${baseline.label} · ${baseline.name}`}
                fill="var(--chart-5)"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="challenger"
                name={`${challenger.label} · ${challenger.name}`}
                fill="var(--chart-1)"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section
        aria-label="Hallucination rate across runs"
        className="rounded-xl border border-border bg-card p-4 lg:col-span-2"
      >
        <div>
          <p className="eyebrow">Hallucination</p>
          <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">Unsupported claim rate</h2>
          <p className="mt-1 text-xs text-muted-foreground">Lower is better.</p>
        </div>

        <div className="mt-4 h-[196px] w-full" role="img" aria-label="Bar chart of hallucination rate for each evaluation run">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={hallucinationData}
              margin={{ top: 8, right: 4, bottom: 0, left: -14 }}
            >
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
                dy={8}
                interval={0}
              />
              <YAxis
                domain={[0, 12]}
                ticks={[0, 3, 6, 9, 12]}
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
                tickFormatter={(value: number) => `${value}%`}
                width={48}
              />
              <Tooltip
                cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: 'var(--muted-foreground)', marginBottom: 4 }}
                itemStyle={{ color: 'var(--popover-foreground)' }}
                formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Hallucination rate']}
              />
              <Bar dataKey="rate" radius={[4, 4, 0, 0]} maxBarSize={46}>
                {hallucinationData.map((entry) => {
                  const isBaseline = entry.id === baseline.id
                  const isChallenger = entry.id === challenger.id
                  return (
                    <Cell
                      key={entry.id}
                      fill={
                        isChallenger
                          ? 'var(--chart-1)'
                          : isBaseline
                            ? 'var(--chart-5)'
                            : 'var(--chart-3)'
                      }
                      fillOpacity={isBaseline || isChallenger ? 1 : 0.5}
                    />
                  )
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <LegendSwatch color="var(--chart-5)" label="Baseline" />
          <LegendSwatch color="var(--chart-1)" label="Challenger" />
          <LegendSwatch color="var(--chart-3)" opacity={0.5} label="Other run" />
        </div>
      </section>
    </div>
  )
}
