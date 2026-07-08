import React from 'react';

/* ── Reusable primitive shapes ──────────────────────────────────── */
function Stars({ count = 18 }) {
  const pts = [
    [28,38],[58,18],[245,48],[268,30],[40,92],[215,20],[178,58],
    [288,78],[14,148],[278,150],[238,110],[50,198],[278,198],[98,14],
    [148,24],[192,72],[82,168],[252,168],[32,122],[305,62],[160,45]
  ];
  return (
    <g>
      {pts.slice(0, count).map(([x, y], i) => {
        const size = 1 + (i % 3) * 0.6;
        return (
          <g key={i}>
            {/* Star glow */}
            <circle cx={x} cy={y} r={size * 2.5} fill="white"
              opacity={0.06 + (i % 4) * 0.02}
              style={{ animation: `twinkle ${1.5 + i * 0.22}s ease-in-out ${i * 0.18}s infinite alternate` }}
            />
            {/* Star core */}
            <circle cx={x} cy={y} r={size} fill="white"
              opacity={0.5 + (i % 5) * 0.1}
              style={{ animation: `twinkle ${1.5 + i * 0.22}s ease-in-out ${i * 0.18}s infinite alternate` }}
            />
          </g>
        );
      })}
    </g>
  );
}

/* ── 3D Moon (1Weather-style) ──────────────────────────────────── */
function Moon({ cx = 175, cy = 108, r = 72 }) {
  const id = `m3d${cx}${cy}`;
  return (
    <g>
      <defs>
        {/* Main 3D surface gradient — top-left highlight to dark bottom-right */}
        <radialGradient id={`${id}_body`} cx="38%" cy="32%" r="65%">
          <stop offset="0%"   stopColor="#fafaf0" />
          <stop offset="20%"  stopColor="#eeeed8" />
          <stop offset="45%"  stopColor="#d8d8c2" />
          <stop offset="70%"  stopColor="#b5b5a0" />
          <stop offset="90%"  stopColor="#8a8a78" />
          <stop offset="100%" stopColor="#656558" />
        </radialGradient>
        {/* Terminator shadow — dark limb */}
        <radialGradient id={`${id}_term`} cx="75%" cy="65%" r="52%">
          <stop offset="0%"   stopColor="rgba(20,18,14,0.5)" />
          <stop offset="50%"  stopColor="rgba(20,18,14,0.18)" />
          <stop offset="100%" stopColor="rgba(20,18,14,0)" />
        </radialGradient>
        {/* Rim light on upper-right edge */}
        <radialGradient id={`${id}_rim`} cx="78%" cy="22%" r="45%">
          <stop offset="0%"   stopColor="rgba(210,220,240,0.4)" />
          <stop offset="100%" stopColor="rgba(210,220,240,0)" />
        </radialGradient>
        {/* Outer glow */}
        <radialGradient id={`${id}_glow`} cx="50%" cy="50%" r="50%">
          <stop offset="55%"  stopColor="rgba(200,210,230,0.15)" />
          <stop offset="100%" stopColor="rgba(200,210,230,0)" />
        </radialGradient>
        {/* Crater shadow filter */}
        <filter id={`${id}_crf`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="blur" />
          <feOffset dx="1" dy="1.2" result="off" />
          <feComposite in="off" in2="SourceAlpha" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Atmospheric glow rings */}
      <circle cx={cx} cy={cy} r={r * 1.6} fill={`url(#${id}_glow)`}
        style={{ animation: 'moonGlow 5s ease-in-out infinite alternate' }} />
      <circle cx={cx} cy={cy} r={r * 1.35} fill="rgba(190,200,220,0.06)"
        style={{ animation: 'moonGlow 5s ease-in-out 1.5s infinite alternate' }} />
      <circle cx={cx} cy={cy} r={r * 1.15} fill="rgba(200,210,225,0.04)" />

      {/* Main moon body */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}_body)`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}_term)`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}_rim)`} />

      {/* ── Detailed craters ── */}
      <g filter={`url(#${id}_crf)`}>
        {/* Large maria (dark plains) */}
        <ellipse cx={cx - 20} cy={cy - 18} rx={14} ry={12} fill="#a8a898" opacity="0.3" />
        <ellipse cx={cx - 22} cy={cy - 20} rx={10} ry={9}  fill="#989888" opacity="0.2" />
        {/* Medium craters */}
        <circle cx={cx + 22} cy={cy + 14} r={11} fill="#a8a898" opacity="0.28" />
        <circle cx={cx + 20} cy={cy + 12} r={8}  fill="#989888" opacity="0.16" />
        <circle cx={cx + 6}  cy={cy + 30} r={8}  fill="#a8a898" opacity="0.25" />
        <circle cx={cx - 18} cy={cy + 22} r={7}  fill="#a8a898" opacity="0.24" />
        {/* Small impact craters */}
        <circle cx={cx + 28} cy={cy - 14} r={5}  fill="#a8a898" opacity="0.22" />
        <circle cx={cx - 8}  cy={cy - 5}  r={4.5} fill="#a8a898" opacity="0.2" />
        <circle cx={cx + 14} cy={cy - 26} r={5}  fill="#a8a898" opacity="0.2" />
        <circle cx={cx - 28} cy={cy + 6}  r={3.5} fill="#a8a898" opacity="0.18" />
        <circle cx={cx + 35} cy={cy + 2}  r={3}  fill="#a8a898" opacity="0.15" />
        <circle cx={cx + 5}  cy={cy - 36} r={3.5} fill="#a8a898" opacity="0.14" />
        <circle cx={cx - 12} cy={cy + 36} r={3}  fill="#a8a898" opacity="0.16" />
      </g>

      {/* Specular highlight — gives 3D sphere illusion */}
      <ellipse cx={cx - r * 0.25} cy={cy - r * 0.3} rx={r * 0.24} ry={r * 0.14}
        fill="rgba(255,255,255,0.14)" transform={`rotate(-20 ${cx - r*0.25} ${cy - r*0.3})`} />
    </g>
  );
}

