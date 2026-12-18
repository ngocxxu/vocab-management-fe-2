'use client';

import { createContext, use } from 'react';

/**
 * True inside a phone layer: a mobileSheet or mobileFullScreen dialog.
 * Controls (for example ResponsiveSelect) use it to render inline in the same
 * layer instead of stacking a second sheet on top. Default false.
 */
export const PhoneLayerContext = createContext(false);

export function usePhoneLayer(): boolean {
  return use(PhoneLayerContext);
}
