import { useAuth } from "@/context/AuthContext";
import { COLORS } from "@/theme/colors";
import { getFriendlyAuthError } from "@/utils/authErrors";
import type { GoogleMode } from "@/utils/googleIntent";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type GoogleSignInButtonProps = {
  // Login only lets registered people in; Register is the one that creates accounts.
  mode: GoogleMode;
  // called with a message when sign-in fails, or null when a new attempt starts.
  onError: (message: string | null) => void;
  // the "or" line above the button. Off where the button stands alone.
  showDivider?: boolean;
};

// An "or" divider and a "Continue with Google" button, shared by Login and Register.
export default function GoogleSignInButton({
  mode,
  onError,
  showDivider = true,
}: GoogleSignInButtonProps) {
  const { signInWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  async function handlePress() {
    onError(null);
    setIsLoading(true);

    try {
      // on success the root layout moves the user to the home screen by itself.
      await signInWithGoogle(mode);
    } catch (error) {
      onError(
        getFriendlyAuthError(
          error,
          "We couldn't sign you in with Google. Please try again.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {showDivider ? (
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isLoading }}
        disabled={isLoading}
        onPress={handlePress}
        style={[styles.button, isLoading && styles.buttonDisabled]}
      >
        <Ionicons name="logo-google" size={20} color={COLORS.primary} />
        <Text style={styles.buttonText}>
          {isLoading ? "Opening Google..." : "Continue with Google"}
        </Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    color: COLORS.secondary,
    fontSize: 13,
  },
  button: {
    minHeight: 50,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.background,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "600",
  },
});