/* ── 3D Volumetric Cloud (1Weather-style puffy) ───────────────── */
function Cloud3D({ x = 0, y = 0, s = 1, opacity = 1, variant = 'white', drift = '' }) {
  const id = `c3d${x}${y}${s}`.replace(/[-.]/g, '_');

  const palettes = {
    white:    { top: '#ffffff', mid: '#e8eef4', bottom: '#c5d0dc', shadow: '#9ab0c4' },
    gray:     { top: '#c8d4e0', mid: '#a8b8c8', bottom: '#8898a8', shadow: '#607080' },
    dark:     { top: '#788898', mid: '#5a6a7a', bottom: '#445462', shadow: '#2e3e4e' },
    rain:     { top: '#94a8bc', mid: '#748898', bottom: '#546878', shadow: '#3a4e5e' },
    night:    { top: '#8898aa', mid: '#6a7a8c', bottom: '#506070', shadow: '#3a4a58' },
  };
  const p = palettes[variant] || palettes.white;

  const innerCloud = (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity}>
      <defs>
        {/* Vertical gradient for 3D depth — light top, shadowed bottom */}
        <linearGradient id={`${id}_g`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor={p.top}    />
          <stop offset="40%"  stopColor={p.mid}    />
          <stop offset="80%"  stopColor={p.bottom} />
          <stop offset="100%" stopColor={p.shadow} />
        </linearGradient>
        {/* Inner highlight gradient */}
        <radialGradient id={`${id}_h`} cx="40%" cy="25%" r="55%">
          <stop offset="0%"   stopColor="rgba(255,255,255,0.6)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        {/* Soft edge filter for puffy look */}
        <filter id={`${id}_blur`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" />
        </filter>
      </defs>

      {/* Shadow underneath */}
      <ellipse cx={56} cy={68} rx={52} ry={10} fill="rgba(0,0,0,0.08)" />

      {/* Main cloud body — multiple overlapping puffs */}
      <g>
        {/* Bottom flat base */}
        <ellipse cx={56}  cy={56}  rx={56} ry={16} fill={`url(#${id}_g)`} />
        {/* Left puff */}
        <ellipse cx={24}  cy={40}  rx={28} ry={24} fill={`url(#${id}_g)`} />
        {/* Center-left puff (tallest) */}
        <ellipse cx={48}  cy={28}  rx={30} ry={28} fill={`url(#${id}_g)`} />
        {/* Center-right puff */}
        <ellipse cx={72}  cy={32}  rx={26} ry={24} fill={`url(#${id}_g)`} />
        {/* Right puff */}
        <ellipse cx={90}  cy={40}  rx={24} ry={20} fill={`url(#${id}_g)`} />
        {/* Top highlight bumps */}
        <ellipse cx={40}  cy={20}  rx={18} ry={14} fill={p.top} opacity="0.7" />
        <ellipse cx={64}  cy={22}  rx={16} ry={13} fill={p.top} opacity="0.6" />
        {/* Inner light overlay for 3D volume */}
        <ellipse cx={48}  cy={30}  rx={28} ry={22} fill={`url(#${id}_h)`} />
        <ellipse cx={72}  cy={34}  rx={22} ry={18} fill={`url(#${id}_h)`} opacity="0.5" />
      </g>
    </g>
  );

  if (drift) {
    return (
      <g style={{ animation: drift }}>
        {innerCloud}
      </g>
    );
  }
  return innerCloud;
}

/* Legacy flat cloud kept for simple scenes */
function Cloud({ x = 0, y = 0, s = 1, opacity = 1, color = '#ffffff', drift = '' }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity}
       style={drift ? { animation: drift } : undefined}>
      <ellipse cx={55}  cy={34}  rx={46} ry={29} fill={color} fillOpacity="1" />
      <ellipse cx={88}  cy={40}  rx={34} ry={26} fill={color} fillOpacity="1" />
      <ellipse cx={22}  cy={42}  rx={30} ry={23} fill={color} fillOpacity="1" />
      <ellipse cx={56}  cy={54}  rx={52} ry={18} fill={color} fillOpacity="1" />
    </g>
  );
}


