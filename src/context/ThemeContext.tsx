import { usePersistentState } from "@/hooks/usePersistentState";
import { COLORS, DARK_COLORS, type Colors } from "@/theme/colors";
import { createContext, useContext, useMemo, type ReactNode } from "react";

type ThemeContextType = {
  isDark: boolean;
  colors: Colors;
  setDarkMode: (isDark: boolean) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Light or dark. The choice is saved on this device, not in the account.
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { value, setValue } = usePersistentState("shoezam:dark-mode", false);
  const isDark = value === true;

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        colors: isDark ? DARK_COLORS : COLORS,
        setDarkMode: setValue,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return context;
}

// Builds a screen's styles again when the theme changes. `createStyles` must be
// defined outside the component.
export function useThemedStyles<T>(createStyles: (colors: Colors) => T) {
  const { colors } = useTheme();

  return useMemo(() => createStyles(colors), [createStyles, colors]);
}
