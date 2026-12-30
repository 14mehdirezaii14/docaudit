'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCompact, formatTokens } from '@/lib/format'
import type { TokenPoint } from '@/types/usage'

const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: '1px solid var(--border)',
  background: 'var(--popover)',
  color: 'var(--popover-foreground)',
  fontSize: 12,
  boxShadow: '0 10px 28px -14px rgba(15, 23, 42, 0.45)',
}

const AXIS_TICK = { fill: 'var(--muted-foreground)', fontSize: 11 }

export function TokenChart({ series }: { series: TokenPoint[] }) {
  const peak = series.reduce(
    (best, point) => (point.input + point.output > best.total ? { date: point.date, total: point.input + point.output } : best),
    { date: series[0]?.date ?? '', total: 0 },
  )

  return (
    <section
      aria-label="Token consumption over time"
      className="rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Throughput</p>
          <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">
            Input vs output tokens · last 14 days
          </h2>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-chart-1" />
              Input tokens
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-chart-2" />
              Output tokens
            </span>
          </div>
          <span className="font-mono text-[10.5px] text-muted-foreground">
            Peak {peak.date} · {formatCompact(peak.total)} tokens
          </span>
        </div>
      </div>

      <div
        className="mt-4 h-[288px] w-full"
        role="img"
        aria-label="Stacked area chart of daily input and output tokens over the last 14 days"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 6, bottom: 0, left: -6 }}>
            <defs>
              <linearGradient id="fill-input" x1="0" y1="0" x2="0" y2="1">
                <stop offset="4%" stopColor="var(--chart-1)" stopOpacity={0.38} />
                <stop offset="96%" stopColor="var(--chart-1)" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="fill-output" x1="0" y1="0" x2="0" y2="1">
                <stop offset="4%" stopColor="var(--chart-2)" stopOpacity={0.45} />
                <stop offset="96%" stopColor="var(--chart-2)" stopOpacity={0.06} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              dy={8}
              interval="preserveStartEnd"
              minTickGap={22}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              width={46}
              tickFormatter={(value: number) => `${Math.round(value / 1000)}K`}
            />
            <Tooltip
              cursor={{ stroke: 'var(--border)', strokeWidth: 1 }}
              contentStyle={TOOLTIP_STYLE}
              labelStyle={{ color: 'var(--muted-foreground)', marginBottom: 4 }}
              itemStyle={{ color: 'var(--popover-foreground)' }}
              formatter={(value, name) => [formatTokens(Number(value)), String(name)]}
            />
            <Area
              type="monotone"
              dataKey="input"
              name="Input tokens"
              stackId="tokens"
              stroke="var(--chart-1)"
              strokeWidth={2}
              fill="url(#fill-input)"
            />
            <Area
              type="monotone"
              dataKey="output"
              name="Output tokens"
              stackId="tokens"
              stroke="var(--chart-2)"
              strokeWidth={2}
              fill="url(#fill-output)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
