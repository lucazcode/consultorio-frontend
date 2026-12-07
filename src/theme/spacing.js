import { COLORS } from './colors';

export const SPACING = {
  XXS: 4,
  XS: 8,
  SM: 12,
  MD: 16,
  LG: 20,
  XL: 24,
  XXL: 32,
};

export const BORDER_RADIUS = {
  SM: 8,
  MD: 12,
  LG: 16,
  PILL: 999,
};

export const SIZES = {
  MIN_TOUCH_SIZE: 44,
  INPUT_HEIGHT: 48,
  TEXTAREA_MIN_HEIGHT: 110,
  NOTES_INPUT_MIN_HEIGHT: 160,
  HEADER_HEIGHT: 56,
  AVATAR_SM: 42,
  AVATAR_MD: 52,
  AVATAR_LG: 68,
  ICON_SM: 18,
  ICON_MD: 22,
  ICON_LG: 28,
  ICON_XL: 48,
  BORDER_THIN: 1,
  BORDER_MEDIUM: 2,
  BORDER_ACCENT: 3,
  BREAKPOINT_TABLET: 768,
  FAB_BOTTOM_OFFSET: 24,
  LIST_BOTTOM_PADDING: 104,
};

export const SHADOWS = {
  CARD: {
    shadowColor: COLORS.TEXT_PRIMARY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  FLOATING: {
    shadowColor: COLORS.TEXT_PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 5,
  },
};
