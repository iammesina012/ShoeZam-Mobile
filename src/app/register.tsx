import AuthField from "@/components/AuthField";
import AuthModeSwitch from "@/components/AuthModeSwitch";
import { getFriendlyAuthError } from "@/utils/authErrors";
import { EMAIL_PATTERN, MIN_PASSWORD_LENGTH } from "@/utils/validation";
import { useAuth } from "@/context/AuthContext";
import { styles } from "@/styles/auth.styles";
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

export default function Register() {
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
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
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
