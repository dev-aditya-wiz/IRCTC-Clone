'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type BharatRailLogoVariant = 'full' | 'compact' | 'icon';

export interface BharatRailLogoProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  variant?: BharatRailLogoVariant;
  height?: number;
}

/**
 * Bharat Rail brand logo with strict Light/Dark color-only parity.
 * Renders both horizontal variants with CSS dark-variant toggling and an
 * identical aspect ratio so SSR, initial hydration, and theme switching
 * produce zero flash, zero layout shift, and zero background box.
 */
export const BharatRailLogo: React.FC<BharatRailLogoProps> = ({
  variant = 'full',
  height,
  className = '',
  style,
  ...props
}) => {
  const hasHeightClass = /\bh-\S+/.test(className);
  const resolvedStyle =
    height !== undefined
      ? variant === 'icon'
        ? { height: `${height}px`, width: `${height}px`, ...style }
        : { height: `${height}px`, ...style }
      : style;

  if (variant === 'icon') {
    return (
      <span
        className={cn(
          'relative inline-flex items-center justify-center shrink-0 select-none aspect-square',
          height === undefined && !hasHeightClass && 'h-[38px] w-[38px]',
          className
        )}
        style={resolvedStyle}
        {...props}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/bharat-rail-icon.png"
          alt="Bharat Rail"
          width={512}
          height={512}
          loading="eager"
          decoding="sync"
          draggable={false}
          className="h-full w-full object-contain select-none"
        />
      </span>
    );
  }

  return (
    <span
      data-variant={variant}
      className={cn(
        'relative inline-flex items-center shrink-0 select-none',
        height === undefined && !hasHeightClass && 'h-[38px] w-auto',
        className
      )}
      style={resolvedStyle}
      {...props}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/bharat-rail-logo-light.png"
        alt="Bharat Rail"
        width={1114}
        height={351}
        loading="eager"
        decoding="sync"
        draggable={false}
        className="block dark:hidden h-full w-auto aspect-[1114/351] object-contain select-none"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/bharat-rail-logo-dark.png"
        alt="Bharat Rail"
        width={1114}
        height={351}
        loading="eager"
        decoding="sync"
        draggable={false}
        className="hidden dark:block h-full w-auto aspect-[1114/351] object-contain select-none"
      />
    </span>
  );
};

export default BharatRailLogo;
