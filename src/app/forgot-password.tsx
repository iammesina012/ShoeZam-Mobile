import AuthField from "@/components/AuthField";
import { useAuth } from "@/context/AuthContext";
import { styles } from "@/styles/auth.styles";
import { EMAIL_PATTERN } from "@/utils/validation";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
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

export default function ForgotPassword() {
  const insets = useSafeAreaInsets();
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasEmailError =
    showValidationErrors && !EMAIL_PATTERN.test(email.trim());

  async function handleSendReset() {
    setShowValidationErrors(true);
    setAuthError(null);
    setSentNotice(null);

    if (!EMAIL_PATTERN.test(email.trim())) return;

    setIsSubmitting(true);

    try {
      await sendPasswordReset(email.trim());
      // Same message whether or not the email has an account, so the app
      // doesn't reveal which emails are registered.
      setSentNotice(
        "If an account exists for this email, we sent a link to reset your password. Open it on this device.",
      );
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : "Unable to send the reset email.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            // Equal space above and below, like the login screen.
            { paddingTop: insets.top, paddingBottom: insets.top },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.authContent}>
            <View style={styles.intro}>
              <Text style={styles.title}>Forgot password?</Text>
              <Text style={styles.subtitle}>
                Enter your email and we will send you a link to reset it.
              </Text>
            </View>

            <View style={styles.formSection}>
              <AuthField
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                error={hasEmailError ? "Enter a valid email address." : null}
                icon="mail-outline"
                keyboardType="email-address"
                label="Email Address"
                onChangeText={setEmail}
                placeholder="name@example.com"
                returnKeyType="done"
                value={email}
              />
            </View>

            {sentNotice ? (
              <Text accessibilityRole="alert" style={styles.submitNotice}>
                {sentNotice}
              </Text>
            ) : null}

            {authError ? (
              <Text accessibilityRole="alert" style={styles.errorNotice}>
                {authError}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isSubmitting }}
              disabled={isSubmitting}
              onPress={handleSendReset}
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Sending..." : "Send Reset Link"}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/login")}
            >
              <Text style={styles.subtitle}>Back to Sign In</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
