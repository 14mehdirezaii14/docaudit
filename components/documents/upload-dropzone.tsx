'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { FileText, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface UploadTask {
  id: string
  name: string
  sizeKb: number
  progress: number
  phase: 'uploading' | 'extracting'
}

interface UploadDropzoneProps {
  queue: UploadTask[]
  highlight: boolean
  onFiles: (files: File[]) => void
}

export function UploadDropzone({ queue, highlight, onFiles }: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!highlight) return
    const container = containerRef.current
    container?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    container?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
  }, [highlight])

  return (
    <div
      ref={containerRef}
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
        setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        const files = Array.from(event.dataTransfer.files)
        if (files.length > 0) onFiles(files)
      }}
      className={cn(
        'rounded-xl border border-dashed bg-card p-5 transition-all sm:p-6',
        dragging ? 'border-primary bg-primary/[0.045] ring-3 ring-primary/15' : 'border-border',
        highlight && !dragging && 'border-primary/50 ring-3 ring-primary/10',
      )}
    >
      <input
        ref={inputRef}
        id="document-upload"
        type="file"
        multiple
        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? [])
          if (files.length > 0) onFiles(files)
          event.target.value = ''
        }}
      />

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-muted/50 text-primary">
          <UploadCloud className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">
            {dragging ? 'Drop to upload' : 'Drop invoices or receipts here'}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground text-pretty">
            PDF, PNG or JPG · up to 10 MB per file · extraction starts automatically
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          className="shrink-0"
        >
          Browse files
        </Button>
      </div>

      {queue.length > 0 ? (
        <ul className="mt-5 flex flex-col gap-3 border-t border-border pt-5" aria-live="polite">
          {queue.map((task) => (
            <li key={task.id} className="flex items-center gap-3">
              <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-[12.5px] font-medium text-foreground">{task.name}</p>
                  <p className="shrink-0 font-mono text-[10.5px] text-muted-foreground">
                    {task.sizeKb} KB ·{' '}
                    {task.phase === 'uploading'
                      ? `Uploading ${Math.round(task.progress)}%`
                      : 'Extracting fields…'}
                  </p>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className={cn(
                      'h-full rounded-full',
                      task.phase === 'extracting' ? 'bg-chart-2' : 'bg-primary',
                    )}
                    initial={{ width: 0 }}
                    animate={{ width: `${task.phase === 'uploading' ? task.progress : 100}%` }}
                    transition={{ duration: 0.2, ease: 'linear' }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
