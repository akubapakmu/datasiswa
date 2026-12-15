interface MuriaLogoProps {
  size?: 'sm' | 'lg'
  lightText?: boolean
}

export function MuriaLogo({ size = 'sm', lightText = false }: MuriaLogoProps) {
  if (size === 'lg') {
    return (
      <div className="flex flex-col items-center">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/35 bg-slate-900/90 shadow-lg shadow-emerald-950/50">
          <svg className="h-10 w-10" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <defs>
              <linearGradient
                id="muriaEmblemLg"
                x1="10"
                y1="10"
                x2="54"
                y2="54"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            <path
              d="M14 46V20L25 31L32 22L39 31L50 20V46"
              stroke="url(#muriaEmblemLg)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="45" y="11" width="7" height="7" rx="1.8" fill="#34d399" />
          </svg>
        </div>
        <span className="text-2xl font-extrabold tracking-[0.14em] text-emerald-400 uppercase">
          MURIAEDU
        </span>
        <span className="mt-1 text-[10px] font-semibold tracking-[0.26em] text-emerald-200/75 uppercase">
          FUTURE OF LEARNING
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-slate-900">
        <svg className="h-5 w-5" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M14 46V20L25 31L32 22L39 31L50 20V46"
            stroke="#34d399"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="45" y="11" width="7" height="7" rx="1.8" fill="#22d3ee" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`text-sm font-extrabold tracking-wide ${
            lightText ? 'text-white' : 'text-[var(--color-ink)]'
          }`}
        >
          MuriaEdu
        </div>
        <div
          className={`text-[10px] font-medium tracking-[0.12em] uppercase ${
            lightText ? 'text-emerald-200/75' : 'text-[var(--color-ink-subtle)]'
          }`}
        >
          Portal Pendidikan
        </div>
      </div>
    </div>
  )
}