/* ═══════════════════════════════════════════════════════════════ */
/*  WEATHER SCENES — 1Weather-inspired                           */
/* ═══════════════════════════════════════════════════════════════ */

/* ── Reusable Sun Component (1Weather-style) ────────────────────── */
function Sun({ cx = 160, cy = 140, r = 62, scale = 1, showRays = true, showSparkles = true, pulseAnimation = true }) {
  const id = `s3d${cx}${cy}${r}`.replace(/[-.]/g, '_');
  
  const rays = Array.from({ length: 48 }, (_, i) => {
    const deg = i * (360 / 48);
    const a = deg * Math.PI / 180;
    let r_tip = 82;
    if (i % 4 === 0) r_tip = 112;      // Long ray
    else if (i % 4 === 2) r_tip = 96;  // Medium ray
    else r_tip = 86;                   // Short ray

    // Organic-looking offset
    const offset = Math.sin(i * 2.3) * 4;
    return { a, length: (r_tip + offset) * (r / 62) };
  });

  const sparklesList = [
    { x: cx - 65 * (r / 62), y: cy - 45 * (r / 62), r: 5 * (r / 62) },   // top-left
    { x: cx + 65 * (r / 62), y: cy - 50 * (r / 62), r: 4 * (r / 62) },   // top-right
    { x: cx + 60 * (r / 62), y: cy + 55 * (r / 62), r: 6 * (r / 62) },   // bottom-right
    { x: cx - 55 * (r / 62), y: cy + 45 * (r / 62), r: 4 * (r / 62) },   // bottom-left
    { x: cx - 85 * (r / 62), y: cy - 5 * (r / 62),  r: 3.5 * (r / 62) }, // far-left
    { x: cx + 85 * (r / 62), y: cy - 10 * (r / 62), r: 5.5 * (r / 62) }  // far-right
  ];

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale}) translate(${-cx}, ${-cy})`}>
      <defs>
        {/* Glow blur filter */}
        <filter id={`${id}_glowBlur`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        
        {/* Sun body 3D radial gradient */}
        <radialGradient id={`${id}_body`} cx="32%" cy="32%" r="68%">
          <stop offset="0%"   stopColor="#FFFFFF" />
          <stop offset="25%"  stopColor="#FFF176" />
          <stop offset="55%"  stopColor="#FFD54F" />
          <stop offset="85%"  stopColor="#FF9800" />
          <stop offset="100%" stopColor="#E65100" />
        </radialGradient>

        {/* Sun sheen glass gradient */}
        <linearGradient id={`${id}_sheen`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="rgba(255, 255, 255, 0.5)" />
          <stop offset="45%"  stopColor="rgba(255, 255, 255, 0.15)" />
          <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
        </linearGradient>

        {/* Sun rays radial gradient */}
        <radialGradient id={`${id}_rays`} cx="50%" cy="50%" r="50%">
          <stop offset="40%"  stopColor="#FFE082" />
          <stop offset="60%"  stopColor="#FFD54F" />
          <stop offset="80%"  stopColor="#FFB300" />
          <stop offset="95%"  stopColor="#FF7043" />
          <stop offset="100%" stopColor="rgba(255, 112, 67, 0)" />
        </radialGradient>

        {/* Clipping path for sheen */}
        <clipPath id={`${id}_clip`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>

      {/* ── Warm Background Glow Rings ── */}
      <circle cx={cx} cy={cy} r={r * 1.85} fill="#FFD54F" opacity="0.05"
        style={pulseAnimation ? { animation: 'sunPulse 4s ease-in-out infinite alternate' } : undefined} />
      <circle cx={cx} cy={cy} r={r * 1.53} fill="#FFD54F" opacity="0.08"
        style={pulseAnimation ? { animation: 'sunPulse 3s ease-in-out 0.5s infinite alternate' } : undefined} />
      <circle cx={cx} cy={cy} r={r * 1.25} fill="#FFE082" opacity="0.12"
        style={pulseAnimation ? { animation: 'sunPulse 3.5s ease-in-out 1s infinite alternate' } : undefined} />

      {/* ── Sun Rays ── */}
      {showRays && (
        <>
          {/* Background glowing rays (blurred) */}
          <g filter={`url(#${id}_glowBlur)`} opacity="0.65">
            {rays.map(({ a, length }, i) => {
              const w = 3.5 * Math.PI / 180;
              const r_base = r - 8;
              const x1 = cx + r_base * Math.cos(a - w);
              const y1 = cy + r_base * Math.sin(a - w);
              const x2 = cx + (length + 8) * Math.cos(a);
              const y2 = cy + (length + 8) * Math.sin(a);
              const x3 = cx + r_base * Math.cos(a + w);
              const y3 = cy + r_base * Math.sin(a + w);
              return (
                <polygon key={`bg-${i}`} points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`} fill="#E65100" />
              );
            })}
          </g>

          {/* Foreground sharp rays */}
          <g>
            {rays.map(({ a, length }, i) => {
              const w = 1.6 * Math.PI / 180;
              const r_base = r - 10;
              const x1 = cx + r_base * Math.cos(a - w);
              const y1 = cy + r_base * Math.sin(a - w);
              const x2 = cx + length * Math.cos(a);
              const y2 = cy + length * Math.sin(a);
              const x3 = cx + r_base * Math.cos(a + w);
              const y3 = cy + r_base * Math.sin(a + w);
              return (
                <polygon key={`fg-${i}`} points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`} fill={`url(#${id}_rays)`}
                  style={{ animation: `twinkle ${2.5 + (i % 5) * 0.3}s ease-in-out ${(i % 7) * 0.2}s infinite alternate` }} />
              );
            })}
          </g>
        </>
      )}

      {/* ── Sun Body ── */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}_body)`} />

      {/* ── Glass Sheen / Reflection ── */}
      <path
        d={`M ${cx - r * 0.88},${cy - r * 0.4} Q ${cx - r * 0.16},${cy + r * 0.16} ${cx + r * 0.88},${cy + r * 0.4} L ${cx + r * 1.3},${cy + r * 0.4} L ${cx + r * 1.3},${cy - r * 1.3} L ${cx - r * 0.88},${cy - r * 1.3} Z`}
        fill={`url(#${id}_sheen)`}
        clipPath={`url(#${id}_clip)`}
      />

      {/* ── Sparkles ── */}
      {showSparkles && sparklesList.map(({ x, y, r: sr }, i) => {
        const path = `M ${x},${y - sr} Q ${x},${y} ${x + sr},${y} Q ${x},${y} ${x},${y + sr} Q ${x},${y} ${x - sr},${y} Q ${x},${y} ${x},${y - sr} Z`;
        return (
          <g key={i} style={{ animation: `twinkle ${1.8 + i * 0.4}s ease-in-out ${i * 0.3}s infinite alternate` }}>
            {/* Sparkle Glow */}
            <circle cx={x} cy={y} r={sr * 2} fill="#FFD54F" opacity="0.15" filter={`url(#${id}_glowBlur)`} />
            {/* Sparkle Shape */}
            <path d={path} fill="#FFFDE7" opacity="0.9" />
            {/* Sparkle Center dot */}
            <circle cx={x} cy={y} r="1" fill="#FFFFFF" />
          </g>
        );
      })}
    </g>
  );
}

