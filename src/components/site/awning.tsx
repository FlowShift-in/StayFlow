/** The striped cloth over the shops and lodges of an Indian main street. */
export function Awning() {
  return (
    <svg className="h-12 w-full shrink-0 md:h-16" aria-hidden="true">
      <defs>
        <pattern id="awning" width="64" height="64" patternUnits="userSpaceOnUse">
          <path d="M0 0h32v30a16 16 0 0 1-32 0Z" fill="#1d6b57" />
          <path d="M32 0h32v30a16 16 0 0 1-32 0Z" fill="#9fc7b8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#awning)" />
    </svg>
  );
}
