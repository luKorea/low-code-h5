import { describe, expect, it } from 'vitest'
import { acceptFormMessage, FORM_SUBMISSION_SOURCE } from './formSubmissionBridge'

const record = {
  id: 'sub_abcdef',
  formTitle: '报名',
  pageTitle: '活动页',
  submittedAt: '2026-11-13 10:00:00',
  data: { 姓名: '甲' },
}

describe('acceptFormMessage', () => {
  const frame = {} as MessageEventSource
  const allowed = new Set<MessageEventSource>([frame])
  const parentOrigin = 'http://127.0.0.1:5173'

  it('接收已登记 iframe 从 sandbox 源抛来的提交', () => {
    const accepted = acceptFormMessage(
      {
        origin: 'null',
        source: frame,
        data: { source: FORM_SUBMISSION_SOURCE, type: 'submission', record },
      },
      parentOrigin,
      allowed,
    )
    expect(accepted?.data['姓名']).toBe('甲')
  })

  it('拒绝别的窗口，即使源是本站', () => {
    const stranger = {} as MessageEventSource
    expect(
      acceptFormMessage(
        {
          origin: parentOrigin,
          source: stranger,
          data: { source: FORM_SUBMISSION_SOURCE, type: 'submission', record },
        },
        parentOrigin,
        allowed,
      ),
    ).toBeNull()
  })

  it('拒绝来路不明的源', () => {
    expect(
      acceptFormMessage(
        {
          origin: 'https://evil.test',
          source: frame,
          data: { source: FORM_SUBMISSION_SOURCE, type: 'submission', record },
        },
        parentOrigin,
        allowed,
      ),
    ).toBeNull()
  })
})