/* ── Clear Day ─────────────────────────────────────────────────── */
function ClearDay() {
  return (
    <svg viewBox="0 0 320 290" width="100%" height="100%">
      <Sun cx={160} cy={140} r={62} showSparkles={true} showRays={true} />
    </svg>
  );
}

/* ── Clear Night ───────────────────────────────────────────────── */
function ClearNight() {
  return (
    <svg viewBox="0 0 320 290" width="100%" height="100%">
      <Stars count={20} />
      <Moon cx={160} cy={130} r={82} />
    </svg>
  );
}

/* ── Partly Cloudy Night (1Weather reference) ─────────────────── */
function CloudyNight() {
  return (
    <svg viewBox="0 0 320 290" width="100%" height="100%">
      <Stars count={16} />
      <Moon cx={170} cy={100} r={78} />
      {/* 3D clouds drifting in front of moon */}
      <Cloud3D x={100} y={135} s={1.2} variant="night"
        drift="cloudDrift1 18s ease-in-out infinite alternate" />
      <Cloud3D x={-15} y={170} s={1.0} variant="night" opacity={0.85}
        drift="cloudDrift2 22s ease-in-out infinite alternate" />
      <Cloud3D x={185} y={160} s={0.75} variant="night" opacity={0.6}
        drift="cloudDrift3 26s ease-in-out infinite alternate" />
    </svg>
  );
}

