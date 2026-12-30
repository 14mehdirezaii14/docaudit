'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUp,
  ChevronRight,
  MessageSquareText,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Workflow,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandMark } from '@/components/shell/brand-mark'
import { TraceSteps } from '@/components/trace-steps'
import type { AuditChatController } from '@/hooks/use-audit-chat'
import { formatLatency, formatTokens } from '@/lib/format'
import { getSuggestedQuestions } from '@/lib/mock-chat'
import { cn } from '@/lib/utils'
import type { AssistantMessage, Citation } from '@/types/chat'
import type { Invoice, RegionId } from '@/types/invoice'

interface AuditChatTabProps {
  invoice: Invoice
  chat: AuditChatController
  onHighlightRegion: (region: RegionId) => void
}

function GraphTraceAccordion({ message }: { message: AssistantMessage }) {
  const [open, setOpen] = useState(false)
  const { plan } = message
  const running = message.status === 'streaming'

  return (
    <div className="mt-2.5 overflow-hidden rounded-lg border border-border bg-muted/30">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-2.5 py-2 text-left transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <Workflow className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
          Graph trace
        </span>
        <span className="numeric ml-auto flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          {running ? (
            <span className="text-primary">running</span>
          ) : (
            <span>{plan.steps.length} steps</span>
          )}
          <span aria-hidden="true">·</span>
          <span>{formatLatency(plan.latencyMs)}</span>
          <span aria-hidden="true">·</span>
          <span>
            {formatTokens(plan.promptTokens)} → {formatTokens(plan.completionTokens)} tok
          </span>
        </span>
        <ChevronRight
          className={cn(
            'size-3.5 shrink-0 text-muted-foreground transition-transform',
            open && 'rotate-90',
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-3 py-3">
              <TraceSteps
                steps={plan.steps}
                activeStep={message.activeStep}
                completedSteps={message.completedSteps}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function CitationChip({
  citation,
  onHighlight,
}: {
  citation: Citation
  onHighlight: (region: RegionId) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onHighlight(citation.region)}
      title={`Highlight ${citation.label} on the document`}
      className="mx-1 inline-flex translate-y-[-1px] items-center gap-1 rounded-md border border-primary/25 bg-primary/[0.07] px-1.5 py-0.5 align-baseline font-mono text-[10.5px] font-medium text-primary transition-colors hover:bg-primary/15 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <ScanSearch className="size-3" aria-hidden="true" />
      p.{citation.page} • {citation.label}
    </button>
  )
}

function AnswerBody({
  message,
  onHighlightRegion,
}: {
  message: AssistantMessage
  onHighlightRegion: (region: RegionId) => void
}) {
  const streaming = message.status === 'streaming'
  const activeStep = message.plan.steps[message.activeStep]

  return (
    <p className="text-[13.5px] leading-relaxed text-foreground text-pretty">
      {message.revealed.map((segment, index) => {
        if (segment.kind === 'text') {
          return <span key={index}>{segment.text}</span>
        }
        const citation = message.plan.citations[segment.citationId]
        if (!citation) return null
        return (
          <CitationChip key={index} citation={citation} onHighlight={onHighlightRegion} />
        )
      })}
      {streaming ? (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse rounded-full bg-primary"
        />
      ) : null}
      {streaming && message.revealed.length === 0 && activeStep ? (
        <span className="font-mono text-[11px] text-muted-foreground">
          Running {activeStep.label.toLowerCase()}…
        </span>
      ) : null}
    </p>
  )
}

function AssistantMessageView({
  message,
  onHighlightRegion,
}: {
  message: AssistantMessage
  onHighlightRegion: (region: RegionId) => void
}) {
  const refused = message.plan.refused
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="flex gap-2.5"
    >
      <BrandMark className="mt-0.5 size-6 rounded-[7px]" />
      <div className="min-w-0 flex-1">
        {refused ? (
          <div className="rounded-xl border border-warning/45 bg-warning/10 px-3.5 py-3">
            <div className="flex items-center gap-1.5">
              <ShieldAlert
                className="size-3.5 shrink-0 text-warning-foreground dark:text-warning"
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-warning-foreground uppercase dark:text-warning">
                Refused · not grounded in this document
              </span>
            </div>
            <div className="mt-2">
              <AnswerBody message={message} onHighlightRegion={onHighlightRegion} />
            </div>
            {message.plan.refusalReason && message.status !== 'streaming' ? (
              <p className="mt-2 font-mono text-[10.5px] leading-relaxed text-muted-foreground">
                Gate: {message.plan.refusalReason}
              </p>
            ) : null}
          </div>
        ) : (
          <AnswerBody message={message} onHighlightRegion={onHighlightRegion} />
        )}
        <GraphTraceAccordion message={message} />
      </div>
    </motion.div>
  )
}

