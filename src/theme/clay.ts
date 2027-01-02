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
  textMuted: '#434840', // On-surface-variant: readable on stone-ivory surfaces

  // Feature accents mapped onto the Olive & Sage palette
  almond: '#CAECBC', // Primary-soft sage fill (pair with CLAY.text)
  almondDeep: '#A8B89E', // Soft sage outline
  emerald: '#334F2B', // Active focus / primary fill (pair with white)
  emeraldLight: '#CAECBC', // Soft sage highlight
  emeraldDark: '#1C3716', // Deep olive text on light surfaces
  coral: '#6B5C42', // Warm stone shield/strict accent (pair with white)
  indigo: '#334F2B', // Primary CTA / selected chip / active link olive (pair with white)

  // Soft stone clay shadows
  shadowDark: '#A8AEA2',
  shadowLight: '#FFFFFF',

  // Semantic borders / on-color text
  border: '#C3C8BD',
  borderSoft: '#CFDCC5',
  onPrimary: '#FFFFFF',
} as const;
