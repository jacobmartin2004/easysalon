export function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white md:text-4xl">
          {title}
        </h2>
        {description ? <p className="mt-3 text-sm text-stone-400">{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  )
}
