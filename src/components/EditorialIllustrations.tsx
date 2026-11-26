/**
 * Multi-layered architectural SVG editorial illustrations for the Learner Hub
 * and Manager Studio headers, designed for crisp visual clarity on every viewport.
 */
export function HeroMathAtlasArt({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 320"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="atlasBg" x1="0" y1="0" x2="560" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="55%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#ECFDF5" />
        </linearGradient>
        <linearGradient id="parabolaFill" x1="280" y1="70" x2="280" y2="270" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
        </linearGradient>
        <linearGradient id="waveGrad" x1="60" y1="180" x2="500" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <rect width="560" height="320" rx="16" fill="url(#atlasBg)" />

      {/* Architectural coordinate grid */}
      <g stroke="#CBD5E1" strokeOpacity="0.45" strokeWidth="1">
        <path d="M0 40H560M0 80H560M0 120H560M0 160H560M0 200H560M0 240H560M0 280H560" />
        <path d="M56 0V320M112 0V320M168 0V320M224 0V320M280 0V320M336 0V320M392 0V320M448 0V320M504 0V320" />
      </g>

      {/* Main axes */}
      <line x1="36" y1="224" x2="524" y2="224" stroke="#94A3B8" strokeWidth="1.5" />
      <line x1="280" y1="28" x2="280" y2="292" stroke="#94A3B8" strokeWidth="1.5" />

      {/* Concentric unit-circle rings */}
      <circle cx="152" cy="144" r="68" fill="#FFFFFF" fillOpacity="0.7" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="152" cy="144" r="46" stroke="#2563EB" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 4" />
      <line x1="152" y1="144" x2="198" y2="96" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="198" y1="96" x2="198" y2="144" stroke="#059669" strokeWidth="2.5" />
      <line x1="152" y1="144" x2="198" y2="144" stroke="#D97706" strokeWidth="2.5" />
      <circle cx="198" cy="96" r="6" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />

      {/* Riemann rectangles on right */}
      <g fill="#059669" fillOpacity="0.14" stroke="#059669" strokeOpacity="0.4" strokeWidth="1">
        <rect x="336" y="182" width="26" height="42" rx="2" />
        <rect x="362" y="148" width="26" height="76" rx="2" />
        <rect x="388" y="116" width="26" height="108" rx="2" />
        <rect x="414" y="96" width="26" height="128" rx="2" />
        <rect x="440" y="114" width="26" height="110" rx="2" />
      </g>

      {/* Shaded parabola arch */}
      <path
        d="M170 224 Q 280 28 390 224 Z"
        fill="url(#parabolaFill)"
      />
      <path
        d="M170 224 Q 280 28 390 224"
        stroke="#2563EB"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Flowing harmonic sine ribbon */}
      <path
        d="M44 218 C 110 132, 174 132, 240 202 C 306 272, 376 122, 442 104 C 478 94, 502 120, 524 144"
        stroke="url(#waveGrad)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* Key focal points */}
      <circle cx="280" cy="126" r="14" fill="#2563EB" fillOpacity="0.16" />
      <circle cx="280" cy="126" r="6.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
      <circle cx="426" cy="105" r="6" fill="#059669" stroke="#FFFFFF" strokeWidth="2.5" />
      <circle cx="390" cy="224" r="5" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="170" cy="224" r="5" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />

      {/* Subtle vector parallelogram card */}
      <polygon
        points="426,238 492,226 512,180 446,192"
        fill="#FFFFFF"
        fillOpacity="0.85"
        stroke="#2563EB"
        strokeWidth="1.5"
      />
      <line x1="426" y1="238" x2="492" y2="226" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="426" y1="238" x2="446" y2="192" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function ManagerStudioArt({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 220"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="studioBg" x1="0" y1="0" x2="460" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#EFF6FF" />
        </linearGradient>
      </defs>
      <rect width="460" height="220" rx="14" fill="url(#studioBg)" />
      <g stroke="#CBD5E1" strokeOpacity="0.45" strokeWidth="1">
        <path d="M0 44H460M0 88H460M0 132H460M0 176H460" />
        <path d="M46 0V220M92 0V220M138 0V220M184 0V220M230 0V220M276 0V220M322 0V220M368 0V220M414 0V220" />
      </g>

      {/* Stacked blueprint problem cards */}
      <rect x="34" y="42" width="166" height="128" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="50" y="60" width="66" height="8" rx="4" fill="#BFDBFE" />
      <rect x="50" y="78" width="132" height="10" rx="5" fill="#0F172A" fillOpacity="0.82" />
      <rect x="50" y="96" width="96" height="8" rx="4" fill="#94A3B8" fillOpacity="0.6" />
      {/* Mini MCQ option pills inside blueprint card */}
      <rect x="50" y="118" width="134" height="18" rx="6" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
      <circle cx="62" cy="127" r="4" fill="#059669" />
      <rect x="74" y="124" width="68" height="6" rx="3" fill="#065F46" fillOpacity="0.55" />
      <rect x="50" y="142" width="134" height="16" rx="6" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />

      {/* Flow arrow from Author Card to Interactive Graph Card */}
      <path d="M208 106 H 246" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
      <polygon points="252,106 242,100 242,112" fill="#2563EB" />

      {/* Graph & Equation Output Card */}
      <rect x="260" y="34" width="168" height="148" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeOpacity="0.35" strokeWidth="1.5" />
      <line x1="276" y1="138" x2="412" y2="138" stroke="#94A3B8" strokeWidth="1.2" />
      <line x1="344" y1="54" x2="344" y2="164" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M294 64 Q 344 198 394 64" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="344" cy="131" r="10" fill="#2563EB" fillOpacity="0.16" />
      <circle cx="344" cy="131" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="406" cy="54" r="10" fill="#059669" />
      <path d="M401 54 L 404.5 57.5 L 411 50.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
