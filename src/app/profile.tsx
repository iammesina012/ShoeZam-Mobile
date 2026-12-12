import AddressSummary from "@/components/AddressSummary";
import Header from "@/components/Header";
import ProfileAvatar from "@/components/ProfileAvatar";
import { useAuth } from "@/context/AuthContext";
import { useAddress } from "@/context/AddressContext";
import { useOrders } from "@/context/OrderContext";
import { useProfile } from "@/context/ProfileContext";
import { styles } from "@/styles/profile.styles";
import { COLORS } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import type { Session } from "@supabase/supabase-js";
import * as ImagePicker from "expo-image-picker";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

function getAccountFullName(session: Session | null) {
  const name: unknown = session?.user.user_metadata?.full_name;

  return typeof name === "string" ? name : "";
}

function formatMemberSince(createdAt: string | undefined) {
  const date = createdAt ? new Date(createdAt) : null;

  if (!date || Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export default function Profile() {
  const { session } = useAuth();
  const { profile, updateProfile } = useProfile();
  const { orders } = useOrders();
  const { selectedAddress } = useAddress();
  const memberSince = formatMemberSince(session?.user.created_at);
  const [fullName, setFullName] = useState(
    // use the name given at registration until the user saves a different one.
    profile.fullName || getAccountFullName(session),
  );
  const [photoUri, setPhotoUri] = useState(profile.photoUri);
  const [showValidationErrors, setShowValidationErrors] = useState(false);

  const hasFullNameError = showValidationErrors && !fullName.trim();

  async function chooseProfilePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Unable to select a profile photo:", error);
      Alert.alert(
        "Unable to open photos",
        "Please try selecting a profile photo again.",
      );
    }
  }

  function saveProfile() {
    setShowValidationErrors(true);

    if (!fullName.trim()) {
      return;
    }

    updateProfile({
      fullName: fullName.trim(),
      photoUri,
    });
    Alert.alert("Profile saved", "Your changes have been saved.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <StatusBar style="dark" />
      <Header
        title="Profile"
        centerTitle
        showBack
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.photoSection}>
            <Pressable
              accessibilityLabel="Change profile photo"
              accessibilityRole="button"
              onPress={chooseProfilePhoto}
              style={styles.photoButton}
            >
              <ProfileAvatar photoUri={photoUri} size={112} />
              <View style={styles.editPhotoBadge}>
                <Ionicons name="pencil" size={16} color={COLORS.background} />
              </View>
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{memberSince}</Text>
              <Text style={styles.statLabel}>Member since</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{orders.length}</Text>
              <Text style={styles.statLabel}>
                {orders.length === 1 ? "Order" : "Orders"}
              </Text>
            </View>
          </View>

          <View style={styles.formSection}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                accessibilityLabel="Full Name"
                autoCapitalize="words"
                onChangeText={setFullName}
                placeholder="Enter your full name"
                placeholderTextColor={COLORS.secondary}
                style={[styles.input, hasFullNameError && styles.inputError]}
                value={fullName}
              />
              {hasFullNameError ? (
                <Text accessibilityRole="alert" style={styles.fieldError}>
                  Enter your full name.
                </Text>
              ) : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              {/* The email belongs to the sign-in account, so it can't be edited here. */}
              <TextInput
                accessibilityLabel="Email Address"
                editable={false}
                style={[styles.input, styles.inputReadOnly]}
                value={session?.user.email ?? ""}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Default Shipping Address</Text>
              <Pressable
                accessibilityHint="Opens your saved addresses"
                accessibilityRole="button"
                onPress={() => router.push("/my-addresses")}
                style={styles.addressCard}
              >
                <View style={styles.addressCardText}>
                  {selectedAddress ? (
                    <AddressSummary address={selectedAddress} />
                  ) : (
                    <Text style={styles.addressCardEmpty}>
                      No address saved yet. Tap to add one.
                    </Text>
                  )}
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={COLORS.secondary}
                />
              </Pressable>
            </View>
          </View>
        </ScrollView>

        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={saveProfile}
            style={styles.saveButton}
          >
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
