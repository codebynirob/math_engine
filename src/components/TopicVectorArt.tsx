import type { TopicId } from '../types/curriculum';

interface TopicVectorArtProps {
  topicId: TopicId;
  className?: string;
}

/**
 * Bespoke, mathematically accurate SVG vector diagrams for all 11 curriculum topics.
 * Designed in a unified architectural palette (cobalt #2563EB, emerald #059669,
 * amber #D97706, soft slate grids) so cards and lessons feel visual rather than text-heavy.
 */
export function TopicVectorArt({
  topicId,
  className = 'h-full w-full',
}: TopicVectorArtProps) {
  switch (topicId) {
    case 'operations':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          {/* Subtle grid */}
          <path d="M0 30H280M0 60H280M0 90H280M0 120H280M56 0V150M112 0V150M168 0V150M224 0V150" stroke="#E2E8F0" strokeWidth="1" />
          {/* Precedence Expression Tree */}
          <line x1="140" y1="34" x2="88" y2="76" stroke="#94A3B8" strokeWidth="2" />
          <line x1="140" y1="34" x2="192" y2="76" stroke="#2563EB" strokeWidth="2.2" />
          <line x1="192" y1="76" x2="162" y2="118" stroke="#059669" strokeWidth="2" />
          <line x1="192" y1="76" x2="222" y2="118" stroke="#059669" strokeWidth="2" />
          {/* Nodes */}
          <circle cx="140" cy="34" r="16" fill="#0F172A" />
          <text x="140" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700">+</text>
          <rect x="68" y="60" width="40" height="32" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="88" y="81" textAnchor="middle" fill="#334155" fontSize="14" fontWeight="600" fontFamily="IBM Plex Mono, monospace">4</text>
          <circle cx="192" cy="76" r="16" fill="#2563EB" />
          <text x="192" y="82" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700">×</text>
          <rect x="144" y="103" width="36" height="30" rx="8" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
          <text x="162" y="123" textAnchor="middle" fill="#065F46" fontSize="13" fontWeight="600" fontFamily="IBM Plex Mono, monospace">3</text>
          <rect x="204" y="103" width="36" height="30" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          <text x="222" y="123" textAnchor="middle" fill="#92400E" fontSize="13" fontWeight="600" fontFamily="IBM Plex Mono, monospace">4²</text>
          {/* Fraction visual bar on left */}
          <rect x="24" y="106" width="84" height="16" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="24" y="106" width="34" height="16" rx="4" fill="#2563EB" fillOpacity="0.85" />
          <rect x="58" y="106" width="22" height="16" fill="#059669" fillOpacity="0.8" />
        </svg>
      );

    case 'algebra-geometry':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          <path d="M0 30H280M0 60H280M0 90H280M0 120H280M40 0V150M80 0V150M120 0V150M160 0V150M200 0V150M240 0V150" stroke="#E2E8F0" strokeWidth="1" />
          {/* Squares on right triangle legs (Pythagorean visual proof) */}
          <rect x="64" y="64" width="36" height="36" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
          <rect x="100" y="100" width="48" height="34" fill="#D1FAE5" stroke="#059669" strokeWidth="1.5" />
          {/* Hypotenuse tilted square */}
          <polygon points="100,64 148,100 184,52 136,16" fill="#FEF3C7" fillOpacity="0.8" stroke="#D97706" strokeWidth="1.5" />
          {/* Right Triangle */}
          <polygon points="100,64 100,100 148,100" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="100" y="91" width="9" height="9" stroke="#0F172A" strokeWidth="1.5" />
          {/* Clean mathematical labels */}
          <text x="82" y="86" textAnchor="middle" fill="#1D4ED8" fontSize="12" fontWeight="600" fontFamily="IBM Plex Mono, monospace">a²</text>
          <text x="124" y="121" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="600" fontFamily="IBM Plex Mono, monospace">b²</text>
          <text x="142" y="62" textAnchor="middle" fill="#B45309" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">c²</text>
          {/* Linear slope badge on right */}
          <line x1="196" y1="126" x2="256" y2="78" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="212" cy="113" r="4" fill="#2563EB" />
          <circle cx="242" cy="89" r="4" fill="#059669" />
        </svg>
      );

    case 'exponentials':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          <path d="M0 30H280M0 60H280M0 90H280M0 120H280M56 0V150M112 0V150M168 0V150M224 0V150" stroke="#E2E8F0" strokeWidth="1" />
          {/* Axes */}
          <line x1="28" y1="122" x2="256" y2="122" stroke="#64748B" strokeWidth="1.5" />
          <line x1="92" y1="14" x2="92" y2="136" stroke="#64748B" strokeWidth="1.5" />
          {/* Mirror line y = x */}
          <line x1="56" y1="144" x2="220" y2="14" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 4" />
          {/* Doubling bars */}
          <rect x="112" y="106" width="14" height="16" rx="2" fill="#DBEAFE" />
          <rect x="140" y="90" width="14" height="32" rx="2" fill="#BFDBFE" />
          <rect x="168" y="58" width="14" height="64" rx="2" fill="#93C5FD" />
          {/* Exponential curve 2^x */}
          <path d="M32 119 C 80 118, 128 112, 162 76 C 180 56, 192 32, 200 14" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          {/* Inverse log curve */}
          <path d="M104 136 C 114 106, 146 78, 250 58" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="92" cy="110" r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="107" cy="122" r="4.5" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
          <text x="210" y="30" fill="#1D4ED8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">2ˣ</text>
          <text x="220" y="76" fill="#047857" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">log₂x</text>
        </svg>
      );

    case 'functions':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          <path d="M0 30H280M0 60H280M0 90H280M0 120H280M56 0V150M112 0V150M168 0V150M224 0V150" stroke="#E2E8F0" strokeWidth="1" />
          {/* Axes */}
          <line x1="24" y1="90" x2="256" y2="90" stroke="#64748B" strokeWidth="1.5" />
          <line x1="100" y1="14" x2="100" y2="138" stroke="#64748B" strokeWidth="1.5" />
          {/* Ghost parent parabola y = x^2 */}
          <path d="M48 16 Q 100 164, 152 16" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="4 4" fill="none" />
          {/* Shifted parabola y = (x-2)^2 - 1 */}
          <path d="M108 16 Q 168 206, 228 16" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Shift arrow from origin to vertex */}
          <path d="M104 90 L 160 90 L 160 107" stroke="#D97706" strokeWidth="1.8" strokeDasharray="3 2" />
          {/* Roots */}
          <circle cx="141" cy="90" r="4" fill="#059669" />
          <circle cx="195" cy="90" r="4" fill="#059669" />
          {/* Vertex */}
          <circle cx="168" cy="111" r="10" fill="#2563EB" fillOpacity="0.18" />
          <circle cx="168" cy="111" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          <text x="180" y="128" fill="#1D4ED8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">(h, k)</text>
        </svg>
      );

    case 'trigonometry':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          <path d="M0 30H280M0 75H280M0 120H280M75 0V150M145 0V150M215 0V150" stroke="#E2E8F0" strokeWidth="1" />
          {/* Unit Circle */}
          <circle cx="75" cy="75" r="46" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <line x1="20" y1="75" x2="132" y2="75" stroke="#64748B" strokeWidth="1.2" />
          <line x1="75" y1="20" x2="75" y2="130" stroke="#64748B" strokeWidth="1.2" />
          {/* Right triangle inside unit circle at 45 deg */}
          <line x1="75" y1="75" x2="108" y2="42" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="108" y1="42" x2="108" y2="75" stroke="#059669" strokeWidth="2.6" />
          <line x1="75" y1="75" x2="108" y2="75" stroke="#D97706" strokeWidth="2.6" />
          {/* Projection dotted line to sine wave */}
          <line x1="108" y1="42" x2="168" y2="42" stroke="#059669" strokeWidth="1.4" strokeDasharray="3 3" />
          {/* Sine wave */}
          <line x1="145" y1="75" x2="264" y2="75" stroke="#64748B" strokeWidth="1.2" />
          <path d="M145 75 C 165 25, 185 25, 205 75 C 225 125, 245 125, 265 75" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <circle cx="108" cy="42" r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="168" cy="42" r="4.5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.8" />
          <text x="114" y="64" fill="#047857" fontSize="10" fontWeight="600" fontFamily="IBM Plex Mono, monospace">sinθ</text>
        </svg>
      );

    case 'sequences-series':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          {/* Visual proof of 1/2 + 1/4 + 1/8 + ... = 1 on left */}
          <rect x="26" y="24" width="102" height="102" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="26" y="24" width="51" height="102" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="1.2" />
          <rect x="77" y="24" width="51" height="51" fill="#059669" fillOpacity="0.2" stroke="#059669" strokeWidth="1.2" />
          <rect x="77" y="75" width="25.5" height="51" fill="#D97706" fillOpacity="0.22" stroke="#D97706" strokeWidth="1.2" />
          <rect x="102.5" y="75" width="25.5" height="25.5" fill="#6366F1" fillOpacity="0.24" stroke="#4F46E5" strokeWidth="1.2" />
          <text x="51" y="79" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">1/2</text>
          <text x="102" y="54" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">1/4</text>
          {/* Convergent staircase bars on right */}
          <line x1="152" y1="126" x2="256" y2="126" stroke="#64748B" strokeWidth="1.5" />
          <line x1="152" y1="34" x2="256" y2="34" stroke="#059669" strokeWidth="1.4" strokeDasharray="4 3" />
          <rect x="160" y="78" width="16" height="48" rx="3" fill="#2563EB" />
          <rect x="182" y="56" width="16" height="70" rx="3" fill="#3B82F6" />
          <rect x="204" y="45" width="16" height="81" rx="3" fill="#60A5FA" />
          <rect x="226" y="39" width="16" height="87" rx="3" fill="#059669" />
          <text x="205" y="26" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="600" fontFamily="IBM Plex Mono, monospace">Σ → S∞</text>
        </svg>
      );

    case 'complex-numbers':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          {/* Concentric polar circles */}
          <circle cx="110" cy="78" r="26" stroke="#E2E8F0" strokeWidth="1.2" />
          <circle cx="110" cy="78" r="52" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Re & Im axes */}
          <line x1="28" y1="78" x2="252" y2="78" stroke="#64748B" strokeWidth="1.5" />
          <line x1="110" y1="14" x2="110" y2="140" stroke="#64748B" strokeWidth="1.5" />
          {/* z = a + bi vector */}
          <line x1="110" y1="78" x2="188" y2="36" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="188" y1="36" x2="188" y2="78" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="3 3" />
          {/* Conjugate mirror z-bar */}
          <line x1="110" y1="78" x2="188" y2="120" stroke="#059669" strokeWidth="2.2" strokeDasharray="5 3" strokeLinecap="round" />
          <circle cx="188" cy="36" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="188" cy="120" r="4.5" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
          <text x="236" y="72" fill="#475569" fontSize="10" fontWeight="600" fontFamily="IBM Plex Mono, monospace">Re</text>
          <text x="116" y="24" fill="#475569" fontSize="10" fontWeight="600" fontFamily="IBM Plex Mono, monospace">Im</text>
          <text x="196" y="34" fill="#1D4ED8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">a+bi</text>
          <text x="196" y="128" fill="#047857" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">a−bi</text>
        </svg>
      );

    case 'limits':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          <path d="M0 30H280M0 60H280M0 90H280M0 120H280M56 0V150M112 0V150M168 0V150M224 0V150" stroke="#E2E8F0" strokeWidth="1" />
          {/* Axes */}
          <line x1="30" y1="122" x2="254" y2="122" stroke="#64748B" strokeWidth="1.5" />
          <line x1="56" y1="16" x2="56" y2="136" stroke="#64748B" strokeWidth="1.5" />
          {/* Dashed limit lines to L and c */}
          <line x1="56" y1="58" x2="154" y2="58" stroke="#059669" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="154" y1="58" x2="154" y2="122" stroke="#D97706" strokeWidth="1.5" strokeDasharray="4 3" />
          {/* Curve approaching hole */}
          <path d="M34 108 C 80 86, 118 70, 148 60" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <path d="M160 56 C 190 46, 222 36, 250 22" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          {/* Hollow removable hole */}
          <circle cx="154" cy="58" r="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.8" />
          {/* Converging approach markers */}
          <circle cx="122" cy="70" r="3.5" fill="#059669" />
          <circle cx="186" cy="46" r="3.5" fill="#059669" />
          <text x="40" y="62" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">L</text>
          <text x="154" y="136" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">c</text>
        </svg>
      );

    case 'calculus':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          <path d="M0 30H280M0 60H280M0 90H280M0 120H280M56 0V150M112 0V150M168 0V150M224 0V150" stroke="#E2E8F0" strokeWidth="1" />
          {/* Riemann integral rectangles under curve */}
          <rect x="64" y="90" width="22" height="32" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1" />
          <rect x="86" y="72" width="22" height="50" fill="#BFDBFE" stroke="#3B82F6" strokeWidth="1" />
          <rect x="108" y="58" width="22" height="64" fill="#93C5FD" stroke="#2563EB" strokeWidth="1" />
          <rect x="130" y="54" width="22" height="68" fill="#BFDBFE" stroke="#3B82F6" strokeWidth="1" />
          <rect x="152" y="64" width="22" height="58" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1" />
          {/* Axes */}
          <line x1="26" y1="122" x2="254" y2="122" stroke="#64748B" strokeWidth="1.5" />
          <line x1="48" y1="16" x2="48" y2="136" stroke="#64748B" strokeWidth="1.5" />
          {/* Smooth function curve */}
          <path d="M36 112 C 74 92, 108 42, 146 52 C 184 62, 212 96, 246 42" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Tangent line showing derivative slope */}
          <line x1="178" y1="108" x2="254" y2="28" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="222" cy="62" r="5" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
          <text x="200" y="34" fill="#047857" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">f′(x)</text>
          <text x="108" y="108" textAnchor="middle" fill="#1E40AF" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">∫dx</text>
        </svg>
      );

    case 'linear-algebra':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          {/* Faint original square grid */}
          <path d="M40 30H240M40 70H240M40 110H240M80 14V136M140 14V136M200 14V136" stroke="#E2E8F0" strokeWidth="1" />
          {/* Sheared transformed grid lines */}
          <path d="M52 124 L 228 76 M 78 88 L 254 40" stroke="#BFDBFE" strokeWidth="1.2" />
          <path d="M90 130 L 142 26 M 150 114 L 202 10" stroke="#BFDBFE" strokeWidth="1.2" />
          {/* Determinant parallelogram */}
          <polygon points="96,112 184,88 214,34 126,58" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="1.6" />
          {/* Basis vectors i-hat and j-hat */}
          <line x1="96" y1="112" x2="184" y2="88" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
          <line x1="96" y1="112" x2="126" y2="58" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          <circle cx="96" cy="112" r="4" fill="#0F172A" />
          <circle cx="184" cy="88" r="4.5" fill="#059669" />
          <circle cx="126" cy="58" r="4.5" fill="#D97706" />
          <text x="155" y="76" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">det(A)</text>
        </svg>
      );

    case 'probability-statistics':
      return (
        <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
          <rect width="280" height="150" fill="#F8FAFC" />
          <path d="M0 30H280M0 60H280M0 90H280M0 120H280" stroke="#E2E8F0" strokeWidth="1" />
          {/* Shaded 1-sigma probability region */}
          <path d="M102 120 L 102 64 C 118 34, 130 28, 140 28 C 150 28, 162 34, 178 64 L 178 120 Z" fill="#2563EB" fillOpacity="0.18" />
          {/* Histogram bars */}
          <rect x="64" y="106" width="16" height="14" rx="2" fill="#E2E8F0" />
          <rect x="84" y="90" width="16" height="30" rx="2" fill="#CBD5E1" />
          <rect x="104" y="64" width="16" height="56" rx="2" fill="#93C5FD" fillOpacity="0.55" />
          <rect x="124" y="38" width="16" height="82" rx="2" fill="#60A5FA" fillOpacity="0.55" />
          <rect x="144" y="38" width="16" height="82" rx="2" fill="#60A5FA" fillOpacity="0.55" />
          <rect x="164" y="64" width="16" height="56" rx="2" fill="#93C5FD" fillOpacity="0.55" />
          <rect x="184" y="90" width="16" height="30" rx="2" fill="#CBD5E1" />
          <rect x="204" y="106" width="16" height="14" rx="2" fill="#E2E8F0" />
          {/* Normal distribution bell curve */}
          <path d="M30 120 C 66 120, 88 106, 108 62 C 122 32, 132 26, 140 26 C 148 26, 158 32, 172 62 C 192 106, 214 120, 250 120" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Mean axis */}
          <line x1="140" y1="22" x2="140" y2="124" stroke="#059669" strokeWidth="1.6" strokeDasharray="3 3" />
          <line x1="24" y1="120" x2="256" y2="120" stroke="#64748B" strokeWidth="1.5" />
          <text x="140" y="136" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">μ</text>
        </svg>
      );
  }
}
