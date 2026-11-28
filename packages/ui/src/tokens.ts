/**
 * Glowly design tokens.
 *
 * Tokens only — no components live here yet. Screens compose from these values
 * so the palette, radii and rhythm can change in one place.
 */

export const colors = {
  background: "#FBF6F3",
  surface: "#FFFFFF",
  ink: "#241F1C",
  muted: "#8A7C75",
  primary: "#E7B7BB",
  primaryPressed: "#D9A2A7",
  border: "#EDE3DF",
  success: "#3F7D5A",
  danger: "#B4483F",
} as const;

export const radii = {
  input: 14,
  card: 20,
  pill: 999,
} as const;

/** 4pt spacing scale. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
} as const;

/** Two families, two weights each — small APK, fast cold start. */
export const fonts = {
  display: "InstrumentSerif-Regular",
  displayMedium: "InstrumentSerif-Italic",
  body: "Geist-Regular",
  bodyMedium: "Geist-Medium",
} as const;

export const typography = {
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
} as const;

/** Motion constants — springs and press feedback used by every screen. */
export const motion = {
  spring: { damping: 22, stiffness: 190, mass: 0.9 },
  pressScale: 0.97,
  pressDurationMs: 120,
  navDurationMs: 200,
  staggerMs: 40,
  maxStaggerItems: 6,
} as const;
