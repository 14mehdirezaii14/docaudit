import { TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

export type MetricUnit = '%' | 'ms'

export function formatMetricValue(value: number, unit: MetricUnit): string {
  return unit === '%' ? `${value.toFixed(1)}%` : `${Math.round(value)} ms`
}

export function formatDelta(delta: number, unit: MetricUnit): string {
  const sign = delta > 0 ? '+' : delta < 0 ? '-' : '±'
  return unit === '%'
    ? `${sign}${Math.abs(delta).toFixed(1)}%`
    : `${sign}${Math.round(Math.abs(delta))}ms`
}

interface DeltaBadgeProps {
  delta: number
  unit: MetricUnit
  higherIsBetter: boolean
  className?: string
}

export function DeltaBadge({ delta, unit, higherIsBetter, className }: DeltaBadgeProps) {
  const improved = delta === 0 ? null : higherIsBetter ? delta > 0 : delta < 0
  const Icon = delta >= 0 ? TrendingUp : TrendingDown

  return (
    <span
      className={cn(
        'numeric inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[10.5px] font-medium whitespace-nowrap',
        improved === null && 'border-border bg-muted text-muted-foreground',
        improved === true && 'border-success/25 bg-success/10 text-success',
        improved === false && 'border-destructive/25 bg-destructive/10 text-destructive',
        className,
      )}
      title={
        improved === null
          ? 'No change'
          : improved
            ? 'Improved versus baseline'
            : 'Regressed versus baseline'
      }
    >
      {improved !== null ? <Icon className="size-3" aria-hidden="true" /> : null}
      {formatDelta(delta, unit)}
    </span>
  )
}