const CAPABILITIES = [
  'Every answer is drafted from retrieved passages with inline citations.',
  'Click a citation chip to highlight the exact region on the document.',
  'Out-of-scope questions are refused at the gate instead of guessed.',
]

export function AuditChatTab({ invoice, chat, onHighlightRegion }: AuditChatTabProps) {
  const { messages, isStreaming, send, reset } = chat
  const [value, setValue] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const suggestions = useMemo(() => getSuggestedQuestions(invoice), [invoice])

  useEffect(() => {
    const element = listRef.current
    if (!element) return
    element.scrollTop = element.scrollHeight
  }, [messages])

  const submit = (raw?: string) => {
    const question = (raw ?? value).trim()
    if (!question || isStreaming) return
    send(question)
    setValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleReset = () => {
    reset()
    setValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
        <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
          Grounded Q&amp;A · page 1
        </p>
        {messages.length > 0 ? (
          <Button variant="ghost" size="xs" onClick={handleReset} className="text-muted-foreground">
            <RotateCcw />
            New chat
          </Button>
        ) : null}
      </div>

      <div
        ref={listRef}
        role="log"
        aria-label="Audit chat messages"
        className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 py-4"
      >
        {messages.length === 0 ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center px-4 text-center">
            <span className="grid size-11 place-items-center rounded-xl border border-border bg-card text-primary">
              <MessageSquareText className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-[15px] font-semibold tracking-[-0.01em]">Ask the document</h3>
            <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-foreground text-pretty">
              DocAudit answers only from what this document contains. Every hop is traced on the
              right.
            </p>
            <ul className="mt-4 flex flex-col gap-1.5 text-left">
              {CAPABILITIES.map((capability) => (
                <li key={capability} className="flex gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
                  <span className="text-pretty">{capability}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((message) =>
              message.role === 'user' ? (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="flex justify-end"
                >
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[13.5px] leading-relaxed text-primary-foreground">
                    {message.text}
                  </p>
                </motion.div>
              ) : (
                <AssistantMessageView
                  key={message.id}
                  message={message}
                  onHighlightRegion={onHighlightRegion}
                />
              ),
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border bg-card px-4 pt-3 pb-4">
        {messages.length === 0 && !isStreaming ? (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => submit(suggestion)}
                className="max-w-full truncate rounded-full border border-border bg-background px-2.5 py-1 text-[11.5px] text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/[0.06] hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}

        <form
          className="flex items-end gap-2 rounded-xl border border-input bg-background p-1.5 pl-3 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <label htmlFor="audit-chat-input" className="sr-only">
            Ask a question about this document
          </label>
          <textarea
            id="audit-chat-input"
            ref={textareaRef}
            rows={1}
            value={value}
            placeholder="Ask about totals, tax, dates, line items…"
            onChange={(event) => {
              setValue(event.target.value)
              const element = event.currentTarget
              element.style.height = 'auto'
              element.style.height = `${Math.min(element.scrollHeight, 112)}px`
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.shiftKey) return
              if (event.nativeEvent.isComposing || event.keyCode === 229) return
              event.preventDefault()
              submit()
            }}
            className="scroll-thin max-h-[112px] min-h-[32px] flex-1 resize-none bg-transparent py-1.5 text-[13.5px] leading-relaxed outline-none placeholder:text-muted-foreground"
          />
          <Button
            type="submit"
            size="icon-sm"
            disabled={isStreaming || value.trim().length === 0}
            aria-label="Send question"
            className="shrink-0 rounded-lg"
          >
            <ArrowUp />
          </Button>
        </form>
        <p className="mt-1.5 px-1 font-mono text-[10px] text-muted-foreground/80">
          Enter to send · Shift + Enter for a new line · answers are simulated for this demo
        </p>
      </div>
    </div>
  )
}
