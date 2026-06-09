export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-[28px] border border-dashed border-white/15 bg-white/4 p-8 text-center">
      <h3 className="text-xl font-semibold text-white">{title}</h3>
      <p className="mt-3 text-sm text-stone-400">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
