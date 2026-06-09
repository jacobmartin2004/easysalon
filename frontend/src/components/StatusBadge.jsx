export function StatusBadge({ status }) {
  const styles = {
    OPEN: 'bg-emerald-400/15 text-emerald-200 ring-emerald-300/20',
    CLOSED: 'bg-stone-400/15 text-stone-200 ring-stone-300/20',
    BUSY: 'bg-amber-400/15 text-amber-100 ring-amber-300/20',
    WAITING: 'bg-sky-400/15 text-sky-100 ring-sky-300/20',
    IN_PROGRESS: 'bg-violet-400/15 text-violet-100 ring-violet-300/20',
    COMPLETED: 'bg-emerald-400/15 text-emerald-100 ring-emerald-300/20',
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
        styles[status] || 'bg-white/10 text-white ring-white/10'
      }`}
    >
      {status?.replace('_', ' ')}
    </span>
  )
}
