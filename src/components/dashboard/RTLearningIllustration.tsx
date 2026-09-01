/**
 * The welcome banner's picture: a stack of textbooks under a graduation cap,
 * and a laptop playing a lesson — the three things RoundTutor sells, drawn in
 * one scene. Purely decorative, so it stays out of the accessibility tree.
 *
 * Flat shapes with a single dark ink, so it reads at banner size and holds up
 * on the brand pink without an outline.
 */

const INK = '#2b2540';
const INK_SOFT = '#3d3558';

/** A four-pointed sparkle centred on (x, y). */
function Sparkle({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path
      d={`M${x} ${y - size}Q${x} ${y} ${x + size} ${y}Q${x} ${y} ${x} ${y + size}Q${x} ${y} ${x - size} ${y}Q${x} ${y} ${x} ${y - size}Z`}
      fill="#ffffff"
    />
  );
}

export function RTLearningIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 330 210"
      fill="none"
      aria-hidden
      focusable="false"
      className={className}
    >
      {/* Soft halo behind the scene. */}
      <circle cx="176" cy="112" r="96" fill="#ffffff" fillOpacity="0.14" />
      <circle cx="176" cy="112" r="66" fill="#ffffff" fillOpacity="0.1" />

      {/* Laptop screen, with a lesson paused mid-way. */}
      <rect x="118" y="38" width="156" height="104" rx="11" fill={INK} />
      <rect x="127" y="47" width="138" height="86" rx="6" fill="#ffffff" />
      <rect x="135" y="55" width="122" height="52" rx="5" fill="#fde7ef" />
      <circle cx="196" cy="81" r="15" fill="#f44b87" />
      <path d="M191 73.5v15l12-7.5z" fill="#ffffff" />
      <rect x="135" y="115" width="122" height="6" rx="3" fill="#ece8f3" />
      <rect x="135" y="115" width="76" height="6" rx="3" fill="#f44b87" />
      <circle
        cx="211"
        cy="118"
        r="5"
        fill="#ffffff"
        stroke="#f44b87"
        strokeWidth="2.5"
      />

      {/* Laptop base. */}
      <path
        d="M100 142h192l12 15.5a3 3 0 0 1-2.4 4.5H90.4a3 3 0 0 1-2.4-4.5z"
        fill={INK_SOFT}
      />
      <rect x="176" y="142" width="40" height="5" rx="2.5" fill={INK} />

      {/* Textbooks. */}
      <rect x="10" y="142" width="84" height="20" rx="4" fill="#8b5cf6" />
      <rect
        x="10"
        y="149"
        width="84"
        height="3"
        fill="#ffffff"
        fillOpacity="0.35"
      />
      <rect x="18" y="122" width="70" height="20" rx="4" fill="#ffc84a" />
      <rect
        x="18"
        y="129"
        width="70"
        height="3"
        fill="#ffffff"
        fillOpacity="0.45"
      />
      <rect x="13" y="102" width="78" height="20" rx="4" fill="#34d399" />
      <rect
        x="13"
        y="109"
        width="78"
        height="3"
        fill="#ffffff"
        fillOpacity="0.4"
      />

      {/* Graduation cap resting on the books. */}
      <path d="M30 88v11c0 5 11 9 22 9s22-4 22-9V88l-22 8z" fill={INK_SOFT} />
      <path d="M52 64l44 16-44 16L8 80z" fill={INK} />
      <path
        d="M52 80l30 5v17"
        stroke="#ffc84a"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="82" cy="104" r="4" fill="#ffc84a" />

      {/* Pencil leaning on the laptop. */}
      <g transform="rotate(28 300 110)">
        <rect x="292" y="58" width="15" height="72" rx="2" fill="#ffc84a" />
        <rect
          x="297"
          y="58"
          width="5"
          height="72"
          fill="#ffffff"
          fillOpacity="0.35"
        />
        <rect x="292" y="48" width="15" height="12" rx="3" fill="#f9a8c9" />
        <rect x="292" y="58" width="15" height="4" fill="#d6d1e0" />
        <path d="M292 130h15l-7.5 16z" fill="#f6dcb4" />
        <path d="M297.2 141h4.6l-2.3 5z" fill={INK} />
      </g>

      {/* An A+ sticker, because the point of all of it is a result. */}
      <circle cx="262" cy="34" r="20" fill="#34d399" />
      <text
        x="262"
        y="40"
        textAnchor="middle"
        fontFamily="var(--font-manrope), system-ui, sans-serif"
        fontSize="17"
        fontWeight="800"
        fill="#ffffff"
      >
        A+
      </text>

      <Sparkle x={108} y={24} size={8} />
      <Sparkle x={306} y={180} size={6} />
      <Sparkle x={24} y={40} size={6} />
      <Sparkle x={150} y={186} size={4} />
    </svg>
  );
}
