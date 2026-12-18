'use client';

import React from 'react';
import { BharatRailLogo, type BharatRailLogoVariant } from '@/components/BharatRailLogo';

export interface IrctcLogoProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  iconSize?: number | string;
  showText?: boolean;
  layout?: 'horizontal' | 'vertical' | 'icon';
  variant?: 'compact' | 'luxury';
}

/**
 * Backwards-compatible wrapper re-exporting the Bharat Rail brand logo
 * so existing imports of `IrctcLogo` continue to work seamlessly.
 */
export const IrctcLogo: React.FC<IrctcLogoProps> = ({
  iconSize = 38,
  showText = true,
  layout = 'horizontal',
  variant = 'compact',
  ...props
}) => {
  const numericHeight =
    typeof iconSize === 'number'
      ? iconSize
      : Number.parseInt(String(iconSize), 10) || 38;

  const resolvedVariant: BharatRailLogoVariant =
    !showText || layout === 'icon'
      ? 'icon'
      : variant === 'luxury'
        ? 'full'
        : 'compact';

  return <BharatRailLogo variant={resolvedVariant} height={numericHeight} {...props} />;
};

export { BharatRailLogo };
