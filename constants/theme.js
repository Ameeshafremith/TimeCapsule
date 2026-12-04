
export const COLORS = {
  background: '#080D1B',
  backgroundSecondary: '#101A30',

  surface: 'rgba(28, 42, 67, 0.68)',
  surfaceLight: 'rgba(49, 65, 96, 0.48)',
  surfaceBorder: 'rgba(186, 202, 235, 0.16)',

  gold: '#E7C477',
  goldLight: '#FFE5A3',
  goldDark: '#B88C43',

  violet: '#9275FF',
  violetLight: '#B7A5FF',

  blue: '#55B9FF',
  cyan: '#65E3E5',

  white: '#FFFFFF',
  text: '#F4F5FA',
  textSecondary: '#AAB6CB',
  muted: '#74839D',

  success: '#62D6A5',
  danger: '#FF777F',
};

export const GRADIENTS = {
  background: ['#080D1B', '#111C35', '#17152E'],
  gold: ['#FFE5A3', '#E7C477', '#B88C43'],
  primary: ['#9275FF', '#596DFF', '#42B9E8'],
  glass: [
    'rgba(93, 115, 158, 0.28)',
    'rgba(34, 49, 77, 0.42)',
  ],
  card: ['#1B2943', '#111D34'],
};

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

export const SHADOWS = {
  gold: {
    shadowColor: '#E7C477',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 16,
    elevation: 8,
  },

  violet: {
    shadowColor: '#9275FF',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 7,
  },

  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 5,
  },
};
