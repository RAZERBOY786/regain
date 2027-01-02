export const CLAY = {
  // FocusShield "Olive & Sage" design system (low eye strain)
  blush: '#FAFAF4',
  apricot: '#CAECBC',
  berry: '#334F2B',
  plum: '#1A1C19',

  // Page canvas & card surfaces
  bg: '#FAFAF4', // Warm stone-ivory canvas across every screen
  surface: '#FFFFFF', // Elevated white clay cards
  surfacePressed: '#F4F4EE',

  // High-contrast charcoal-moss ink
  text: '#1A1C19',
  textMuted: '#434840', // Readable secondary ink on stone-ivory surfaces

  // Feature accents mapped onto the Olive & Sage palette
  almond: '#CAECBC', // Primary-soft sage fill (pair with CLAY.text)
  almondDeep: 'rgba(51, 79, 43, 0.20)', // Soft sage outline
  emerald: '#334F2B', // Active focus / primary fill (pair with white)
  emeraldLight: '#CAECBC', // Soft sage highlight
  emeraldDark: '#1C3716', // Deep olive text on light surfaces
  coral: '#6B5C42', // Warm stone - earned time and streaks (pair with white)
  indigo: '#334F2B', // Primary CTA / selected chip / active link olive

  // Soft stone clay shadows
  shadowDark: '#A8AEA2',
  shadowLight: '#FFFFFF',

  // Semantic borders / on-color text
  border: 'rgba(26, 28, 25, 0.10)',
  borderSoft: 'rgba(26, 28, 25, 0.06)',
  onPrimary: '#FFFFFF',
} as const;
