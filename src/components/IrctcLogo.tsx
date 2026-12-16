import React from 'react';

export interface IrctcLogoProps extends React.ComponentPropsWithoutRef<'div'> {
  iconSize?: number | string;
  showText?: boolean;
  layout?: 'horizontal' | 'vertical' | 'icon';
  variant?: 'compact' | 'luxury';
}

/**
 * Scalable inline IRCTC emblem preserving the classic circular ribbon
 * and interlocking "IR" railway-track geometry.
 * Light Mode: Navy (#0F1E3D) + Amber (#D97706)
 * Dark Mode: Brushed Gold (#E8C166)
 */
export const IrctcLogo: React.FC<IrctcLogoProps> = ({
  iconSize = 40,
  showText = true,
  layout = 'horizontal',
  variant = 'compact',
  className = '',
  ...props
}) => {
  const isHorizontal = layout === 'horizontal' && showText;
  const isVertical = layout === 'vertical' && showText;

  return (
    <div
      className={`irctc-logo-root inline-flex items-center select-none ${
        isHorizontal ? 'flex-row gap-3' : ''
      } ${isVertical ? 'flex-col gap-2 text-center' : ''} ${className}`}
      {...props}
    >
      <style>{`
        .irctc-logo-root {
          --irctc-primary: #0F1E3D;
          --irctc-accent: #D97706;
          --irctc-text-primary: #0F1E3D;
          --irctc-text-secondary: #4B5563;
        }
        [data-theme="dark"] .irctc-logo-root,
        .dark .irctc-logo-root {
          --irctc-primary: #E8C166;
          --irctc-accent: #F3D58D;
          --irctc-text-primary: #F8FAFC;
          --irctc-text-secondary: #E8C166;
        }
      `}</style>

      <svg
        viewBox="0 0 40 40"
        width={iconSize}
        height={iconSize}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="20"
          cy="20"
          r="18.2"
          stroke="var(--irctc-primary)"
          strokeWidth="0.9"
          strokeDasharray="1.4 2.2"
          opacity="0.35"
        />
        <path
          d="M 12.0 5.2 C 18.5 2.2, 26.5 2.2, 32.2 6.2 C 36.5 9.2, 38.2 14.5, 38.2 19.5 C 38.2 23.5, 36.5 27.2, 33.2 29.2 C 31.2 30.5, 28.8 29.8, 27.2 28.2 C 25.8 26.8, 26.2 24.8, 28.2 23.8 C 31.8 22.0, 33.2 18.2, 33.2 14.2 C 33.2 10.8, 30.2 7.2, 26.2 6.0 C 21.2 4.2, 15.2 5.0, 11.2 8.0 C 9.2 9.5, 8.2 6.8, 12.0 5.2 Z"
          fill="var(--irctc-primary)"
        />
        <path
          d="M 34.2 22.2 C 32.8 28.8, 26.8 34.2, 19.8 36.8 C 13.8 38.8, 7.2 36.2, 3.8 30.8 C 1.2 26.8, 1.0 21.2, 3.5 16.2 C 5.2 12.8, 8.2 11.2, 10.2 13.2 C 12.2 15.2, 11.2 18.2, 9.2 20.2 C 6.2 23.2, 6.0 28.2, 9.0 31.8 C 12.0 34.8, 17.2 36.0, 21.2 34.2 C 25.2 32.5, 28.2 28.8, 29.2 24.2 C 30.0 21.2, 32.8 19.8, 34.2 22.2 Z"
          fill="var(--irctc-primary)"
        />
        <path
          d="M 6.2 15.8 C 9.8 9.8, 16.2 5.2, 23.2 4.2 C 30.2 3.2, 36.2 7.2, 37.8 13.8 C 39.2 19.8, 36.8 26.2, 31.8 30.8 C 27.8 34.2, 24.2 33.2, 24.2 30.8 C 24.2 28.2, 26.8 27.2, 29.2 25.2 C 32.2 22.8, 33.5 18.2, 32.5 13.8 C 31.5 9.8, 28.0 7.0, 23.5 7.0 C 19.0 7.0, 14.0 9.2, 11.0 13.2 C 9.0 15.8, 7.2 14.2, 6.2 15.8 Z"
          fill="var(--irctc-primary)"
        />
        {/* Interlocking IR railway-track emblem */}
        <path
          d="M 13.0 13.0 H 27.0 C 28.6 13.0, 29.5 14.4, 29.5 16.0 V 24.0 C 29.5 25.6, 28.6 27.0, 27.0 27.0 H 13.0 C 11.4 27.0, 10.5 25.6, 10.5 24.0 V 16.0 C 10.5 14.4, 11.4 13.0, 13.0 13.0 Z M 16.0 16.0 H 21.5 C 23.2 16.0, 24.5 17.0, 24.5 18.8 C 24.5 20.5, 23.2 21.5, 21.5 21.5 H 16.0 V 20.0 H 21.0 C 21.8 20.0, 22.5 19.5, 22.5 18.8 C 22.5 18.0, 21.8 17.5, 21.0 17.5 H 16.0 Z M 19.8 21.5 L 23.8 24.5 L 24.8 23.5 L 20.8 20.5 Z"
          fill="var(--irctc-primary)"
          fillRule="evenodd"
        />
        <circle cx="21.6" cy="18.8" r="1.25" fill="var(--irctc-accent)" />
        <circle cx="12.0" cy="5.2" r="1.4" fill="var(--irctc-accent)" />
      </svg>

      {showText && variant === 'luxury' ? (
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-bold tracking-[0.06em] text-[var(--irctc-text-primary)]">
            IRCTC
          </span>
          <span className="hidden sm:inline-block h-4 w-px bg-[var(--irctc-primary)] opacity-35" />
          <span className="hidden sm:inline-block text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--irctc-text-secondary)]">
            Indian Railways · National Luxury Transit
          </span>
        </div>
      ) : null}

      {showText && variant === 'compact' ? (
        <div className={`flex flex-col ${isVertical ? 'items-center' : 'items-start'}`}>
          <div className="flex items-center gap-1.5">
            <span className="font-sans font-extrabold tracking-[0.04em] leading-none text-[var(--irctc-text-primary)] text-[17px]">
              INDIAN
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--irctc-accent)]" />
            <span className="font-sans font-extrabold tracking-[0.04em] leading-none text-[var(--irctc-text-primary)] text-[17px]">
              IRCTC
            </span>
          </div>
          <span className="font-sans font-semibold tracking-[0.18em] leading-none text-[var(--irctc-text-secondary)] mt-1 text-[8px]">
            NEXTGEN RAILWAYS
          </span>
        </div>
      ) : null}
    </div>
  );
};
