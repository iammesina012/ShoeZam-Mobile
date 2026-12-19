import AuthField from "@/components/AuthField";
import Header from "@/components/Header";
import { useAuth } from "@/context/AuthContext";
import { createStyles } from "@/styles/profile.styles";
import {
  getFriendlyAuthError,
  WRONG_CURRENT_PASSWORD_ERROR,
} from "@/utils/authErrors";
import { MIN_PASSWORD_LENGTH } from "@/utils/validation";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function ChangePassword() {
  const styles = useThemedStyles(createStyles);
  const { changePassword, hasPassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [currentPasswordError, setCurrentPasswordError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const hasCurrentPasswordError = showValidationErrors && currentPassword === "";
  const hasPasswordError =
    showValidationErrors && password.length < MIN_PASSWORD_LENGTH;
  const isSamePassword = password !== "" && password === currentPassword;
  const hasConfirmPasswordError =
    showValidationErrors && password !== confirmPassword;

  async function handleChangePassword() {
    setShowValidationErrors(true);
    setAuthError(null);
    setCurrentPasswordError(null);

    if (
      currentPassword === "" ||
      password.length < MIN_PASSWORD_LENGTH ||
      password === currentPassword ||
      password !== confirmPassword
    ) {
      return;
    }

    setIsSubmitting(true);

    try {
      await changePassword(currentPassword, password);
      // Shown on the screen itself, because Alert.alert doesn't show on the web.
      setCurrentPassword("");
      setPassword("");
      setConfirmPassword("");
      setShowValidationErrors(false);
      setIsDone(true);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === WRONG_CURRENT_PASSWORD_ERROR
      ) {
        setCurrentPasswordError(getFriendlyAuthError(error, ""));
        return;
      }

      setAuthError(
        getFriendlyAuthError(
          error,
          "We couldn't change your password. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // someone who signs in only with Google has no password to change.
  if (!hasPassword) return <Redirect href="/tabs/account" />;

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <Header title="Change Password" centerTitle showBack />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formSection}>
            <AuthField
              autoCapitalize="none"
              autoComplete="current-password"
              autoCorrect={false}
              error={
                hasCurrentPasswordError
                  ? "Enter your current password."
                  : currentPasswordError
              }
              icon="lock-closed-outline"
              isPassword
              label="Current Password"
              onChangeText={(text) => {
                setCurrentPassword(text);
                setCurrentPasswordError(null);
                setIsDone(false);
              }}
              placeholder="Enter your current password"
              returnKeyType="next"
              value={currentPassword}
            />

            <AuthField
              autoCapitalize="none"
              autoComplete="new-password"
              autoCorrect={false}
              error={
                hasPasswordError
                  ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
                  : showValidationErrors && isSamePassword
                    ? "Your new password must be different from your current one."
                    : null
              }
              icon="lock-closed-outline"
              isPassword
              label="New Password"
              onChangeText={(text) => {
                setPassword(text);
                setIsDone(false);
              }}
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              returnKeyType="next"
              value={password}
            />

            <AuthField
              autoCapitalize="none"
              autoComplete="new-password"
              autoCorrect={false}
              error={hasConfirmPasswordError ? "Passwords do not match." : null}
              icon="lock-closed-outline"
              isPassword
              label="Confirm New Password"
              onChangeText={(text) => {
                setConfirmPassword(text);
                setIsDone(false);
              }}
              placeholder="Re-enter your new password"
              returnKeyType="done"
              value={confirmPassword}
            />

            {isDone ? (
              <Text accessibilityRole="alert" style={styles.successNotice}>
                Your password has been changed.
              </Text>
            ) : null}

            {authError ? (
              <Text accessibilityRole="alert" style={styles.fieldError}>
                {authError}
              </Text>
            ) : null}
          </View>
        </ScrollView>

        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ disabled: isSubmitting }}
            disabled={isSubmitting}
            onPress={isDone ? () => router.back() : handleChangePassword}
            style={[styles.saveButton, isSubmitting && styles.saveButtonDisabled]}
          >
            <Text style={styles.saveButtonText}>
              {isSubmitting
                ? "Updating..."
                : isDone
                  ? "Done"
                  : "Update Password"}
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
