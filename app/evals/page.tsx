import type { Metadata } from 'next'
import { EvalsView } from '@/components/evals/evals-view'

export const metadata: Metadata = {
  title: 'Evals & Grounding',
  description:
    'Compare groundedness, refusal accuracy, recall@K and hallucination rate across DocAudit evaluation runs.',
}

export default function EvalsPage() {
  return <EvalsView />
}
