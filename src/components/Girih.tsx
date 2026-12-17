/** Repeating eight-point star lattice, drawn from Central Asian tilework. */
export function Girih({ className = "" }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <defs>
        <pattern id="girih" width="64" height="64" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M32 8l6.8 9.2 11.2-1.6-1.6 11.2L57.6 32l-9.2 6.8 1.6 11.2-11.2-1.6L32 57.6l-6.8-9.2-11.2 1.6 1.6-11.2L6.4 32l9.2-6.8-1.6-11.2 11.2 1.6z" />
            <path d="M0 0l6.4 6.4M64 0l-6.4 6.4M0 64l6.4-6.4M64 64l-6.4-6.4" />
            <circle cx="32" cy="32" r="7" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#girih)" />
    </svg>
  );
}
