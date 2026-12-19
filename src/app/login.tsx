import AuthField from "@/components/AuthField";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import AuthModeSwitch from "@/components/AuthModeSwitch";
import { getFriendlyAuthError, NO_ACCOUNT_ERROR } from "@/utils/authErrors";
import { firstParam } from "@/utils/route";
import { EMAIL_PATTERN } from "@/utils/validation";
import { useAuth } from "@/context/AuthContext";
import { createStyles } from "@/styles/auth.styles";
import { router, useLocalSearchParams } from "expo-router";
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

export default function Login() {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  // the Google callback sends people here with notice=no-account when that Gmail never registered.
  const { notice } = useLocalSearchParams<{ notice?: string | string[] }>();
  const [authError, setAuthError] = useState<string | null>(() =>
    firstParam(notice) === "no-account"
      ? getFriendlyAuthError(new Error(NO_ACCOUNT_ERROR), "")
      : null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasEmailError =
    showValidationErrors && !EMAIL_PATTERN.test(email.trim());
  const hasPasswordError = showValidationErrors && !password.trim();

  async function handleSignIn() {
    setShowValidationErrors(true);
    setAuthError(null);

    if (!EMAIL_PATTERN.test(email.trim()) || !password.trim()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await signIn(email.trim(), password);
    } catch (error) {
      setAuthError(
        getFriendlyAuthError(error, "We couldn't sign you in. Please try again."),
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
            // Equal space above and below, so content is centered on the full screen.
            { paddingTop: insets.top, paddingBottom: insets.top },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.authContent}>
            <View style={styles.intro}>
              <Text style={styles.title}>Welcome back!</Text>
              <Text style={styles.subtitle}>New to ShoeZam? Register</Text>
            </View>

            <AuthModeSwitch
              mode="login"
              onChange={(mode) =>
                router.replace(mode === "login" ? "/login" : "/register")
              }
            />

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
                returnKeyType="next"
                value={email}
              />

              <AuthField
                autoCapitalize="none"
                autoComplete="current-password"
                autoCorrect={false}
                error={hasPasswordError ? "Enter your password." : null}
                icon="lock-closed-outline"
                isPassword
                label="Password"
                onChangeText={setPassword}
                placeholder="Enter your password"
                returnKeyType="done"
                value={password}
              />

              <Pressable
                accessibilityRole="link"
                hitSlop={8}
                onPress={() => router.push("/forgot-password")}
                style={styles.forgotPasswordLink}
              >
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </Pressable>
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
              onPress={handleSignIn}
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Signing In..." : "Sign In"}
              </Text>
            </Pressable>

            <GoogleSignInButton mode="login" onError={setAuthError} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
