import ConfirmationModal from "@/components/ConfirmationModal";
import Header from "@/components/Header";
import MenuItem from "@/components/MenuItem";
import ProfileAvatar from "@/components/ProfileAvatar";
import { useAuth } from "@/context/AuthContext";
import { useProfile } from "@/context/ProfileContext";
import { styles } from "@/styles/account.styles";
import { COLORS } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Account() {
  const { session, signOut, hasPassword } = useAuth();
  const { profile, isAdmin } = useProfile();
  const authFullName = session?.user.user_metadata.full_name;
  const accountName =
    profile.fullName.trim() ||
    (typeof authFullName === "string" ? authFullName.trim() : "") ||
    "Account";
  const accountEmail = session?.user.email ?? "Email not set";

  const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleSignOut() {
    setIsConfirmingLogout(false);
    setLogoutError(null);

    try {
      // on success the root layout moves the user to the login screen by itself.
      await signOut();
    } catch {
      setLogoutError(
        "We couldn't log you out. Check your internet connection and try again.",
      );
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      {/* App Bar */}
      <Header title="My Account" centerTitle />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <ProfileAvatar photoUri={profile.photoUri} size={100} />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName} numberOfLines={2}>
              {accountName}
            </Text>
            <Text style={styles.profileEmail}>{accountEmail}</Text>
          </View>
        </View>

        <View style={styles.sectionDivider} />

        {/* Admin: only shown to admin accounts. */}
        {isAdmin ? (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Admin</Text>

              <MenuItem
                icon="shield-checkmark-outline"
                label="Admin Panel"
                onPress={() => router.push("/admin")}
              />
            </View>

            <View style={styles.sectionDivider} />
          </>
        ) : null}

        {/* My Orders */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Orders</Text>

          <MenuItem
            icon="receipt-outline"
            label="Order History"
            onPress={() => router.push("/order-history")}
          />
        </View>

        <View style={styles.sectionDivider} />

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>

          <MenuItem
            icon="person-outline"
            label="Profile"
            onPress={() => router.push("/profile")}
          />

          {/* a Google account has no password here to change. */}
          {hasPassword ? (
            <MenuItem
              icon="lock-closed-outline"
              label="Change Password"
              onPress={() => router.push("/change-password")}
            />
          ) : null}

          <MenuItem
            icon="location-outline"
            label="Addresses"
            onPress={() => router.push("/my-addresses")}
          />

          <MenuItem
            icon="card-outline"
            label="Payment Methods"
            onPress={() => router.push("/payment-methods")}
          />
        </View>

        <View style={styles.sectionDivider} />

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <View
            accessibilityLabel="Dark Mode, coming soon"
            accessibilityState={{ disabled: true }}
            style={[styles.darkModeRow, styles.comingSoonRow]}
          >
            <Ionicons name="moon-outline" size={22} color={COLORS.primary} />
            <Text style={styles.darkModeText}>Dark Mode</Text>
            <Text style={styles.comingSoonText}>Coming soon</Text>
            <Switch
              disabled
              value={false}
              trackColor={{
                false: COLORS.borderStrong,
                true: COLORS.accent,
              }}
              thumbColor={COLORS.background}
            />
          </View>

          <View style={styles.notificationsContainer}>
            <MenuItem
              icon="notifications-outline"
              label="Notifications"
              onPress={() => router.push("/notifications")}
            />
          </View>
        </View>

        <View style={styles.sectionDivider} />

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>

          <MenuItem
            icon="help-circle-outline"
            label="Help Center"
            onPress={() => router.push("/help-center")}
          />

          <MenuItem
            icon="document-text-outline"
            label="Terms & Privacy"
            onPress={() => router.push("/terms-privacy")}
          />
        </View>

        <View style={styles.sectionDivider} />

        <View style={styles.logoutContainer}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setLogoutError(null);
              setIsConfirmingLogout(true);
            }}
            style={styles.logoutButton}
          >
            <Ionicons name="log-out-outline" size={22} color={COLORS.accent} />
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>

          {logoutError ? (
            <Text accessibilityRole="alert" style={styles.logoutError}>
              {logoutError}
            </Text>
          ) : null}
        </View>
      </ScrollView>

      <ConfirmationModal
        visible={isConfirmingLogout}
        title="Log Out"
        message="Are you sure you want to log out?"
        cancelText="Cancel"
        confirmText="Yes, log out"
        onCancel={() => setIsConfirmingLogout(false)}
        onConfirm={handleSignOut}
      />
    </SafeAreaView>
  );
}
