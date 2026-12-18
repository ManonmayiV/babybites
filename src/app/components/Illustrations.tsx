// Hand-drawn style scenes in SVG, in the spirit of storybook illustrations. Drawn in code, so no image licensing.
const INK = '#5a3b2a';
const S = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** Toddler in a car seat with a snack bowl, a parent offering an apple slice. */
export function SnackTimeScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 680 450" className={className} role="img" aria-labelledby="snack-t">
      <title id="snack-t">A happy toddler in a car seat eating snacks while a parent offers an apple slice</title>
      <rect width="680" height="450" rx="28" fill="#f6e7cf" />
      {/* window */}
      <path d="M40 40 H330 Q350 40 345 60 L320 200 H40Z" fill="#fff6e6" {...S} />
      <path d="M60 170 Q120 150 190 172 T320 165" fill="none" stroke="#e7cfa8" strokeWidth="6" />
      {/* seat back */}
      <path d="M170 120 Q170 60 260 60 H400 Q480 60 480 130 V330 H170Z" fill="#d9c0a0" {...S} />
      <path d="M200 140 Q200 95 270 95 H390 Q450 95 450 145 V320 H200Z" fill="#e8d4b8" {...S} />
      {/* harness */}
      <path d="M255 250 L300 330 M395 250 L350 330" stroke="#6b5847" strokeWidth="14" strokeLinecap="round" />
      {/* body */}
      <path d="M240 260 Q325 220 410 260 L420 360 H230Z" fill="#f08a3e" {...S} />
      {/* legs */}
      <path d="M240 350 Q250 400 210 420 H300 Q320 380 320 350Z" fill="#5f7fa8" {...S} />
      <path d="M330 350 Q330 390 350 420 H430 Q400 390 410 350Z" fill="#5f7fa8" {...S} />
      <ellipse cx="225" cy="420" rx="34" ry="18" fill="#7d97b8" {...S} />
      <ellipse cx="410" cy="420" rx="34" ry="18" fill="#7d97b8" {...S} />
      {/* head */}
      <circle cx="325" cy="180" r="72" fill="#ffd9bd" {...S} />
      <path d="M258 165 Q262 105 330 104 Q395 106 397 160 Q370 128 330 140 Q300 120 258 165Z" fill="#c9824f" {...S} />
      <circle cx="252" cy="190" r="14" fill="#ffd9bd" {...S} />
      <circle cx="398" cy="190" r="14" fill="#ffd9bd" {...S} />
      {/* happy closed eyes */}
      <path d="M290 175 Q300 165 310 175 M340 175 Q350 165 360 175" fill="none" {...S} />
      <circle cx="285" cy="205" r="10" fill="#ff9e9e" opacity=".6" />
      <circle cx="368" cy="205" r="10" fill="#ff9e9e" opacity=".6" />
      {/* open laughing mouth */}
      <path d="M300 200 Q325 240 352 200Z" fill="#b84a4a" {...S} />
      <path d="M312 222 Q326 232 340 222" fill="#ff8f8f" />
      {/* hand with snack */}
      <circle cx="280" cy="235" r="18" fill="#ffd9bd" {...S} />
      <path d="M262 246 Q245 270 250 290" stroke="#f08a3e" strokeWidth="22" strokeLinecap="round" />
      <ellipse cx="290" cy="218" rx="11" ry="9" fill="#d99a4e" {...S} />
      {/* bowl */}
      <ellipse cx="335" cy="318" rx="62" ry="16" fill="#e9dcc2" {...S} />
      <path d="M273 318 Q280 370 335 372 Q390 370 397 318" fill="#d8c7a6" {...S} />
      <g transform="translate(316 314) rotate(0)"><path d="M-16 0 A16 16 0 0 1 16 0Z" fill="#d6453a" {...S} /><path d="M-11 0 A11 11 0 0 1 11 0Z" fill="#fff4dc" /><circle cx="0" cy="-5" r="3" fill="{INK}" /></g><g transform="translate(350 314) rotate(0)"><path d="M-16 0 A16 16 0 0 1 16 0Z" fill="#d6453a" {...S} /><path d="M-11 0 A11 11 0 0 1 11 0Z" fill="#fff4dc" /><circle cx="0" cy="-5" r="3" fill="{INK}" /></g>
      <circle cx="315" cy="318" r="9" fill="#d99a4e" {...S} />
      <circle cx="355" cy="320" r="9" fill="#d99a4e" {...S} />
      {/* bottle in cup holder */}
      <rect x="98" y="270" width="54" height="80" rx="16" fill="#9dc3dd" {...S} />
      <rect x="110" y="248" width="30" height="24" rx="6" fill="#6f9fc0" {...S} />
      <path d="M118 248 V230 H132 V248" fill="#6f9fc0" {...S} />
      <path d="M85 340 H165 V370 Q125 390 85 370Z" fill="#c9ae8b" {...S} />
      {/* parent */}
      <path d="M600 450 Q600 330 560 300 Q520 280 500 300 L470 450Z" fill="#8aa07a" {...S} />
      <circle cx="560" cy="200" r="62" fill="#f2c4a2" {...S} />
      <path d="M500 190 Q505 120 575 128 Q640 140 630 220 Q610 160 560 165 Q520 170 500 190Z" fill="#7b5236" {...S} />
      <path d="M520 205 Q528 198 536 205" fill="none" {...S} />
      <path d="M515 232 Q530 248 548 236" fill="none" {...S} />
      {/* parent hand with apple */}
      <path d="M500 330 Q470 320 445 300" stroke="#8aa07a" strokeWidth="30" strokeLinecap="round" />
      <circle cx="440" cy="296" r="18" fill="#f2c4a2" {...S} />
      <g transform="translate(430 284) rotate(-10)"><path d="M-20 0 A20 20 0 0 1 20 0Z" fill="#d6453a" {...S} /><path d="M-15 0 A15 15 0 0 1 15 0Z" fill="#fff4dc" /><circle cx="0" cy="-6" r="3" fill="{INK}" /></g>
      {/* floating apple + sparkles */}
      <g transform="translate(175 170) rotate(-15)"><path d="M-26 0 A26 26 0 0 1 26 0Z" fill="#d6453a" {...S} /><path d="M-21 0 A21 21 0 0 1 21 0Z" fill="#fff4dc" /><circle cx="0" cy="-8" r="3" fill="{INK}" /></g>
      {[[250, 75], [225, 130], [215, 205]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 12} L${x + 3} ${y - 3} L${x + 12} ${y} L${x + 3} ${y + 3} L${x} ${y + 12} L${x - 3} ${y + 3} L${x - 12} ${y} L${x - 3} ${y - 3}Z`} fill="#f2b84b" stroke={INK} strokeWidth="2" />
      ))}
      <text x="70" y="85" fontSize="40" fontWeight="800" fill={INK} fontFamily="Comic Sans MS, Marker Felt, cursive">SNACK</text>
      <text x="95" y="125" fontSize="40" fontWeight="800" fill={INK} fontFamily="Comic Sans MS, Marker Felt, cursive">TIME!</text>
    </svg>
  );
}

/** Toddler in a high chair at a cosy restaurant, with a smiling parent and a juice. */
export function DinerScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 500 400" className={className} role="img" aria-labelledby="diner-t">
      <title id="diner-t">A toddler in a high chair eating at a cosy restaurant table next to a laughing parent</title>
      <defs>
        <radialGradient id="lamp" cx="50%" cy="0%" r="80%"><stop offset="0" stopColor="#ffd48a" stopOpacity=".9" /><stop offset="1" stopColor="#ffd48a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="500" height="400" rx="28" fill="#4a3a33" />
      <rect x="250" y="20" width="230" height="170" rx="10" fill="#2f3b4a" stroke="#6b5444" strokeWidth="8" />
      <path d="M365 20 V190 M250 105 H480" stroke="#6b5444" strokeWidth="6" />
      <circle cx="300" cy="70" r="3" fill="#ffe7a8" /><circle cx="420" cy="140" r="2.5" fill="#ffe7a8" /><circle cx="440" cy="60" r="2" fill="#ffe7a8" />
      {/* lamps */}
      <path d="M130 0 V40 M240 0 V30" stroke="#2a201b" strokeWidth="3" />
      <path d="M100 70 Q130 30 160 70Z" fill="#f2a84b" stroke="#2a201b" strokeWidth="3" />
      <path d="M215 55 Q240 25 265 55Z" fill="#f2a84b" stroke="#2a201b" strokeWidth="3" />
      <ellipse cx="130" cy="150" rx="140" ry="120" fill="url(#lamp)" />
      {/* parent */}
      <path d="M330 400 Q330 290 400 270 Q470 290 480 400Z" fill="#9aa3ab" {...S} />
      <circle cx="400" cy="200" r="58" fill="#e8b48e" {...S} />
      <path d="M342 190 Q345 135 400 132 Q458 135 460 195 Q440 160 400 162 Q360 160 342 190Z" fill="#2a201b" {...S} />
      <path d="M372 198 Q382 190 392 198 M410 198 Q420 190 430 198" fill="none" {...S} />
      <path d="M375 222 Q402 258 430 222Z" fill="#fff" {...S} />
      <circle cx="362" cy="220" r="8" fill="#e07a6a" opacity=".5" /><circle cx="440" cy="220" r="8" fill="#e07a6a" opacity=".5" />
      {/* table */}
      <path d="M0 300 H500 V400 H0Z" fill="#c98a3a" />
      <path d="M0 300 H500" stroke="#8c5a22" strokeWidth="5" />
      {/* high chair */}
      <path d="M40 150 Q40 120 80 120 H170 Q210 120 210 150 V300 H40Z" fill="#a86b3c" {...S} />
      <path d="M30 255 H220 V285 H30Z" fill="#c18450" {...S} />
      {/* toddler */}
      <path d="M70 300 Q70 220 125 215 Q180 220 180 300Z" fill="#efe2cc" {...S} />
      <circle cx="125" cy="160" r="54" fill="#ffd9bd" {...S} />
      <path d="M70 160 Q66 95 125 100 Q185 98 182 165 Q170 125 150 135 Q140 118 120 130 Q95 118 70 160Z" fill="#3b2a22" {...S} />
      <circle cx="105" cy="165" r="8" fill="#2a1d16" /><circle cx="148" cy="165" r="8" fill="#2a1d16" />
      <circle cx="108" cy="162" r="3" fill="#fff" /><circle cx="151" cy="162" r="3" fill="#fff" />
      <circle cx="90" cy="185" r="9" fill="#ff9e9e" opacity=".6" /><circle cx="162" cy="185" r="9" fill="#ff9e9e" opacity=".6" />
      <ellipse cx="126" cy="192" rx="7" ry="5" fill="#b84a4a" />
      {/* hands */}
      <circle cx="115" cy="205" r="14" fill="#ffd9bd" {...S} />
      <ellipse cx="124" cy="196" rx="11" ry="8" fill="#f6d36b" {...S} />
      <circle cx="172" cy="228" r="13" fill="#ffd9bd" {...S} />
      {/* plate and food */}
      <ellipse cx="250" cy="318" rx="58" ry="14" fill="#3f6d73" {...S} />
      <ellipse cx="235" cy="314" rx="12" ry="6" fill="#f6d36b" /><ellipse cx="262" cy="312" rx="12" ry="6" fill="#f6d36b" /><ellipse cx="250" cy="320" rx="11" ry="5" fill="#f6d36b" />
      {/* juice */}
      <path d="M425 260 L435 360 H475 L485 260Z" fill="#f7c24a" fillOpacity=".85" {...S} />
      <path d="M470 240 L455 330" stroke="#3f8f5a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="445" cy="270" r="9" fill="#7cc48a" />
      {/* phone */}
      <rect x="140" y="335" width="80" height="34" rx="6" fill="#1f1f22" />
    </svg>
  );
}
