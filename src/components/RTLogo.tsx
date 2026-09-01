/**
 * The RoundTutor mark. The same artwork ships as `src/app/icon.svg` and
 * `public/roundtutor-logo.svg`, so the tab icon and the in-app mark stay the
 * same drawing.
 *
 * It is inlined rather than loaded through <img> so it paints with the first
 * render, and it carries its own rounded background — no tile wrapper needed.
 *
 * Every place it is used sits beside the word "RoundTutor", so the mark is
 * decorative and stays out of the accessibility tree.
 */
export function RTLogo({
  size = 36,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      focusable="false"
      className={className}
    >
      <rect width="120" height="120" rx="27" fill="#F8C5AE" />
      <g
        fill="none"
        stroke="#000000"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="41" cy="37" r="7.5" />
        <circle cx="77" cy="44" r="7.5" />
        <path d="M26 69V62C26 49.5 32 44 41.5 44C51 44 57 51 57 62V70" />
        <path d="M66 69C67.5 56.5 74 51 82.5 51C92 51 98 58 98 69" />
        <path d="M27 66C28 85 37.5 96 51.5 96C65.5 96 75 85 76 68" />
        <path d="M38 67C39 78 44 84 52 84C60 84 65 78 66 67" />
      </g>
    </svg>
  );
}
