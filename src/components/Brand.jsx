export function Logo({ stacked = false, className = '' }) {
  return (
    <svg aria-hidden="true" focusable="false" className={className} viewBox={stacked ? '0 0 194 93' : '0 0 207 38'}>
      {stacked ? (
        <>
          <use href="/logo.svg#spiral" x="18" width="158" height="52" />
          <use href="/logo.svg#letras" y="58" width="194" height="35" />
        </>
      ) : (
        <>
          <use href="/logo.svg#spiral" x="0" y="7" width="65" height="25" />
          <use href="/logo.svg#letras" x="76" y="6" width="130" height="26" />
        </>
      )}
    </svg>
  );
}

export function WhatsAppIcon({ size = 20 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.8 11.8a8.8 8.8 0 0 1-13.1 7.7L3 20.8l1.35-4.55A8.8 8.8 0 1 1 20.8 11.8Z" />
      <path d="M8.5 7.6c.28-.32.6-.3.83.16l.96 1.96c.12.29-.01.49-.56 1.06-.22.24-.15.43.04.72.8 1.22 1.78 2.17 3.24 2.8.35.15.53.1.74-.16l.83-1.03c.2-.24.43-.24.75-.1l1.75.82c.4.2.43.47.29.93-.26.9-1.05 1.59-2.14 1.55-1.29-.05-3.58-1-5.5-2.84-1.7-1.62-2.68-3.4-2.64-4.47.02-.58.34-1.09.71-1.4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Ant({ className = '' }) {
  return (
    <svg aria-hidden="true" focusable="false" className={className} viewBox="0 0 40 26" fill="currentColor">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m16 12-4-5-6-2m12 7 2-7-4-4m4 11 7-5 1-4m-12 11-5 5-6 1m14-5 1 6-3 4m4-11 6 5 1 4m4-13 3-5 4-1m-7 9 6 1 2 3" />
      </g>
      <ellipse cx="8.5" cy="13" rx="7.5" ry="4.5" transform="rotate(-9 8.5 13)" />
      <ellipse cx="19.2" cy="12.9" rx="4.7" ry="3.1" />
      <ellipse cx="27.5" cy="11.7" rx="4" ry="3.8" transform="rotate(-15 27.5 11.7)" />
    </svg>
  );
}
