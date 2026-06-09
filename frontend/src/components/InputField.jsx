export function InputField({
  label,
  error,
  hint,
  className = '',
  textarea = false,
  ...props
}) {
  const sharedClassName =
    'w-full rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm text-stone-100 outline-none transition placeholder:text-stone-500 focus:border-amber-300 focus:bg-white/10'

  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-medium text-stone-200">{label}</span>
      {textarea ? (
        <textarea className={`${sharedClassName} min-h-28 resize-y`} {...props} />
      ) : (
        <input className={sharedClassName} {...props} />
      )}
      {hint ? <span className="mt-2 block text-xs text-stone-400">{hint}</span> : null}
      {error ? <span className="mt-2 block text-xs text-rose-300">{error}</span> : null}
    </label>
  )
}