/* ── Partly Cloudy Day ─────────────────────────────────────────── */
function CloudyDay() {
  return <ClearDay />;
}

/* ── Overcast ──────────────────────────────────────────────────── */
function Overcast({ night = false }) {
  if (!night) return <ClearDay />;
  const v = 'night';
  return (
    <svg viewBox="0 0 320 290" width="100%" height="100%">
      <Stars count={6} />
      {/* Layered 3D cloud cover */}
      <Cloud3D x={125} y={50} s={1.1} variant={v} opacity={0.8}
        drift="cloudDrift3 24s ease-in-out infinite alternate" />
      <Cloud3D x={20}  y={110} s={1.3} variant={v}
        drift="cloudDrift1 18s ease-in-out infinite alternate" />
      <Cloud3D x={130} y={150} s={1.0} variant={v} opacity={0.9}
        drift="cloudDrift2 20s ease-in-out infinite alternate" />
    </svg>
  );
}

/* ── Rain ──────────────────────────────────────────────────────── */
function Rain() {
  const drops = [68,98,130,162,194,226,258,78,110,143,175,207,240];
  return (
    <svg viewBox="0 0 320 290" width="100%" height="100%">
      <defs>
        <linearGradient id="rain_drop_grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#d2e7ff" stopOpacity="0.85" />
          <stop offset="70%" stopColor="#55aaff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#1e88e5" stopOpacity="0.15" />
        </linearGradient>
        <style>{`
          @keyframes ripple {
            0% { transform: scale(0.1); opacity: 0; }
            10% { opacity: 0.75; }
            80% { opacity: 0.25; }
            100% { transform: scale(1.3); opacity: 0; }
          }
        `}</style>
      </defs>

      {/* 2 extra background clouds */}
      <Cloud3D x={125} y={15} s={0.9} variant="rain" opacity={0.7}
        drift="cloudDrift3 28s ease-in-out infinite alternate" />
      <Cloud3D x={-20} y={45} s={0.95} variant="rain" opacity={0.8}
        drift="cloudDrift2 24s ease-in-out infinite alternate" />
      
      {/* Main cloud */}
      <Cloud3D x={30} y={35} s={1.3} variant="rain"
        drift="cloudDrift1 22s ease-in-out infinite alternate" />

      {/* Ground ripples for 3D depth */}
      {[
        { x: 98, y: 228, r: 8, delay: '0s' },
        { x: 143, y: 236, r: 12, delay: '0.4s' },
        { x: 194, y: 226, r: 10, delay: '0.8s' },
        { x: 240, y: 232, r: 9, delay: '1.2s' },
      ].map((rip, i) => (
        <ellipse key={`rip-${i}`} cx={rip.x} cy={rip.y} rx={rip.r} ry={rip.r * 0.35}
          fill="none" stroke="#a2d5ff" strokeWidth="1.2" opacity="0"
          style={{
            transformOrigin: `${rip.x}px ${rip.y}px`,
            animation: `ripple 2s cubic-bezier(0.1, 0.8, 0.3, 1) ${rip.delay} infinite`
          }}
        />
      ))}

      {/* 3D Volumetric Raindrops */}
      {drops.map((x, i) => {
        const row2 = i >= 7;
        const dy   = row2 ? 22 : 0;
        const h    = row2 ? 20 : 25;
        const w    = row2 ? 2.5 : 3.2;
        return (
          <rect key={i}
            x={x} y={135 + dy}
            width={w} height={h}
            rx={w / 2}
            fill="url(#rain_drop_grad)"
            transform={`rotate(-18, ${x}, ${135 + dy})`}
            opacity={row2 ? 0.6 : 0.9}
            style={{ animation: `rainDrop ${1.1 + (i % 4) * 0.15}s linear ${(i % 7) * 0.12}s infinite` }}
          />
        );
      })}
    </svg>
  );
}

