export function Button({
  children,
  className = '',
  isLoading = false,
  variant = 'primary',
  ...props
}) {
  const variants = {
    primary:
      'bg-amber-400 text-stone-950 shadow-[0_12px_30px_rgba(245,158,11,0.3)] hover:bg-amber-300',
    secondary:
      'bg-white/10 text-stone-100 ring-1 ring-white/15 hover:bg-white/15',
    ghost:
      'bg-transparent text-stone-200 ring-1 ring-white/10 hover:bg-white/6',
    danger:
      'bg-rose-500 text-white hover:bg-rose-400',
  }

  return (
    <button
      className={`inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? 'Please wait...' : children}
    </button>
  )
}
