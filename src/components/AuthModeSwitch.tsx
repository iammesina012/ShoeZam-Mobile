import { useEffect, useRef, useState } from "react";
import { createStyles } from "@/styles/auth.styles";
import { Pressable, Text, View } from "react-native";
import { useThemedStyles } from "@/context/ThemeContext";

type AuthModeSwitchProps = {
  mode: "login" | "register";
  onChange: (mode: "login" | "register") => void;
  compact?: boolean;
};

export default function AuthModeSwitch({
  mode,
  onChange,
  compact = false,
}: AuthModeSwitchProps) {
  const styles = useThemedStyles(createStyles);
  const [isSwitching, setIsSwitching] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  function changeMode(nextMode: "login" | "register") {
    if (isSwitching || mode === nextMode) return;

    // block repeat taps while navigating, but never stay blocked if it fails.
    setIsSwitching(true);
    resetTimer.current = setTimeout(() => setIsSwitching(false), 1000);
    onChange(nextMode);
  }

  return (
    <View
      style={[
        styles.modeSwitch,
        compact && styles.registerModeSwitch,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{
          selected: mode === "login",
          disabled: isSwitching || mode === "login",
        }}
        disabled={isSwitching || mode === "login"}
        onPress={() => changeMode("login")}
        style={[
          styles.modeOption,
          mode === "login" && styles.modeOptionActive,
        ]}
      >
        <Text
          style={[
            styles.modeOptionText,
            compact && styles.registerModeOptionText,
            mode === "login" && styles.modeOptionTextActive,
          ]}
        >
          Login
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{
          selected: mode === "register",
          disabled: isSwitching || mode === "register",
        }}
        disabled={isSwitching || mode === "register"}
        onPress={() => changeMode("register")}
        style={[
          styles.modeOption,
          mode === "register" && styles.modeOptionActive,
        ]}
      >
        <Text
          style={[
            styles.modeOptionText,
            compact && styles.registerModeOptionText,
            mode === "register" && styles.modeOptionTextActive,
          ]}
        >
          Register
        </Text>
      </Pressable>
    </View>
  );
}
