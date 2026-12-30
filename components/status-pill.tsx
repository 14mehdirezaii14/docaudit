import { CircleCheck, Loader2, TriangleAlert } from 'lucide-react'
import { getStatusLabel } from '@/lib/invoice-utils'
import { cn } from '@/lib/utils'
import type { DocumentStatus } from '@/types/invoice'

interface DocumentStatusPillProps {
  status: DocumentStatus
  size?: 'sm' | 'default'
  className?: string
}

const STATUS_STYLES: Record<DocumentStatus, string> = {
  verified: 'border-success/25 bg-success/10 text-success',
  'math-mismatch': 'border-warning/40 bg-warning/15 text-warning-foreground dark:text-warning',
  processing: 'border-border bg-muted text-muted-foreground',
}

export function DocumentStatusPill({
  status,
  size = 'default',
  className,
}: DocumentStatusPillProps) {
  const iconSize = size === 'sm' ? 'size-3' : 'size-3.5'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        STATUS_STYLES[status],
        className,
      )}
    >
      {status === 'verified' && <CircleCheck className={iconSize} aria-hidden="true" />}
      {status === 'math-mismatch' && <TriangleAlert className={iconSize} aria-hidden="true" />}
      {status === 'processing' && <Loader2 className={cn(iconSize, 'animate-spin')} aria-hidden="true" />}
      {getStatusLabel(status)}
    </span>
  )
}
