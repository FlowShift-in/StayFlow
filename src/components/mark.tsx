/** The StayFlow mark: a room key, drawn in the current text colour. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 32" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.2">
      <circle cx="9" cy="8" r="6" />
      <path d="M9 14v16M9 21h7M9 28.4h5.5" />
    </svg>
  );
}
