import { useTheme } from "@/context/ThemeContext";
import { StatusBar } from "expo-status-bar";

// The phone's clock and battery icons: dark on light screens, light on dark ones.
export default function ThemedStatusBar() {
  const { isDark } = useTheme();

  return <StatusBar style={isDark ? "light" : "dark"} />;
}
