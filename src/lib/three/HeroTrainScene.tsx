'use client';

import React, { useEffect, useRef, useState } from 'react';

function AtmosphericParticles({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 36 }, () => ({
      x: Math.random() * (canvas.width || 800),
      y: Math.random() * (canvas.height || 500),
      r: 0.8 + Math.random() * 1.8,
      vx: -0.18 - Math.random() * 0.25,
      vy: -0.06 + Math.random() * 0.12,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = isDark ? '#E8C166' : '#D97706';
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x < 0) m.x = canvas.width;
        if (m.y < 0) m.y = canvas.height;
        if (m.y > canvas.height) m.y = 0;
        ctx.globalAlpha = m.alpha * (isDark ? 0.55 : 0.25);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      animId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isDark]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

/**
 * Right-weighted Vande Bharat viaduct horizon scene matching Home_Page.png (sunrise)
 * and Dark_Home_Page.png (twilight lagoon), layered with a lightweight desktop-only
 * ThreeUI atmospheric particle field.
 */
export function HeroTrainScene({ isDark }: { isDark: boolean }) {
  const [enableShader, setEnableShader] = useState(false);

  useEffect(() => {
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnableShader(desktopMq.matches && !motionMq.matches);
    update();
    desktopMq.addEventListener('change', update);
    motionMq.addEventListener('change', update);
    return () => {
      desktopMq.removeEventListener('change', update);
      motionMq.removeEventListener('change', update);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
      {/* Base sky backdrop */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isDark
            ? 'bg-gradient-to-br from-[#0B1120] via-[#131C35] to-[#1E1B3A]'
            : 'bg-gradient-to-br from-[#FAF9F6] via-[#F7F3E9] to-[#EAE6D7]'
        }`}
      />

      {/* Lightweight desktop-only atmospheric particle drift */}
      {enableShader && (
        <div className="absolute right-0 top-0 bottom-0 w-[62%] opacity-40 mix-blend-screen">
          <AtmosphericParticles isDark={isDark} />
        </div>
      )}

      {/* Right-aligned scenic viaduct & Vande Bharat illustration */}
      <div className="absolute right-0 top-0 bottom-0 w-full lg:w-[68%] opacity-40 sm:opacity-65 lg:opacity-100">
        <svg
          viewBox="0 0 1100 540"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
        >
          <defs>
            <radialGradient id="heroSunGlow" cx="68%" cy="28%" r="48%">
              <stop offset="0%" stopColor={isDark ? '#E8C166' : '#FFF7D6'} stopOpacity={isDark ? '0.45' : '0.95'} />
              <stop offset="45%" stopColor={isDark ? '#7C5A3B' : '#FCD34D'} stopOpacity={isDark ? '0.18' : '0.35'} />
              <stop offset="100%" stopColor={isDark ? '#0B1120' : '#FAF9F6'} stopOpacity="0" />
            </radialGradient>

            <linearGradient id="mountainFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#242F4D' : '#CBD5C0'} />
              <stop offset="100%" stopColor={isDark ? '#151E34' : '#A9BFA6'} />
            </linearGradient>

            <linearGradient id="mountainMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#19243E' : '#7E9F83'} />
              <stop offset="100%" stopColor={isDark ? '#0E1729' : '#587A61'} />
            </linearGradient>

            <linearGradient id="waterSurface" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#1A2744' : '#B7CBBF'} />
              <stop offset="100%" stopColor={isDark ? '#0B1120' : '#7E988D'} />
            </linearGradient>

            <linearGradient id="viaductStone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#323F5C' : '#9B8976'} />
              <stop offset="100%" stopColor={isDark ? '#192238' : '#6A5B4D'} />
            </linearGradient>

            <linearGradient id="vbBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#F8FAFC' : '#FFFFFF'} />
              <stop offset="100%" stopColor={isDark ? '#CBD5E1' : '#E2E8F0'} />
            </linearGradient>

            <linearGradient id="vbStripe" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={isDark ? '#E8C166' : '#2563EB'} />
              <stop offset="100%" stopColor={isDark ? '#D4A338' : '#1E40AF'} />
            </linearGradient>
          </defs>

          {/* Horizon Glow */}
          <rect width="1100" height="540" fill="url(#heroSunGlow)" />

          {/* Sun / Twilight Disc */}
          <circle
            cx="755"
            cy="150"
            r={isDark ? 34 : 44}
            fill={isDark ? '#E8C166' : '#FFFBEB'}
            opacity={isDark ? 0.25 : 0.85}
          />

          {/* Stars in Dark Mode */}
          {isDark &&
            [
              [420, 62],
              [510, 44],
              [620, 78],
              [845, 52],
              [930, 88],
              [995, 42],
              [690, 38],
              [565, 112],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={idx % 2 === 0 ? 1.5 : 1}
                fill="#F8FAFC"
                opacity={0.45 + (idx % 3) * 0.2}
              />
            ))}

          {/* Distant & Mid Mountains */}
          <path
            d="M 160 310 Q 320 215 470 265 T 790 215 T 1100 250 L 1100 360 L 160 360 Z"
            fill="url(#mountainFar)"
            opacity="0.82"
          />
          <path
            d="M 210 345 Q 370 255 540 305 T 890 250 T 1100 295 L 1100 390 L 210 390 Z"
            fill="url(#mountainMid)"
            opacity="0.92"
          />

          {/* Reflective Lagoon / Valley Water */}
          <rect x="260" y="340" width="840" height="200" fill="url(#waterSurface)" opacity="0.88" />
          {/* Golden water shimmer */}
          <ellipse
            cx="755"
            cy="410"
            rx="160"
            ry="18"
            fill={isDark ? '#E8C166' : '#FDE68A'}
            opacity={isDark ? '0.16' : '0.28'}
          />

          {/* Overhead Catenary Wires */}
          <path
            d="M 240 275 Q 640 225 1100 182"
            stroke={isDark ? '#E8C166' : '#475569'}
            strokeWidth="0.9"
            strokeOpacity="0.35"
            fill="none"
          />
          <path
            d="M 240 288 Q 640 236 1100 192"
            stroke={isDark ? '#E8C166' : '#475569'}
            strokeWidth="0.8"
            strokeOpacity="0.28"
            fill="none"
          />

          {/* Arched Stone Viaduct curving from foreground left toward distant hills */}
          <path
            d="M 260 395 L 1100 252 L 1100 282 L 260 442 Z"
            fill="url(#viaductStone)"
          />
          {/* Viaduct Arches */}
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
            const x = 310 + idx * 112;
            const topY = 425 - idx * 23;
            const archW = 76 - idx * 4;
            return (
              <path
                key={idx}
                d={`M ${x} 540 L ${x} ${topY + 34} Q ${x + archW / 2} ${topY - 6} ${x + archW} ${topY + 34} L ${x + archW} 540 L ${x + archW + 24} 540 L ${x + archW + 24} ${topY - 12} L ${x - 16} ${topY - 4} L ${x - 16} 540 Z`}
                fill="url(#viaductStone)"
                opacity={0.95 - idx * 0.04}
              />
            );
          })}

          {/* Vande Bharat Express Rake Gliding Across Viaduct */}
          <g transform="translate(360, 272) rotate(-9.2)">
            {/* Nose Cone */}
            <path
              d="M 28 72 C 42 36, 78 24, 125 24 L 220 24 L 220 76 L 34 76 C 27 76, 25 74, 28 72 Z"
              fill="url(#vbBody)"
              stroke={isDark ? '#64748B' : '#94A3B8'}
              strokeWidth="1.2"
            />
            {/* Nose Aerodynamic Band */}
            <path
              d="M 32 62 L 220 62 L 220 69 L 30 69 Z"
              fill="url(#vbStripe)"
            />
            {/* Windshield */}
            <path
              d="M 55 46 C 65 34, 82 31, 102 31 L 115 31 L 115 49 L 52 49 Z"
              fill="#0F172A"
            />
            {/* Headlamp Beam */}
            <ellipse
              cx="38"
              cy="66"
              rx="10"
              ry="4"
              fill={isDark ? '#FDE68A' : '#FEF3C7'}
              opacity="0.95"
            />
            <path
              d="M 32 65 L -70 90 L -50 112 L 34 70 Z"
              fill={isDark ? '#E8C166' : '#FEF08A'}
              opacity={isDark ? '0.24' : '0.22'}
            />

            {/* Lead Coach Windows */}
            {[128, 156, 184].map((wx) => (
              <rect
                key={wx}
                x={wx}
                y="34"
                width="22"
                height="16"
                rx="3"
                fill={isDark ? '#FBBF24' : '#1E3A5F'}
                opacity={isDark ? 0.88 : 0.85}
              />
            ))}

            {/* Trailing Coaches */}
            {[226, 392, 558, 724].map((cx, cIdx) => (
              <g key={cx} opacity={1 - cIdx * 0.08}>
                <rect
                  x={cx}
                  y="24"
                  width="158"
                  height="52"
                  rx="4"
                  fill="url(#vbBody)"
                  stroke={isDark ? '#64748B' : '#94A3B8'}
                  strokeWidth="1.1"
                />
                <rect x={cx} y="62" width="158" height="6" fill="url(#vbStripe)" />
                {[0, 1, 2, 3, 4].map((wIdx) => (
                  <rect
                    key={wIdx}
                    x={cx + 12 + wIdx * 28}
                    y="34"
                    width="20"
                    height="15"
                    rx="2.5"
                    fill={isDark ? '#FBBF24' : '#1E3A5F'}
                    opacity={isDark ? 0.85 : 0.82}
                  />
                ))}
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* Left-edge soft blend mask so left hero text always maintains high contrast */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-gradient-to-r from-[#0B1120] via-[#0B1120]/85 via-45% to-transparent'
            : 'bg-gradient-to-r from-[#FAF9F6] via-[#FAF9F6]/88 via-45% to-transparent'
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-28 ${
          isDark
            ? 'bg-gradient-to-t from-[#0B1120] to-transparent'
            : 'bg-gradient-to-t from-[#FAF9F6] to-transparent'
        }`}
      />
    </div>
  );
}
