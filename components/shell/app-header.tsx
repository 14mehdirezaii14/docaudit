'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, ShieldCheck, Upload } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { MODEL_INDICATOR } from '@/lib/mock-usage'
import { cn } from '@/lib/utils'
import { NAV_ITEMS, isActivePath } from './nav-items'

export function AppHeader({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname()
  const current = NAV_ITEMS.find((item) => isActivePath(pathname, item.href)) ?? NAV_ITEMS[0]

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:px-6">
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        onClick={onOpenMobile}
        aria-label="Open navigation"
      >
        <Menu />
      </Button>

      <p className="flex min-w-0 flex-1 items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
        <span className="hidden sm:inline">docaudit</span>
        <span className="hidden sm:inline" aria-hidden="true">
          /
        </span>
        <span className="truncate text-foreground">{current.label}</span>
      </p>

      <div className="flex items-center gap-2">
        <div
          className="hidden items-center gap-2 rounded-full border border-border bg-card px-2.5 py-1.5 sm:flex"
          title="Active extraction and drafting model"
        >
          <span className="relative flex size-1.5" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-success" />
          </span>
          <span className="font-mono text-[11px] text-foreground">
            {MODEL_INDICATOR.provider} • {MODEL_INDICATOR.model}
          </span>
        </div>

        <span
          className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground lg:inline-flex"
          title="Fallback model arms automatically when Groq returns 429"
        >
          <ShieldCheck className="size-3 text-success" aria-hidden="true" />
          {MODEL_INDICATOR.fallbackLabel}
        </span>

        <Link
          href="/documents?focus=upload"
          className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
        >
          <Upload className="size-3.5" aria-hidden="true" />
          <span>
            Upload <span className="hidden sm:inline">Invoice</span>
          </span>
        </Link>
      </div>
    </header>
  )
}
