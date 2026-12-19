/**
 * SmartEdu brand mark: the graduation cap on an indigo tile.
 * Same artwork as public/smartedu-mark.svg (favicon, landing page), drawn inline
 * so every surface (landing, demo, centre admin, platform admin, auth pages)
 * shows one identical logo at any size.
 */
export function BrandMark({ size = 32, className, title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      style={{ display: 'block', flex: 'none' }}
    >
      <rect width="40" height="40" rx="9" fill="#5051d9" />
      <g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m6 16 14-7 14 7-14 7Z" />
        <path d="M12 20v8c5 4 11 4 16 0v-8M34 16v11" />
      </g>
    </svg>
  );
}
