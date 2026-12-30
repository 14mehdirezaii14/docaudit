import { Check, Loader2, Minus, ShieldAlert } from 'lucide-react'
import { formatLatency, formatTokens } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { TraceStep } from '@/types/usage'

export type TraceStepState = 'pending' | 'active' | 'done' | 'skipped' | 'blocked'

export function getTraceStepState(
  step: TraceStep,
  index: number,
  activeStep: number,
  completedSteps: number,
): TraceStepState {
  if (index < completedSteps) {
    if (step.blocked) return 'blocked'
    return step.skipped ? 'skipped' : 'done'
  }
  if (index === activeStep) return 'active'
  return step.skipped ? 'skipped' : 'pending'
}

function StepIcon({ state }: { state: TraceStepState }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border',
        state === 'done' && 'border-success/30 bg-success/10 text-success',
        state === 'active' && 'border-primary/40 bg-primary/10 text-primary',
        state === 'blocked' &&
          'border-warning/45 bg-warning/15 text-warning-foreground dark:text-warning',
        state === 'skipped' && 'border-border bg-muted text-muted-foreground',
        state === 'pending' && 'border-border bg-card text-muted-foreground/70',
      )}
    >
      {state === 'done' && <Check className="size-3" />}
      {state === 'active' && <Loader2 className="size-3 animate-spin" />}
      {state === 'blocked' && <ShieldAlert className="size-3" />}
      {state === 'skipped' && <Minus className="size-3" />}
      {state === 'pending' && <span className="size-1.5 rounded-full bg-current" />}
    </span>
  )
}

export function describeTokens(step: TraceStep): string {
  const parts: string[] = []
  if (step.promptTokens > 0) parts.push(`${formatTokens(step.promptTokens)} prompt`)
  if (step.completionTokens > 0) parts.push(`${formatTokens(step.completionTokens)} completion`)
  return parts.join(' → ') || `${formatTokens(0)} tokens`
}

interface TraceStepsProps {
  steps: TraceStep[]
  activeStep?: number
  completedSteps?: number
  className?: string
}

export function TraceSteps({
  steps,
  activeStep = -1,
  completedSteps = steps.length,
  className,
}: TraceStepsProps) {
  return (
    <ol className={cn('flex flex-col', className)}>
      {steps.map((step, index) => {
        const state = getTraceStepState(step, index, activeStep, completedSteps)
        const muted = state === 'pending' || state === 'skipped'
        return (
          <li key={step.id} className="relative flex gap-3 pb-3 last:pb-0">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-6 left-3 h-[calc(100%-1.25rem)] w-px bg-border"
              />
            )}
            <StepIcon state={state} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p
                  className={cn(
                    'text-[13px] font-medium',
                    muted ? 'text-muted-foreground' : 'text-foreground',
                  )}
                >
                  {step.label}
                </p>
                <p className="numeric shrink-0 font-mono text-[11px] text-muted-foreground">
                  {step.skipped ? 'skipped' : formatLatency(step.latencyMs)}
                </p>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground text-pretty">
                {step.detail}
              </p>
              {!muted && (step.promptTokens > 0 || step.completionTokens > 0) ? (
                <p className="numeric mt-1 font-mono text-[10px] text-muted-foreground/80">
                  {describeTokens(step)}
                </p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
