export const CLAY = {
  // Signature four-colour palette
  blush: '#E8BCB9',
  apricot: '#F39F5A',
  berry: '#AE445A',
  plum: '#662549',

  // Page canvas & puffy 3D clay card surfaces
  bg: '#E8BCB9', // Blush canvas across every screen
  surface: '#FCF4F2', // Soft rose-cream clay cards (tinted from blush)
  surfacePressed: '#F5E1DE',

  // High-contrast plum ink
  text: '#662549',
  textMuted: '#683046', // Muted plum: >= 4.7:1 on blush, apricot and cream

  // Feature accents mapped onto the four-colour palette
  almond: '#F39F5A', // Apricot badge/chip/icon-tile fill (always pair with CLAY.text plum)
  almondDeep: '#CE8A90', // Soft berry-rose outline
  emerald: '#AE445A', // Active shield / accent fill (pair with white)
  emeraldLight: '#F39F5A', // Apricot highlight
  emeraldDark: '#662549', // Plum accent text on light surfaces
  coral: '#662549', // Strict lock / always-block plum (pair with white)
  indigo: '#AE445A', // Primary CTA / selected chip / active link berry (pair with white)

  // Warm rose clay shadows
  shadowDark: '#C98E95',
  shadowLight: '#FFFFFF',
} as const;
