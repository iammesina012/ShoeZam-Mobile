import AuthField from "@/components/AuthField";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { createStyles } from "@/styles/auth.styles";
import { getFriendlyAuthError } from "@/utils/authErrors";
import { MIN_PASSWORD_LENGTH } from "@/utils/validation";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

// Shown after the user enters the code from the password reset email.
export default function ResetPassword() {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { updatePassword, signOut } = useAuth();
  // the bottom message is shared by the whole app (it lives in the root layout).
  const { showWishlistToast } = useWishlist();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasPasswordError =
    showValidationErrors && password.length < MIN_PASSWORD_LENGTH;
  const hasConfirmPasswordError =
    showValidationErrors && password !== confirmPassword;

  async function handleUpdatePassword() {
    setShowValidationErrors(true);
    setAuthError(null);

    if (password.length < MIN_PASSWORD_LENGTH || password !== confirmPassword) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Once the password is saved, the app moves on to the home screen.
      await updatePassword(password);
      showWishlistToast("Password updated. You can now use your new password.");
    } catch (error) {
      setAuthError(
        getFriendlyAuthError(
          error,
          "We couldn't update your password. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top, paddingBottom: insets.top },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.authContent}>
            <View style={styles.intro}>
              <Text style={styles.title}>Choose a new password</Text>
              <Text style={styles.subtitle}>
                Use at least {MIN_PASSWORD_LENGTH} characters.
              </Text>
            </View>

            <View style={styles.formSection}>
              <AuthField
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                error={
                  hasPasswordError
                    ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
                    : null
                }
                icon="lock-closed-outline"
                isPassword
                label="New Password"
                onChangeText={setPassword}
                placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                returnKeyType="next"
                value={password}
              />

              <AuthField
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                error={
                  hasConfirmPasswordError ? "Passwords do not match." : null
                }
                icon="lock-closed-outline"
                isPassword
                label="Confirm New Password"
                onChangeText={setConfirmPassword}
                placeholder="Re-enter your new password"
                returnKeyType="done"
                value={confirmPassword}
              />
            </View>

            {authError ? (
              <Text accessibilityRole="alert" style={styles.errorNotice}>
                {authError}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isSubmitting }}
              disabled={isSubmitting}
              onPress={handleUpdatePassword}
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Updating..." : "Update Password"}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={() => void signOut()}
            >
              <Text style={styles.subtitle}>Cancel</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
