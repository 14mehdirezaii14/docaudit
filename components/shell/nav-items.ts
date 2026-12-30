import { FlaskConical, FolderOpen, Gauge, LayoutDashboard, type LucideIcon } from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  description: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: '/',
    label: 'Workspace',
    description: 'Split-view audit & extraction',
    icon: LayoutDashboard,
  },
  {
    href: '/evals',
    label: 'Evals & Grounding',
    description: 'Grounded evaluation studio',
    icon: FlaskConical,
  },
  {
    href: '/usage',
    label: 'Token & Usage',
    description: 'Tokens, latency & fallbacks',
    icon: Gauge,
  },
  {
    href: '/documents',
    label: 'Documents',
    description: 'Receipts & invoices library',
    icon: FolderOpen,
  },
]

export function isActivePath(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}
