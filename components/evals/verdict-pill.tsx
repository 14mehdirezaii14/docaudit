import { CircleCheck, CircleX, ShieldAlert, ShieldQuestion } from 'lucide-react'
import { VERDICT_LABELS } from '@/lib/mock-evals'
import { cn } from '@/lib/utils'
import type { Verdict } from '@/types/eval'

const VERDICT_STYLES: Record<Verdict, string> = {
  supported: 'border-success/25 bg-success/10 text-success',
  unsupported: 'border-destructive/25 bg-destructive/10 text-destructive',
  'refused-correctly': 'border-primary/25 bg-primary/10 text-primary',
  'refused-incorrectly':
    'border-warning/40 bg-warning/15 text-warning-foreground dark:text-warning',
}

export function VerdictPill({
  verdict,
  size = 'default',
  className,
}: {
  verdict: Verdict
  size?: 'sm' | 'default'
  className?: string
}) {
  const iconClass = size === 'sm' ? 'size-3' : 'size-3.5'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        VERDICT_STYLES[verdict],
        className,
      )}
    >
      {verdict === 'supported' && <CircleCheck className={iconClass} aria-hidden="true" />}
      {verdict === 'unsupported' && <CircleX className={iconClass} aria-hidden="true" />}
      {verdict === 'refused-correctly' && <ShieldAlert className={iconClass} aria-hidden="true" />}
      {verdict === 'refused-incorrectly' && <ShieldQuestion className={iconClass} aria-hidden="true" />}
      {VERDICT_LABELS[verdict]}
    </span>
  )
}
