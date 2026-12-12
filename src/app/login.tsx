import AuthModeSwitch from "@/components/AuthModeSwitch";
import { useAuth } from "@/context/AuthContext";
import { COLORS } from "@/theme/colors";
import { styles } from "@/styles/auth.styles";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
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
        error instanceof Error ? error.message : "Unable to sign in.",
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
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <View
                  style={[
                    styles.inputContainer,
                    hasEmailError && styles.inputContainerError,
                  ]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={23}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    accessibilityLabel="Email Address"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    placeholder="name@example.com"
                    placeholderTextColor={COLORS.secondary}
                    returnKeyType="next"
                    style={styles.input}
                    underlineColorAndroid="transparent"
                    value={email}
                  />
                </View>
                {hasEmailError ? (
                  <Text accessibilityRole="alert" style={styles.fieldError}>
                    Enter a valid email address.
                  </Text>
                ) : null}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <View
                  style={[
                    styles.inputContainer,
                    hasPasswordError && styles.inputContainerError,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={22}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    accessibilityLabel="Password"
                    autoCapitalize="none"
                    autoComplete="current-password"
                    autoCorrect={false}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    placeholderTextColor={COLORS.secondary}
                    returnKeyType="done"
                    secureTextEntry={!isPasswordVisible}
                    style={styles.input}
                    underlineColorAndroid="transparent"
                    value={password}
                  />
                  <Pressable
                    accessibilityLabel={
                      isPasswordVisible ? "Hide password" : "Show password"
                    }
                    accessibilityRole="button"
                    onPress={() =>
                      setIsPasswordVisible((isVisible) => !isVisible)
                    }
                    hitSlop={8}
                  >
                    <Ionicons
                      name={
                        isPasswordVisible ? "eye-outline" : "eye-off-outline"
                      }
                      size={22}
                      style={styles.inputIcon}
                    />
                  </Pressable>
                </View>
                {hasPasswordError ? (
                  <Text accessibilityRole="alert" style={styles.fieldError}>
                    Enter your password.
                  </Text>
                ) : null}
              </View>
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
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
