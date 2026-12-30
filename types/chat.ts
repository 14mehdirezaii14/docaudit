import type { RegionId } from './invoice'
import type { TraceStep } from './usage'

export interface Citation {
  id: string
  page: number
  region: RegionId
  label: string
}

export type AnswerSegment =
  | { kind: 'text'; text: string }
  | { kind: 'citation'; citationId: string }

export interface ChatAnswerPlan {
  refused: boolean
  refusalReason?: string
  segments: AnswerSegment[]
  citations: Record<string, Citation>
  steps: TraceStep[]
  latencyMs: number
  promptTokens: number
  completionTokens: number
}

export type AssistantStatus = 'streaming' | 'complete' | 'refused'

export interface UserMessage {
  id: string
  role: 'user'
  text: string
  at: number
}

export interface AssistantMessage {
  id: string
  role: 'assistant'
  at: number
  status: AssistantStatus
  plan: ChatAnswerPlan
  activeStep: number
  completedSteps: number
  revealed: AnswerSegment[]
}

export type ChatMessage = UserMessage | AssistantMessage
