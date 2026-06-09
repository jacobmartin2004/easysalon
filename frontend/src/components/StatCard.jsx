export function StatCard({ label, value, accent, helper }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/6 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.18)] backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-stone-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
        </div>
        <div className={`h-12 w-12 rounded-2xl ${accent}`} />
      </div>
      {helper ? <p className="mt-4 text-sm text-stone-400">{helper}</p> : null}
    </div>
  )
}
