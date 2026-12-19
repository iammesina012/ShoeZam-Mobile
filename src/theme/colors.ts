export const COLORS = {
  primary: "#000000",
  secondary: "#9E9E9E",
  fieldValue: "#4A4A4A",
  background: "#FFFFFF",
  surface: "#F2F2F2",
  // lines and borders, from light to strong.
  divider: "#F0F0F0",
  border: "#E5E5EA",
  borderStrong: "#D6D6D6",
  accent: "#9C2327",
  overlay: "rgba(0, 0, 0, 0.5)",
  // the same in both themes: text on a red or black area, and the black button on it.
  white: "#FFFFFF",
  black: "#000000",
  // behind shoe pictures and brand logos.
  imageSurface: "#F2F2F2",
  // small grey text, such as the rest of an address.
  detail: "#666666",
  // popups and bottom sheets, and the grey button inside them.
  popup: "#FFFFFF",
  popupButton: "#F2F2F2",
};

export type Colors = typeof COLORS;

// The same names as COLORS, for Dark Mode. Screens that still import COLORS directly
// stay light until they are converted.
export const DARK_COLORS: Colors = {
  primary: "#F5F5F5",
  secondary: "#9E9E9E",
  fieldValue: "#C7C7CC",
  background: "#121212",
  surface: "#1F1F1F",
  divider: "#262626",
  border: "#2E2E2E",
  borderStrong: "#48484A",
  // lighter than in light mode, so red text stays readable on black.
  accent: "#E0525A",
  overlay: "rgba(0, 0, 0, 0.7)",
  white: "#FFFFFF",
  black: "#000000",
  imageSurface: "#262626",
  detail: "#B0B0B5",
  popup: "#1C1C1E",
  popupButton: "#2C2C2E",
};
