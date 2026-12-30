import type { Metadata } from 'next'
import { UsageView } from '@/components/usage/usage-view'

export const metadata: Metadata = {
  title: 'Token & Usage',
  description:
    'Token consumption, latency and Groq → Gemini fallback analytics for the DocAudit pipeline.',
}

export default function UsagePage() {
  return <UsageView />
}
