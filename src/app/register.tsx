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
const MIN_PASSWORD_LENGTH = 8;

export default function Register() {
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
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
        error instanceof Error
          ? error.message
          : "Unable to create your account.",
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
              <View style={[styles.inputGroup, styles.registerInputGroup]}>
                <Text style={[styles.inputLabel, styles.registerInputLabel]}>
                  Full Name
                </Text>
                <View
                  style={[
                    styles.inputContainer,
                    hasFullNameError && styles.inputContainerError,
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    accessibilityLabel="Full Name"
                    autoCapitalize="words"
                    autoComplete="name"
                    onChangeText={setFullName}
                    placeholder="Enter your full name"
                    placeholderTextColor={COLORS.secondary}
                    returnKeyType="next"
                    style={[styles.input, styles.registerInput]}
                    underlineColorAndroid="transparent"
                    value={fullName}
                  />
                </View>
                {hasFullNameError ? (
                  <Text accessibilityRole="alert" style={styles.fieldError}>
                    Enter your full name.
                  </Text>
                ) : null}
              </View>

              <View style={[styles.inputGroup, styles.registerInputGroup]}>
                <Text style={[styles.inputLabel, styles.registerInputLabel]}>
                  Email Address
                </Text>
                <View
                  style={[
                    styles.inputContainer,
                    hasEmailError && styles.inputContainerError,
                  ]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={20}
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
                    style={[styles.input, styles.registerInput]}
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

              <View style={[styles.inputGroup, styles.registerInputGroup]}>
                <Text style={[styles.inputLabel, styles.registerInputLabel]}>
                  Password
                </Text>
                <View
                  style={[
                    styles.inputContainer,
                    hasPasswordError && styles.inputContainerError,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    accessibilityLabel="Password"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    autoCorrect={false}
                    onChangeText={setPassword}
                    placeholder="At least 8 characters"
                    placeholderTextColor={COLORS.secondary}
                    returnKeyType="next"
                    secureTextEntry={!isPasswordVisible}
                    style={[styles.input, styles.registerInput]}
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
                      size={20}
                      style={styles.inputIcon}
                    />
                  </Pressable>
                </View>
                {hasPasswordError ? (
                  <Text accessibilityRole="alert" style={styles.fieldError}>
                    Use at least 8 characters.
                  </Text>
                ) : null}
              </View>

              <View style={[styles.inputGroup, styles.registerInputGroup]}>
                <Text style={[styles.inputLabel, styles.registerInputLabel]}>
                  Confirm Password
                </Text>
                <View
                  style={[
                    styles.inputContainer,
                    hasConfirmPasswordError && styles.inputContainerError,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    accessibilityLabel="Confirm Password"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    autoCorrect={false}
                    onChangeText={setConfirmPassword}
                    placeholder="Re-enter your password"
                    placeholderTextColor={COLORS.secondary}
                    returnKeyType="done"
                    secureTextEntry={!isConfirmPasswordVisible}
                    style={[styles.input, styles.registerInput]}
                    underlineColorAndroid="transparent"
                    value={confirmPassword}
                  />
                  <Pressable
                    accessibilityLabel={
                      isConfirmPasswordVisible
                        ? "Hide password"
                        : "Show password"
                    }
                    accessibilityRole="button"
                    onPress={() =>
                      setIsConfirmPasswordVisible((isVisible) => !isVisible)
                    }
                    hitSlop={8}
                  >
                    <Ionicons
                      name={
                        isConfirmPasswordVisible
                          ? "eye-outline"
                          : "eye-off-outline"
                      }
                      size={20}
                      style={styles.inputIcon}
                    />
                  </Pressable>
                </View>
                {hasConfirmPasswordError ? (
                  <Text accessibilityRole="alert" style={styles.fieldError}>
                    Passwords do not match.
                  </Text>
                ) : null}
              </View>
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
