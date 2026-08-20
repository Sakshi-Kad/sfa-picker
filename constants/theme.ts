export const HemasTheme = {
  colors: {
    // Brand Palette matching Hemas Pick Reference
    primary: '#D97706',        // Action Orange (#D97706)
    primaryButton: '#D97706',  // Primary action button
    primaryDeep: '#B45309',    // Deep Amber / Warm Brown
    primaryDark: '#78350F',    // Dark Amber for gradient
    primaryLight: '#FEF3C7',   // Light Amber Tint
    primaryUltraLight: '#FFFBEB',
    
    // Backgrounds
    bgLight: '#FAF8F5',        // Reference Warm Off-White / Cream background
    cardBg: '#FFFFFF',
    darkCardBg: '#0F172A',     // Scan camera background
    
    // Typography
    navyText: '#0F172A',       // Primary Dark Navy Text
    textPrimary: '#0F172A',
    textSecondary: '#64748B',   // Muted Blue-Gray
    textMuted: '#94A3B8',
    textWhite: '#FFFFFF',
    
    // Inputs & Borders
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    borderFocused: '#D97706',
    inputBg: '#FFFFFF',
    
    // Status Badges & Accents
    priorityBg: '#FFE4E6',
    priorityText: '#E11D48',
    
    fefoBg: '#DCFCE7',
    fefoText: '#16A34A',
    
    okBg: '#DCFCE7',
    okText: '#16A34A',
    
    lowBg: '#FEF3C7',
    lowText: '#D97706',
    
    outBg: '#FEE2E2',
    outText: '#DC2626',
    
    damagedBg: '#FEE2E2',
    damagedText: '#DC2626',
    
    nearExpiryBg: '#FEF3C7',
    nearExpiryText: '#B45309',
    
    // Status & Feedback
    error: '#DC2626',
    errorBg: '#FEE2E2',
    success: '#059669',
    successBg: '#E6F4EA',
    
    // Demo Banner
    demoBg: '#F1F5F9',
    demoBorder: '#CBD5E1',
  },
  shadows: {
    card: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    cardElevated: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    button: {
      shadowColor: '#D97706',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 3,
    },
    fab: {
      shadowColor: '#D97706',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
      elevation: 8,
    },
  },
};

export const Colors = {
  light: {
    text: HemasTheme.colors.textPrimary,
    background: HemasTheme.colors.bgLight,
    tint: HemasTheme.colors.primary,
    icon: HemasTheme.colors.textSecondary,
    tabIconDefault: '#94A3B8',
    tabIconSelected: HemasTheme.colors.primary,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: HemasTheme.colors.primary,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: HemasTheme.colors.primary,
  },
};
