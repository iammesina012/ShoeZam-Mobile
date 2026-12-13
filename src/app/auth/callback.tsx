import { useAuth } from "@/context/AuthContext";
import { getFriendlyAuthError, NO_ACCOUNT_ERROR } from "@/utils/authErrors";
import { takeGoogleIntent } from "@/utils/googleIntent";
import { firstParam } from "@/utils/route";
import { COLORS } from "@/theme/colors";
import { styles } from "@/styles/auth.styles";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AuthCallback() {
  const { exchangeCodeForSession, completeGoogleSignIn } = useAuth();
  const {
    code: routeCode,
    error: routeError,
    error_description: routeErrorDescription,
  } = useLocalSearchParams<{
    code?: string | string[];
    error?: string | string[];
    error_description?: string | string[];
  }>();
  const code = firstParam(routeCode);
  const error = firstParam(routeError);
  const errorDescription = firstParam(routeErrorDescription);
  const [isProcessing, setIsProcessing] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function completeSignIn() {
      if (error || errorDescription) {
        // a cancelled Google sign-in: forget which button was pressed.
        await takeGoogleIntent();
        setMessage(
          getFriendlyAuthError(
            new Error(errorDescription ?? ""),
            "This link could not be used. Please request a new one.",
          ),
        );
        setIsProcessing(false);
        return;
      }

      if (!code) {
        setMessage("This link is incomplete. Please request a new one.");
        setIsProcessing(false);
        return;
      }

      try {
        // If a Google button was pressed before leaving, this is its return trip.
        const googleMode = await takeGoogleIntent();

        if (googleMode) {
          await completeGoogleSignIn(googleMode, code);
        } else {
          await exchangeCodeForSession(code);
        }

        if (isActive) router.replace("/tabs");
      } catch (callbackError) {
        if (!isActive) return;

        // Google worked, but that Gmail never registered: back to Login with a message.
        if (
          callbackError instanceof Error &&
          callbackError.message === NO_ACCOUNT_ERROR
        ) {
          router.replace({ pathname: "/login", params: { notice: "no-account" } });
          return;
        }

        setMessage(
          getFriendlyAuthError(
            callbackError,
            "This link could not be used. Please request a new one.",
          ),
        );
      } finally {
        if (isActive) setIsProcessing(false);
      }
    }

    void completeSignIn();

    return () => {
      isActive = false;
    };
  }, [code, completeGoogleSignIn, error, errorDescription, exchangeCodeForSession]);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <View style={callbackStyles.content}>
        {isProcessing ? (
          <>
            <ActivityIndicator color={COLORS.accent} />
            <Text style={callbackStyles.message}>
              Checking your link...
            </Text>
          </>
        ) : (
          <>
            <Text style={callbackStyles.title}>
              {message ? "This link didn't work" : "All set"}
            </Text>
            <Text style={callbackStyles.message}>
              {message ?? "Taking you to ShoeZam..."}
            </Text>
            {message ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace("/login")}
                style={styles.submitButton}
              >
                <Text style={styles.submitButtonText}>Back to Sign In</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const callbackStyles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 24,
  },
  title: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  message: {
    color: COLORS.fieldValue,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
});