/* ── Snow ──────────────────────────────────────────────────────── */
function Snow() {
  const flakes = [
    [82,155],[118,178],[158,152],[198,172],[238,155],
    [102,200],[142,212],[180,196],[222,212],[262,194]
  ];
  return (
    <svg viewBox="0 0 320 290" width="100%" height="100%">
      <Cloud3D x={32} y={28} s={1.45} variant="gray"
        drift="cloudDrift2 20s ease-in-out infinite alternate" />
      {flakes.map(([x, y], i) => (
        <g key={i} transform={`translate(${x},${y})`}
          style={{ animation: `snowFall ${1.8 + i * 0.2}s ease-in-out ${i * 0.28}s infinite` }}>
          <circle r="4" fill="white" opacity="0.9" />
          <circle r="2" fill="white" opacity="0.6" />
        </g>
      ))}
    </svg>
  );
}

/* ── Storm ─────────────────────────────────────────────────────── */
function Storm() {
  const drops = [68,105,200,230,262,145,180];
  return (
    <svg viewBox="0 0 320 290" width="100%" height="100%">
      <defs>
        <linearGradient id="storm_drop_grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="40%" stopColor="#c5e3ff" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#4ba3ff" stopOpacity="0.2" />
        </linearGradient>
        <style>{`
          @keyframes ripple_storm {
            0% { transform: scale(0.1); opacity: 0; }
            10% { opacity: 0.65; }
            80% { opacity: 0.2; }
            100% { transform: scale(1.3); opacity: 0; }
          }
        `}</style>
      </defs>

      {/* 2 extra background clouds */}
      <Cloud3D x={130} y={5} s={0.9} variant="dark" opacity={0.75}
        drift="cloudDrift3 26s ease-in-out infinite alternate" />
      <Cloud3D x={-15} y={40} s={0.95} variant="dark" opacity={0.8}
        drift="cloudDrift2 20s ease-in-out infinite alternate" />

      {/* Main cloud */}
      <Cloud3D x={25} y={25} s={1.35} variant="dark"
        drift="cloudDrift1 15s ease-in-out infinite alternate" />

      {/* Lightning bolts */}
      <polyline points="170,125 152,170 168,170 146,220"
        fill="none" stroke="#ffe050" strokeWidth="5.5"
        strokeLinejoin="round" strokeLinecap="round"
        style={{ animation: 'lightning 2.4s ease-in-out infinite' }}
      />
      <polyline points="108,130 96,160 106,160 92,192"
        fill="none" stroke="#ffe050" strokeWidth="3.5"
        strokeLinejoin="round" strokeLinecap="round" opacity="0.6"
        style={{ animation: 'lightning 3.2s ease-in-out 1.2s infinite' }}
      />

      {/* Ground ripples for storm */}
      {[
        { x: 105, y: 235, r: 8, delay: '0.2s' },
        { x: 180, y: 242, r: 10, delay: '0.6s' },
        { x: 230, y: 230, r: 9, delay: '1.0s' },
      ].map((rip, i) => (
        <ellipse key={`rip-${i}`} cx={rip.x} cy={rip.y} rx={rip.r} ry={rip.r * 0.35}
          fill="none" stroke="#ffe050" strokeWidth="1.0" opacity="0"
          style={{
            transformOrigin: `${rip.x}px ${rip.y}px`,
            animation: `ripple_storm 1.8s cubic-bezier(0.1, 0.8, 0.3, 1) ${rip.delay} infinite`
          }}
        />
      ))}

      {/* 3D Volumetric Raindrops */}
      {drops.map((x, i) => (
        <rect key={i}
          x={x} y={135 + i * 3}
          width={2.5} height={20}
          rx={1.25}
          fill="url(#storm_drop_grad)"
          transform={`rotate(-18, ${x}, ${135 + i * 3})`}
          opacity={0.7}
          style={{ animation: `rainDrop ${1 + i * 0.16}s linear ${i * 0.15}s infinite` }}
        />
      ))}
    </svg>
  );
}

