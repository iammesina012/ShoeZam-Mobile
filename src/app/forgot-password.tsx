import AuthField from "@/components/AuthField";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useAuth } from "@/context/AuthContext";
import { useCooldown } from "@/hooks/useCooldown";
import { createStyles } from "@/styles/auth.styles";
import { getFriendlyAuthError } from "@/utils/authErrors";
import { EMAIL_PATTERN } from "@/utils/validation";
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

// Supabase only allows one reset email per address about every minute.
const RESEND_SECONDS = 60;
const CODE_LENGTH = 6;

export default function ForgotPassword() {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { sendPasswordReset, verifyResetCode, isGoogleOnlyEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [hasSent, setHasSent] = useState(false);
  const [isGoogleOnly, setIsGoogleOnly] = useState(false);
  const { secondsLeft: cooldown, start: startCooldown } = useCooldown();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const hasEmailError =
    showValidationErrors && !EMAIL_PATTERN.test(email.trim());

  const isSendDisabled = isSubmitting || isVerifying || cooldown > 0;
  const sendLabel = isSubmitting
    ? "Sending..."
    : cooldown > 0
      ? `Resend code in ${cooldown}s`
      : hasSent
        ? "Resend Code"
        : "Send Code";
  // Before a code is sent the button sends it; afterwards it checks the code.
  const isButtonDisabled = hasSent ? isVerifying : isSendDisabled;
  const buttonLabel = !hasSent
    ? sendLabel
    : isVerifying
      ? "Checking..."
      : "Verify Code";

  function changeEmail(value: string) {
    setEmail(value);
    // A code belongs to one email address.
    setHasSent(false);
    setCode("");
    setCodeError(null);
    setAuthError(null);
  }

  async function handleSendReset() {
    setShowValidationErrors(true);
    setAuthError(null);
    setIsGoogleOnly(false);
    setCode("");
    setCodeError(null);

    if (!EMAIL_PATTERN.test(email.trim())) return;

    setIsSubmitting(true);

    try {
      // a Google account has no password to reset, so no email is sent.
      if (await isGoogleOnlyEmail(email.trim())) {
        setIsGoogleOnly(true);
        return;
      }

      await sendPasswordReset(email.trim());
      setHasSent(true);
      startCooldown(RESEND_SECONDS);
    } catch (error) {
      // Supabase says "...only request this after 42 seconds": wait out that time.
      const rawMessage = error instanceof Error ? error.message : "";
      const waitSeconds = Number(/after (\d+) seconds/.exec(rawMessage)?.[1]);

      if (waitSeconds > 0) startCooldown(waitSeconds);
      setAuthError(
        getFriendlyAuthError(error, "We couldn't send the email. Please try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyCode() {
    setAuthError(null);

    if (code.length !== CODE_LENGTH) {
      setCodeError(`Enter the ${CODE_LENGTH}-digit code from the email.`);
      return;
    }

    setCodeError(null);
    setIsVerifying(true);

    try {
      // On success the app moves on to the new password screen by itself.
      await verifyResetCode(email.trim(), code);
    } catch (error) {
      setAuthError(
        getFriendlyAuthError(error, "We couldn't check the code. Please try again."),
      );
      setIsVerifying(false);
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
                Enter your email and we will send you a 6-digit code to
                reset it.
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
                onChangeText={changeEmail}
                placeholder="name@example.com"
                returnKeyType="done"
                value={email}
              />
            </View>

            {hasSent ? (
              <View accessibilityRole="alert" style={styles.sentBox}>
                <Text style={styles.sentTitle}>Check your email</Text>
                {/* Same message whether or not the email has an account, so the
                    app doesn't reveal which emails are registered. */}
                <Text style={styles.submitNotice}>
                  If an account exists for this email, we sent a 6-digit code.
                  Use only the newest email.
                </Text>
              </View>
            ) : null}

            {hasSent ? (
              <View style={styles.formSection}>
                <AuthField
                  autoComplete="one-time-code"
                  error={codeError}
                  icon="keypad-outline"
                  keyboardType="number-pad"
                  label="6-Digit Code"
                  maxLength={CODE_LENGTH}
                  onChangeText={(value) => setCode(value.replace(/\D/g, ""))}
                  onSubmitEditing={handleVerifyCode}
                  placeholder="123456"
                  returnKeyType="done"
                  textContentType="oneTimeCode"
                  value={code}
                />
              </View>
            ) : null}

            {isGoogleOnly ? (
              <View accessibilityRole="alert" style={styles.sentBox}>
                <Text style={[styles.sentTitle, { textAlign: "center" }]}>
                  This account uses Google Sign-In
                </Text>
                <Text style={[styles.submitNotice, { textAlign: "center" }]}>
                  Please sign in with Google instead.
                </Text>
                <View style={{ marginTop: 10 }}>
                  <GoogleSignInButton
                    mode="login"
                    onError={setAuthError}
                    showDivider={false}
                  />
                </View>
              </View>
            ) : null}

            {authError ? (
              <Text accessibilityRole="alert" style={styles.errorNotice}>
                {authError}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isButtonDisabled }}
              disabled={isButtonDisabled}
              onPress={hasSent ? handleVerifyCode : handleSendReset}
              style={[
                styles.submitButton,
                isButtonDisabled && styles.submitButtonDisabled,
              ]}
            >
              <Text style={styles.submitButtonText}>{buttonLabel}</Text>
            </Pressable>

            {hasSent ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isSendDisabled }}
                disabled={isSendDisabled}
                onPress={handleSendReset}
              >
                <Text style={styles.subtitle}>{sendLabel}</Text>
              </Pressable>
            ) : null}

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
