import AuthField from "@/components/AuthField";
import Header from "@/components/Header";
import { useAuth } from "@/context/AuthContext";
import { styles } from "@/styles/profile.styles";
import { getFriendlyAuthError } from "@/utils/authErrors";
import { MIN_PASSWORD_LENGTH } from "@/utils/validation";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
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

export default function ChangePassword() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const hasPasswordError =
    showValidationErrors && password.length < MIN_PASSWORD_LENGTH;
  const hasConfirmPasswordError =
    showValidationErrors && password !== confirmPassword;

  async function handleChangePassword() {
    setShowValidationErrors(true);
    setAuthError(null);

    if (password.length < MIN_PASSWORD_LENGTH || password !== confirmPassword) {
      return;
    }

    setIsSubmitting(true);

    try {
      await updatePassword(password);
      // Shown on the screen itself, because Alert.alert doesn't show on the web.
      setPassword("");
      setConfirmPassword("");
      setShowValidationErrors(false);
      setIsDone(true);
    } catch (error) {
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

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <StatusBar style="dark" />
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