/* ── Fog ───────────────────────────────────────────────────────── */
function Fog() {
  return (
    <svg viewBox="0 0 320 290" width="100%" height="100%">
      <Cloud3D x={40} y={30} s={1.2} variant="gray" opacity={0.65}
        drift="cloudDrift2 28s ease-in-out infinite alternate" />
      {[85, 125, 165, 205, 240].map((y, i) => (
        <rect key={i} x={10 + i * 5} y={y} width={270 - i * 15} height={14} rx="7"
          fill="white" opacity={0.18 + i * 0.04}
          style={{ animation: `fogDrift ${2.8 + i * 0.55}s ease-in-out ${i * 0.38}s infinite alternate` }}
        />
      ))}
    </svg>
  );
}

/* ── Small icon for hourly strip ───────────────────────────────── */
export function SmallWeatherIcon({ type, size = 36 }) {
  const s = size;
  const icons = {
    'clear-day': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        {[0,60,120,180,240,300].map((deg, i) => {
          const a = deg * Math.PI / 180;
          return <line key={i} x1={18+Math.cos(a)*10} y1={18+Math.sin(a)*10}
            x2={18+Math.cos(a)*14} y2={18+Math.sin(a)*14}
            stroke="#FFD54F" strokeWidth="2.5" strokeLinecap="round" />;
        })}
        <circle cx="18" cy="18" r="7.5" fill="#FFB300" />
      </svg>
    ),
    'clear-night': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        <path d="M12 22a9 9 0 0 0 13-13 7.2 7.2 0 1 1-13 13z" fill="#FFF59D" />
      </svg>
    ),
    'cloudy-day': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        <circle cx="13" cy="13" r="6" fill="#FFB300" />
        {[0,90,180,270].map((deg, i) => {
          const a = deg * Math.PI / 180;
          return <line key={i} x1={13+Math.cos(a)*8} y1={13+Math.sin(a)*8}
            x2={13+Math.cos(a)*11} y2={13+Math.sin(a)*11}
            stroke="#FFD54F" strokeWidth="2" strokeLinecap="round" />;
        })}
        <ellipse cx="22" cy="21" rx="9.5" ry="6.5" fill="#FFFFFF" />
        <ellipse cx="14" cy="23" rx="7.5" ry="5.5" fill="#ECEFF1" />
        <ellipse cx="22" cy="26" rx="10"  ry="4"   fill="#CFD8DC" />
      </svg>
    ),
    'cloudy-night': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        <path d="M10 17a6.5 6.5 0 0 0 9.5-9.5 5.2 5.2 0 1 1-9.5 9.5z" fill="#FFF59D" />
        <ellipse cx="22" cy="21" rx="9.5" ry="6.5" fill="#FFFFFF" opacity="0.95" />
        <ellipse cx="14" cy="23" rx="7.5" ry="5.5" fill="#ECEFF1" opacity="0.95" />
        <ellipse cx="22" cy="26" rx="10"  ry="4"   fill="#CFD8DC" opacity="0.95" />
      </svg>
    ),
    'overcast': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        {/* Back cloud */}
        <ellipse cx="16" cy="18" rx="8" ry="6" fill="#B0BEC5" />
        <ellipse cx="12" cy="21" rx="6" ry="5" fill="#90A4AE" />
        {/* Front cloud */}
        <ellipse cx="23" cy="21" rx="9" ry="6.5" fill="#FFFFFF" />
        <ellipse cx="16" cy="23" rx="8" ry="5.5" fill="#ECEFF1" />
        <ellipse cx="23" cy="26" rx="10" ry="4"   fill="#CFD8DC" />
      </svg>
    ),
    'rain': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        <ellipse cx="18" cy="14" rx="11" ry="7.5" fill="#FFFFFF" />
        <ellipse cx="24" cy="17" rx="8"  ry="6.5" fill="#ECEFF1" />
        <ellipse cx="14" cy="18" rx="7"  ry="5.5" fill="#CFD8DC" />
        {[11,18,25].map((x,i) => (
          <line key={i} x1={x} y1={25} x2={x-2.5} y2={32}
            stroke="#29B6F6" strokeWidth="2.2" strokeLinecap="round" />
        ))}
      </svg>
    ),
    'snow': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        <ellipse cx="18" cy="14" rx="11" ry="7.5" fill="#FFFFFF" />
        <ellipse cx="24" cy="17" rx="8"  ry="6.5" fill="#ECEFF1" />
        {[12,18,24].map((x,i) => (
          <circle key={i} cx={x} cy={27} r="2" fill="white" />
        ))}
        {[15,21].map((x,i) => (
          <circle key={i} cx={x} cy={31} r="1.5" fill="white" />
        ))}
      </svg>
    ),
    'storm': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        <ellipse cx="18" cy="13" rx="11.5" ry="7.5" fill="#ECEFF1" />
        <ellipse cx="24" cy="16" rx="8.5"  ry="6.5" fill="#CFD8DC" />
        {/* Lightning */}
        <polyline points="19,20 15,27 19,27 14,34" fill="none"
          stroke="#FFD54F" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {/* Some rain */}
        {[10,25].map((x,i) => (
          <line key={i} x1={x} y1={24} x2={x-2} y2={30}
            stroke="#29B6F6" strokeWidth="2" strokeLinecap="round" />
        ))}
      </svg>
    ),
    'fog': (
      <svg width={s} height={s} viewBox="0 0 36 36">
        <ellipse cx="18" cy="14" rx="10" ry="7" fill="#ECEFF1" opacity="0.6" />
        {[18,23,28,33].map((y, i) => (
          <rect key={i} x={4} y={y} width={28-i*2} height={3} rx="1.5" fill="#B0BEC5" opacity={0.6+i*0.1} />
        ))}
      </svg>
    ),
  };
  const key = icons[type] ? type : (type?.includes('night') ? 'cloudy-night' : 'overcast');
  return <span style={{ display:'inline-flex' }}>{icons[key] ?? icons['overcast']}</span>;
}

/* ── Main export ───────────────────────────────────────────────── */
export default function WeatherIllustration({ weatherId, icon }) {
  const type = getType(weatherId, icon);
  const map = {
    'clear-day':      <ClearDay />,
    'clear-night':    <ClearNight />,
    'cloudy-day':     <CloudyDay />,
    'cloudy-night':   <CloudyNight />,
    'overcast':       <Overcast />,
    'overcast-night': <Overcast night />,
    'rain':           <Rain />,
    'snow':           <Snow />,
    'storm':          <Storm />,
    'fog':            <Fog />,
  };
  return (
    <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center' }}
         className="weather-illustration-anim">
      {map[type] ?? <CloudyNight />}
    </div>
  );
}

function getType(id, icon = '') {
  const n = icon?.endsWith('n');
  if (id >= 200 && id < 300) return 'storm';
  if (id >= 300 && id < 600) return 'rain';
  if (id >= 600 && id < 700) return 'snow';
  if (id >= 700 && id < 800) return 'fog';
  if (id === 800)             return n ? 'clear-night' : 'clear-day';
  if (id <= 802)              return n ? 'cloudy-night' : 'cloudy-day';
  return n ? 'overcast-night' : 'overcast';
}
