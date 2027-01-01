export const CLAY = {
  // Muted sage / olive palette (low eye strain)
  blush: '#DEE8D8',
  apricot: '#A9BC96',
  berry: '#5F7A57',
  plum: '#2F4436',

  // Page canvas & puffy 3D clay card surfaces
  bg: '#DEE8D8', // Soft sage canvas across every screen
  surface: '#F4F7F1', // Pale green-cream clay cards
  surfacePressed: '#E8EFE2',

  // High-contrast deep-forest ink
  text: '#2F4436',
  textMuted: '#4A6151', // Muted forest: readable on sage, cream and olive

  // Feature accents mapped onto the sage/olive palette
  almond: '#A9BC96', // Olive leaf badge/chip/icon-tile fill (pair with CLAY.text)
  almondDeep: '#95A98A', // Soft olive outline
  emerald: '#5F7A57', // Active shield / accent fill (pair with white)
  emeraldLight: '#A9BC96', // Olive highlight
  emeraldDark: '#2F4436', // Deep forest accent text on light surfaces
  coral: '#2F4436', // Strict lock / always-block deep forest (pair with white)
  indigo: '#5F7A57', // Primary CTA / selected chip / active link moss (pair with white)

  // Soft sage clay shadows
  shadowDark: '#8FA08A',
  shadowLight: '#FFFFFF',
} as const;
