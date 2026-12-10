// Aurora Glass theme
// Rule: the glow colours are kept LOW in brightness so the app is comfortable
// to look at for a long time. Buttons use solid, high-contrast gradients.

export const COLORS = {
  background: '#070514',
  backgroundSecondary: '#0E0B2A',

  // Glass surfaces (white wash over the aurora background)
  surface: 'rgba(255, 255, 255, 0.07)',
  surfaceStrong: 'rgba(255, 255, 255, 0.12)',
  surfaceBorder: 'rgba(255, 255, 255, 0.16)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.28)',

  // Brand
  violet: '#8B6BFF',
  violetLight: '#B9A8FF',
  magenta: '#E64FD0',
  cyan: '#4FD8F0',

  // Reserved ONLY for the "Ready to open" state
  ready: '#FFC857',

  white: '#FFFFFF',
  text: '#F5F3FF',
  textSecondary: '#C4C0E0',
  muted: '#9A97B8',

  success: '#5FD9A8',
  danger: '#FF7A90',
};

export const GRADIENTS = {
  background: ['#070514', '#0C0A24', '#0F0B2B'],
  // Main action colour: violet -> magenta (solid and clearly visible)
  action: ['#7C5CFF', '#C24BE0', '#E64FD0'],
  actionSoft: ['rgba(124,92,255,0.35)', 'rgba(230,79,208,0.25)'],
  ready: ['#FFD97A', '#FFB93B'],
  glass: ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.04)'],
};

// Dimmed aurora lights. Peak opacity per blob (0..1). Keep these low.
export const AURORA = [
  {
    color: '#7C5CFF',
    size: 620,
    top: -100,
    left: 30,
    opacity: 0.30,
    speed: 0.12,
  },
  {
    color: '#E64FD0',
    size: 680,
    top: 280,
    left: -260,
    opacity: 0.24,
    speed: 0.28,
  },
  {
    color: '#22C7E8',
    size: 620,
    top: 650,
    left: 80,
    opacity: 0.19,
    speed: 0.46,
  },
];


export const RADII = {
  small: 12,
  medium: 18,
  large: 24,
  extraLarge: 30,
  pill: 100,
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  xxl: 40,
};

// Minimum readable sizes (nothing below 12)
export const FONTS = {
  caption: 12,
  small: 13,
  body: 15,
  title: 18,
  heading: 26,
  display: 32,
};

export const SHADOWS = {
  action: {
    shadowColor: '#8B6BFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 0,
    boxShadow: "6px 5px 15px rgba(0, 0, 0, 0.55)",
  },
};

// Bottom space so content is never hidden behind the floating tab bar
export const TAB_BAR_SPACE = 120;
