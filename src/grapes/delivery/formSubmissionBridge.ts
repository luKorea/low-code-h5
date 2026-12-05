import { normalizeSubmission, rememberFormSubmission, type FormSubmissionRecord } from '@/grapes/persistence/storage'

export const FORM_SUBMISSION_SOURCE = 'lowcode-h5-form'

type SubmissionEnvelope = {
  source?: unknown
  type?: unknown
  record?: unknown
}

function isSubmissionEnvelope(value: unknown): value is SubmissionEnvelope {
  if (!value || typeof value !== 'object') return false
  const envelope = value as SubmissionEnvelope
  return envelope.source === FORM_SUBMISSION_SOURCE && envelope.type === 'submission'
}

const frames = new Set<MessageEventSource>()

export function registerFormFrame(frame: MessageEventSource): () => void {
  frames.add(frame)
  return () => {
    frames.delete(frame)
  }
}

export function acceptFormMessage(
  event: Pick<MessageEvent, 'origin' | 'source' | 'data'>,
  parentOrigin: string,
  allowed: ReadonlySet<MessageEventSource>,
): FormSubmissionRecord | null {
  if (event.origin !== 'null' && event.origin !== parentOrigin) return null
  if (!event.source || !allowed.has(event.source)) return null
  if (!isSubmissionEnvelope(event.data)) return null
  return normalizeSubmission(event.data.record)
}

/**
 * 预览 iframe 是 sandbox 独立源，写不了编辑器的 localStorage。
 * 只接收已登记 iframe 抛来的提交，避免别的窗口往编辑器里塞记录。
 */
export function installFormSubmissionBridge(): () => void {
  const onMessage = (event: MessageEvent) => {
    const record = acceptFormMessage(event, window.location.origin, frames)
    if (!record) return
    void rememberFormSubmission(record).then((saved) => {
      if (!saved) return
      window.dispatchEvent(new CustomEvent('h5:form-submitted', { detail: record }))
    })
  }
  window.addEventListener('message', onMessage)
  return () => window.removeEventListener('message', onMessage)
}
