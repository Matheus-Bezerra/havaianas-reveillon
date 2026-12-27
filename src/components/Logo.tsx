import { BRAND_LOGO } from "@/data/brand-logo";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox={BRAND_LOGO.viewBox}
      role="img"
      aria-label={BRAND_LOGO.name}
      fill="currentColor"
      className={className}
    >
      <g transform={BRAND_LOGO.transform}>
        {BRAND_LOGO.paths.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
    </svg>
  );
}
