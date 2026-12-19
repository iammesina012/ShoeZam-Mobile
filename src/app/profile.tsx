import Header from "@/components/Header";
import ProfileAvatar from "@/components/ProfileAvatar";
import { useAuth } from "@/context/AuthContext";
import { useOrders } from "@/context/OrderContext";
import { useProfile } from "@/context/ProfileContext";
import { createStyles } from "@/styles/profile.styles";
import { Ionicons } from "@expo/vector-icons";
import type { Session } from "@supabase/supabase-js";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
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
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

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
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { session } = useAuth();
  const { profile, updateProfile } = useProfile();
  const { orders } = useOrders();
  const memberSince = formatMemberSince(session?.user.created_at);
  // use the name given at registration until the user saves a different one.
  const savedFullName = profile.fullName || getAccountFullName(session);
  const [fullName, setFullName] = useState(savedFullName);
  const [photoUri, setPhotoUri] = useState(profile.photoUri);
  // the data of a newly chosen picture; it is uploaded when the profile is saved.
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  // shows the "saved" message after saving, until the user edits something again.
  const [isSaved, setIsSaved] = useState(false);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const hasFullNameError = showValidationErrors && !fullName.trim();
  // Save Changes stays disabled until the name is different or a new picture is chosen.
  const hasChanges = fullName.trim() !== savedFullName || photoBase64 !== null;
  const canSave = hasChanges && !isSaving;

  async function chooseProfilePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled) {
        const { uri, base64 } = result.assets[0];

        if (!base64) {
          setSaveError("We couldn't read that picture. Please try another one.");
          return;
        }

        setPhotoUri(uri);
        setPhotoBase64(base64);
        setIsSaved(false);
        setSaveError(null);
      }
    } catch (error) {
      console.error("Unable to select a profile photo:", error);
      setSaveError("We couldn't open your photos. Please try again.");
    }
  }

  async function saveProfile() {
    setShowValidationErrors(true);

    if (!fullName.trim()) {
      return;
    }

    setSaveError(null);
    setIsSaving(true);

    try {
      await updateProfile(
        {
          fullName: fullName.trim(),
          photoUri,
        },
        photoBase64,
      );
      setPhotoBase64(null);
      // Shown on the screen itself, because Alert.alert doesn't show on the web.
      setIsSaved(true);
    } catch (error) {
      console.error("Unable to save the profile:", error);
      setSaveError("We couldn't save your profile. Check your internet connection and try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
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
                <Ionicons name="pencil" size={16} color={colors.white} />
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
                onChangeText={(text) => {
                  setFullName(text);
                  setIsSaved(false);
                  setSaveError(null);
                }}
                placeholder="Enter your full name"
                placeholderTextColor={colors.secondary}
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

            {saveError ? (
              <Text accessibilityRole="alert" style={styles.fieldError}>
                {saveError}
              </Text>
            ) : null}

            {isSaved ? (
              <Text accessibilityRole="alert" style={styles.successNotice}>
                Your profile has been saved.
              </Text>
            ) : null}
          </View>
        </ScrollView>

        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSave }}
            disabled={!canSave}
            onPress={saveProfile}
            style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
          >
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
