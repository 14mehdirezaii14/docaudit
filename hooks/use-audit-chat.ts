'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { buildChatPlan } from '@/lib/mock-chat'
import type {
  AnswerSegment,
  AssistantMessage,
  ChatAnswerPlan,
  ChatMessage,
  UserMessage,
} from '@/types/chat'
import type { Invoice } from '@/types/invoice'

const TICK_MS = 26
const REFUSAL_REVEAL_MS = 420

let sequence = 0
function nextId(prefix: string): string {
  sequence += 1
  return `${prefix}-${Date.now().toString(36)}-${sequence}`
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function sliceSegments(segments: AnswerSegment[], charBudget: number): AnswerSegment[] {
  const out: AnswerSegment[] = []
  let remaining = charBudget
  for (const segment of segments) {
    if (segment.kind === 'citation') {
      out.push(segment)
      continue
    }
    if (remaining <= 0) break
    const piece = segment.text.slice(0, remaining)
    if (piece.length > 0) out.push({ kind: 'text', text: piece })
    remaining -= piece.length
    if (remaining <= 0) break
  }
  return out
}

async function streamPlan(
  plan: ChatAnswerPlan,
  durationMs: number,
  alive: () => boolean,
  onProgress: (revealed: AnswerSegment[]) => void,
): Promise<void> {
  const totalChars = plan.segments.reduce(
    (sum, segment) => (segment.kind === 'text' ? sum + segment.text.length : sum),
    0,
  )
  if (totalChars === 0) {
    onProgress(plan.segments)
    return
  }

  const ticks = Math.max(8, Math.round(durationMs / TICK_MS))
  const charsPerTick = Math.max(2, Math.ceil(totalChars / ticks))
  let budget = 0

  while (budget < totalChars) {
    await sleep(TICK_MS)
    if (!alive()) return
    budget = Math.min(totalChars, budget + charsPerTick)
    onProgress(sliceSegments(plan.segments, budget))
  }
}

export interface AuditChatController {
  messages: ChatMessage[]
  isStreaming: boolean
  send: (question: string) => void
  reset: () => void
}

/**
 * Drives the mocked SSE stream for the Audit & Chat panel: each answer walks
 * Retrieve → Gate → Draft → Critic, streaming tokens during the Draft step.
 */
export function useAuditChat(invoice: Invoice): AuditChatController {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const runRef = useRef(0)
  const streamingRef = useRef(false)
  const mountedRef = useRef(true)
  const invoiceRef = useRef(invoice)

  useEffect(() => {
    invoiceRef.current = invoice
  }, [invoice])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      runRef.current += 1
    }
  }, [])

  const reset = useCallback(() => {
    runRef.current += 1
    streamingRef.current = false
    setIsStreaming(false)
    setMessages([])
  }, [])

  const send = useCallback((raw: string) => {
    const question = raw.trim()
    if (!question || streamingRef.current) return

    const runId = runRef.current + 1
    runRef.current = runId
    streamingRef.current = true

    const alive = () => runRef.current === runId && mountedRef.current
    const plan = buildChatPlan(invoiceRef.current, question)
    const userMessage: UserMessage = {
      id: nextId('user'),
      role: 'user',
      text: question,
      at: Date.now(),
    }
    const assistantId = nextId('assistant')
    const assistant: AssistantMessage = {
      id: assistantId,
      role: 'assistant',
      at: Date.now() + 1,
      status: 'streaming',
      plan,
      activeStep: -1,
      completedSteps: 0,
      revealed: [],
    }

    setMessages((prev) => [...prev, userMessage, assistant])
    setIsStreaming(true)

    const update = (patch: Partial<AssistantMessage>) => {
      if (!mountedRef.current) return
      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId && message.role === 'assistant'
            ? { ...message, ...patch }
            : message,
        ),
      )
    }

    void (async () => {
      try {
        let completed = 0
        for (let index = 0; index < plan.steps.length; index += 1) {
          const step = plan.steps[index]
          if (!alive()) return
          if (step.skipped) {
            completed = index + 1
            update({ completedSteps: completed, activeStep: -1 })
            continue
          }

          update({ activeStep: index })

          if (step.id === 'draft' && !plan.refused) {
            await streamPlan(plan, step.latencyMs, alive, (revealed) => update({ revealed }))
          } else {
            await sleep(Math.max(110, step.latencyMs))
          }

          if (!alive()) return
          completed = index + 1
          update({ completedSteps: completed, activeStep: -1 })
        }

        if (plan.refused) {
          await streamPlan(plan, REFUSAL_REVEAL_MS, alive, (revealed) => update({ revealed }))
          if (!alive()) return
        }

        update({
          status: plan.refused ? 'refused' : 'complete',
          activeStep: -1,
          completedSteps: plan.steps.length,
          revealed: plan.segments,
        })
      } finally {
        if (alive()) {
          streamingRef.current = false
          setIsStreaming(false)
        }
      }
    })()
  }, [])

  return { messages, isStreaming, send, reset }
}
