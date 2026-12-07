import { COLORS } from './colors';

export const FONT_SIZES = {
  XS: 12,
  SM: 14,
  MD: 16,
  LG: 18,
  XL: 22,
  XXL: 28,
};

export const FONT_WEIGHTS = {
  REGULAR: '400',
  MEDIUM: '500',
  SEMIBOLD: '600',
  BOLD: '700',
};

export const LINE_HEIGHTS = {
  XS: 16,
  SM: 20,
  MD: 24,
  LG: 26,
  XL: 30,
  XXL: 36,
};

export const TYPOGRAPHY = {
  TITLE_LG: {
    fontSize: FONT_SIZES.XXL,
    fontWeight: FONT_WEIGHTS.BOLD,
    lineHeight: LINE_HEIGHTS.XXL,
    color: COLORS.TEXT_PRIMARY,
  },
  TITLE_MD: {
    fontSize: FONT_SIZES.XL,
    fontWeight: FONT_WEIGHTS.BOLD,
    lineHeight: LINE_HEIGHTS.XL,
    color: COLORS.TEXT_PRIMARY,
  },
  TITLE_SM: {
    fontSize: FONT_SIZES.LG,
    fontWeight: FONT_WEIGHTS.SEMIBOLD,
    lineHeight: LINE_HEIGHTS.LG,
    color: COLORS.TEXT_PRIMARY,
  },
  SUBTITLE: {
    fontSize: FONT_SIZES.MD,
    fontWeight: FONT_WEIGHTS.SEMIBOLD,
    lineHeight: LINE_HEIGHTS.MD,
    color: COLORS.TEXT_PRIMARY,
  },
  BODY: {
    fontSize: FONT_SIZES.MD,
    fontWeight: FONT_WEIGHTS.REGULAR,
    lineHeight: LINE_HEIGHTS.MD,
    color: COLORS.TEXT_PRIMARY,
  },
  BODY_SM: {
    fontSize: FONT_SIZES.SM,
    fontWeight: FONT_WEIGHTS.REGULAR,
    lineHeight: LINE_HEIGHTS.SM,
    color: COLORS.TEXT_PRIMARY,
  },
  LABEL: {
    fontSize: FONT_SIZES.SM,
    fontWeight: FONT_WEIGHTS.SEMIBOLD,
    lineHeight: LINE_HEIGHTS.SM,
    color: COLORS.TEXT_PRIMARY,
  },
  CAPTION: {
    fontSize: FONT_SIZES.XS,
    fontWeight: FONT_WEIGHTS.MEDIUM,
    lineHeight: LINE_HEIGHTS.XS,
    color: COLORS.TEXT_SECONDARY,
  },
};
