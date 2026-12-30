'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'motion/react'
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { BrandMark } from './brand-mark'
import { NAV_ITEMS, isActivePath } from './nav-items'
import { ThemeToggle } from './theme-toggle'

interface AppSidebarProps {
  collapsed: boolean
  mobileOpen: boolean
  onToggleCollapsed: () => void
  onCloseMobile: () => void
}

const PIPELINE_FACTS: Array<{ label: string; value: string }> = [
  { label: 'Primary', value: 'groq · gpt-oss-20b' },
  { label: 'Fallback', value: 'gemini-2.5-flash' },
  { label: 'Critic', value: 'enabled' },
]

export function AppSidebar({
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onCloseMobile,
}: AppSidebarProps) {
  const pathname = usePathname()

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-[248px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[transform,width] duration-200 ease-out md:static md:z-auto md:translate-x-0',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
        collapsed ? 'md:w-[72px]' : 'md:w-[248px]',
      )}
    >
      <div
        className={cn(
          'flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border px-3',
          collapsed && 'md:justify-center md:px-0',
        )}
      >
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label="DocAudit — go to workspace"
        >
          <BrandMark />
          <span className={cn('flex min-w-0 flex-col leading-none', collapsed && 'md:hidden')}>
            <span className="text-[15px] font-semibold tracking-[-0.02em]">DocAudit</span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              Document intelligence
            </span>
          </span>
        </Link>
        <Button
          variant="ghost"
          size="icon-sm"
          className="ml-auto md:hidden"
          onClick={onCloseMobile}
          aria-label="Close navigation"
        >
          <X />
        </Button>
      </div>

      <nav className="scroll-thin flex-1 overflow-y-auto px-3 py-4" aria-label="Sections">
        <p
          className={cn(
            'px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground',
            collapsed && 'md:sr-only',
          )}
        >
          Workspace
        </p>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href)
            const Icon = item.icon
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                    active
                      ? 'font-medium text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                    collapsed && 'md:justify-center md:px-0',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-lg bg-sidebar-accent"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      'relative z-10 size-4 shrink-0',
                      active && 'text-primary',
                    )}
                  />
                  <span className={cn('relative z-10 truncate', collapsed && 'md:sr-only')}>
                    {item.label}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        {!collapsed && (
          <div className="mb-3 hidden rounded-lg border border-sidebar-border bg-card p-3 md:block">
            <div className="flex items-center justify-between">
              <span className="eyebrow">Pipeline</span>
              <span className="font-mono text-[10px] text-success">healthy</span>
            </div>
            <dl className="mt-2.5 flex flex-col gap-1.5 text-[11px]">
              {PIPELINE_FACTS.map((fact) => (
                <div key={fact.label} className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">{fact.label}</dt>
                  <dd className="truncate font-mono text-foreground">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <div
          className={cn(
            'flex items-center justify-between gap-1',
            collapsed && 'md:flex-col md:justify-center md:gap-2',
          )}
        >
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon-sm"
            className="hidden md:inline-flex"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
        </div>
      </div>
    </aside>
  )
}
