import type { ReactNode } from 'react';

import { KitProvider } from '@/lib/kit';

/**
 * FocusShield ExpoKit theme bridge.
 * Maps the Olive & Sage design system colors into ExpoKit tokens so the
 * whole app keeps the same color theme while using ExpoKit's structure.
 */
export function AppTheme({ children }: { children: ReactNode }) {
  return (
    <KitProvider
      scheme="light"
      accent="#334F2B"
      radius={16}
      colors={{
        light: {
          background: '#FAFAF4',
          foreground: '#1A1C19',
          card: '#FFFFFF',
          cardForeground: '#1A1C19',
          popover: '#FFFFFF',
          muted: '#F4F4EE',
          mutedForeground: '#434840',
          border: '#C3C8BD',
          input: '#C3C8BD',
          primary: '#334F2B',
          primaryForeground: '#FFFFFF',
          secondary: '#EEEEE8',
          secondaryForeground: '#1A1C19',
          accent: '#334F2B',
          accentForeground: '#FFFFFF',
          success: '#4A6741',
          warning: '#6B5C42',
          danger: '#BA1A1A',
          dangerForeground: '#FFFFFF',
          ring: '#334F2B',
          overlay: 'rgba(26, 28, 25, 0.40)',
        },
        dark: {},
      }}
    >
      {children}
    </KitProvider>
  );
}
