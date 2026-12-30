import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-[9px] bg-primary text-primary-foreground',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6.5 3.5H14L18.5 8V20.5H6.5Z" />
        <path d="M14 3.5V8H18.5" />
        <path d="M9.5 13.6l2.1 2.1 3.9-4.1" />
      </svg>
    </span>
  )
}
