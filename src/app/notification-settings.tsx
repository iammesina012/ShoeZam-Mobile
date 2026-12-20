import CheckoutHeader from "@/components/CheckoutHeader";
import ThemedStatusBar from "@/components/ThemedStatusBar";
import { useAuth } from "@/context/AuthContext";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import { getSupabaseClient } from "@/lib/supabase";
import { createStyles } from "@/styles/notification-settings.styles";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// the last value seen for each account, so the switch is already right when the
// screen is opened again, instead of showing off while it loads.
const lastSeen = new Map<string, boolean>();

// The setting is saved on the profile, because the database is what creates the
// notifications (see supabase/notification_settings.sql).
export default function NotificationSettings() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // null until it is known for the first time.
  const [isOn, setIsOn] = useState<boolean | null>(
    () => lastSeen.get(userId ?? "") ?? null,
  );
  const [error, setError] = useState<"load" | "save" | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadSetting() {
      const { data, error: loadError } = await getSupabaseClient()
        .from("profiles")
        .select("order_notifications")
        .eq("id", userId)
        .single();

      if (!isActive) return;

      if (loadError) {
        console.error("Unable to load the notification setting:", loadError);
        setError("load");
        return;
      }

      setError(null);
      lastSeen.set(userId!, data.order_notifications);
      setIsOn(data.order_notifications);
    }

    void loadSetting();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  async function changeSetting(value: boolean) {
    const previous = isOn;
    setIsOn(value);
    setError(null);
    setIsSaving(true);

    const { error: saveError } = await getSupabaseClient()
      .from("profiles")
      .update({ order_notifications: value })
      .eq("id", userId)
      .select("id")
      .single();

    if (saveError) {
      console.error("Unable to save the notification setting:", saveError);
      setIsOn(previous);
      setError("save");
    } else if (userId) {
      lastSeen.set(userId, value);
    }

    setIsSaving(false);
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader title="Notification Settings" />

      <View style={styles.content}>
        <View style={styles.row}>
          <View style={styles.details}>
            <Text style={styles.label}>Order updates</Text>
            <Text style={styles.description}>
              Get a notification when your order is placed, processed, shipped,
              delivered, or cancelled.
            </Text>
          </View>
          {/* a switch that isn't known yet would look turned off. */}
          {isOn === null && error !== "load" ? (
            <ActivityIndicator color={colors.accent} />
          ) : (
            <Switch
              accessibilityLabel="Order updates"
              disabled={isOn === null || isSaving}
              value={isOn === true}
              onValueChange={changeSetting}
              trackColor={{ false: colors.borderStrong, true: colors.accent }}
              thumbColor={colors.white}
            />
          )}
        </View>

        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error === "load"
              ? "We couldn’t load your setting. Check your internet connection and try again."
              : "We couldn’t save your change. Check your internet connection and try again."}
          </Text>
        ) : null}

        {error === "load" ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setError(null);
              setLoadAttempt((attempt) => attempt + 1);
            }}
          >
            <Text style={styles.retry}>Try Again</Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
