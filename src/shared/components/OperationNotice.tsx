export type OperationNoticeTone = 'success' | 'info' | 'error'

export interface OperationNoticeState {
  tone: OperationNoticeTone
  message: string
}

interface OperationNoticeProps {
  notice: OperationNoticeState | null
}

const toneClasses: Record<OperationNoticeTone, string> = {
  success: 'border-green-200 bg-green-50 text-green-700',
  info: 'border-slate-200 bg-slate-50 text-slate-700',
  error: 'border-red-200 bg-red-50 text-red-700',
}

export const OperationNotice = ({ notice }: OperationNoticeProps) => {
  if (!notice?.message) return null

  return (
    <div
      role={notice.tone === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border px-4 py-3 text-xs font-medium ${toneClasses[notice.tone]}`}
    >
      {notice.message}
    </div>
  )
}
