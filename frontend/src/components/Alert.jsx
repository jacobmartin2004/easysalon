export function Alert({ message, tone = 'error' }) {
  const tones = {
    error: 'border-rose-400/30 bg-rose-400/10 text-rose-100',
    success: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-100',
    info: 'border-sky-400/30 bg-sky-400/10 text-sky-100',
  }

  if (!message) {
    return null
  }

  return <div className={`rounded-2xl border px-4 py-3 text-sm ${tones[tone]}`}>{message}</div>
}
