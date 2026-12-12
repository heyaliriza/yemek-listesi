/** Uygulama simgesi: buharı tüten bir kâse. public/logo.svg ile aynı çizim. */
export function Logo({ className = 'size-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="var(--accent, #B4441F)" />
      <g fill="none" stroke="var(--on-accent, #fff)" strokeLinecap="round" strokeWidth="22">
        <path d="M196 200c-22-24 22-44 0-72" />
        <path d="M256 200c-22-24 22-44 0-72" />
        <path d="M316 200c-22-24 22-44 0-72" />
      </g>
      <g fill="var(--on-accent, #fff)">
        <rect x="104" y="236" width="304" height="28" rx="14" />
        <path d="M124 264h264a132 132 0 0 1-264 0z" />
        <rect x="206" y="384" width="100" height="24" rx="12" />
      </g>
    </svg>
  )
}
