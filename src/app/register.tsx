import AuthField from "@/components/AuthField";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import AuthModeSwitch from "@/components/AuthModeSwitch";
import { getFriendlyAuthError } from "@/utils/authErrors";
import { EMAIL_PATTERN, MIN_PASSWORD_LENGTH } from "@/utils/validation";
import { useAuth } from "@/context/AuthContext";
import { useCooldown } from "@/hooks/useCooldown";
import { createStyles } from "@/styles/auth.styles";
import { router } from "expo-router";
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

// Supabase only allows one email per address about every minute.
const RESEND_SECONDS = 60;

export default function Register() {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { signUp, resendConfirmation } = useAuth();
  const { secondsLeft, start: startCooldown } = useCooldown();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [confirmationNotice, setConfirmationNotice] = useState<string | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  // The address the confirmation email went to, even if the field is edited later.
  const [signedUpEmail, setSignedUpEmail] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  const hasFullNameError = showValidationErrors && !fullName.trim();
  const hasEmailError =
    showValidationErrors && !EMAIL_PATTERN.test(email.trim());
  const hasPasswordError =
    showValidationErrors &&
    (password.trim().length === 0 || password.length < MIN_PASSWORD_LENGTH);
  const hasConfirmPasswordError =
    showValidationErrors && password !== confirmPassword;

  async function createAccount() {
    setShowValidationErrors(true);
    setAuthError(null);
    setConfirmationNotice(null);

    if (
      !fullName.trim() ||
      !EMAIL_PATTERN.test(email.trim()) ||
      !password.trim() ||
      password.length < MIN_PASSWORD_LENGTH ||
      password !== confirmPassword
    ) {
      return;
    }

    setIsSubmitting(true);

    try {
      const sessionCreated = await signUp(
        fullName.trim(),
        email.trim(),
        password,
      );

      if (sessionCreated) {
        router.replace("/tabs");
      } else {
        setSignedUpEmail(email.trim());
        startCooldown(RESEND_SECONDS);
        setConfirmationNotice(
          "Check your email for a confirmation link, then open it to finish creating your account.",
        );
      }
    } catch (error) {
      setAuthError(
        getFriendlyAuthError(
          error,
          "We couldn't create your account. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendEmail() {
    if (!signedUpEmail) return;

    setAuthError(null);
    setIsResending(true);

    try {
      await resendConfirmation(signedUpEmail);
      startCooldown(RESEND_SECONDS);
      setConfirmationNotice(
        "We sent the email again. Check your inbox and your spam folder.",
      );
    } catch (error) {
      // Supabase says "...only request this after 42 seconds": wait out that time.
      const rawMessage = error instanceof Error ? error.message : "";
      const waitSeconds = Number(/after (\d+) seconds/.exec(rawMessage)?.[1]);

      if (waitSeconds > 0) startCooldown(waitSeconds);
      setAuthError(
        getFriendlyAuthError(error, "We couldn't send the email. Please try again."),
      );
    } finally {
      setIsResending(false);
    }
  }

  const isResendDisabled = isResending || secondsLeft > 0;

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
            styles.registerContent,
            // Equal space above and below, so content is centered on the full screen.
            { paddingTop: insets.top, paddingBottom: insets.top },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.authContent, styles.registerAuthContent]}>
            <View style={[styles.intro, styles.registerIntro]}>
              <Text style={[styles.title, styles.registerTitle]}>
                Join ShoeZam
              </Text>
              <Text style={[styles.subtitle, styles.registerSubtitle]}>
                Already have an account? Log in
              </Text>
            </View>

            <AuthModeSwitch
              compact
              mode="register"
              onChange={(mode) =>
                router.replace(mode === "login" ? "/login" : "/register")
              }
            />

            <View style={[styles.formSection, styles.registerFormSection]}>
              <AuthField
                autoCapitalize="words"
                autoComplete="name"
                compact
                error={hasFullNameError ? "Enter your full name." : null}
                icon="person-outline"
                label="Full Name"
                onChangeText={setFullName}
                placeholder="Enter your full name"
                returnKeyType="next"
                value={fullName}
              />

              <AuthField
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                compact
                error={hasEmailError ? "Enter a valid email address." : null}
                icon="mail-outline"
                keyboardType="email-address"
                label="Email Address"
                onChangeText={setEmail}
                placeholder="name@example.com"
                returnKeyType="next"
                value={email}
              />

              <AuthField
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                compact
                error={hasPasswordError ? "Use at least 8 characters." : null}
                icon="lock-closed-outline"
                isPassword
                label="Password"
                onChangeText={setPassword}
                placeholder="At least 8 characters"
                returnKeyType="next"
                value={password}
              />

              <AuthField
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                compact
                error={
                  hasConfirmPasswordError ? "Passwords do not match." : null
                }
                icon="lock-closed-outline"
                isPassword
                label="Confirm Password"
                onChangeText={setConfirmPassword}
                placeholder="Re-enter your password"
                returnKeyType="done"
                value={confirmPassword}
              />
            </View>

            {authError ? (
              <Text accessibilityRole="alert" style={styles.errorNotice}>
                {authError}
              </Text>
            ) : null}

            {confirmationNotice ? (
              <Text accessibilityRole="alert" style={styles.submitNotice}>
                {confirmationNotice}
              </Text>
            ) : null}

            {confirmationNotice ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isResendDisabled }}
                disabled={isResendDisabled}
                hitSlop={8}
                onPress={resendEmail}
                style={styles.resendLink}
              >
                <Text
                  style={[
                    styles.resendLinkText,
                    isResendDisabled && styles.resendLinkTextDisabled,
                  ]}
                >
                  {isResending
                    ? "Sending..."
                    : secondsLeft > 0
                      ? `Resend email in ${secondsLeft}s`
                      : "Resend email"}
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isSubmitting }}
              disabled={isSubmitting}
              onPress={createAccount}
              style={[
                styles.submitButton,
                styles.registerSubmitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
            >
              <Text
                style={[
                  styles.submitButtonText,
                  styles.registerSubmitButtonText,
                ]}
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </Text>
            </Pressable>

            <GoogleSignInButton mode="register" onError={setAuthError} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
