import type { Metadata } from 'next'
import { Suspense } from 'react'
import { WorkspaceView } from '@/components/workspace/workspace-view'

export const metadata: Metadata = {
  title: 'Workspace',
  description:
    'Split-view invoice and receipt workspace: inspect the source document, edit extracted fields, and audit grounded answers.',
}

export default function WorkspacePage() {
  return (
    <Suspense fallback={<div className="h-full bg-background" aria-hidden="true" />}>
      <WorkspaceView />
    </Suspense>
  )
}
