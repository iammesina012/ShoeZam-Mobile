import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

type ProfileAvatarProps = {
  photoUri: string | null;
  size: number;
};

export default function ProfileAvatar({
  photoUri,
  size,
}: ProfileAvatarProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  // the picture address that failed to load; the person icon is shown instead.
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const showPhoto = photoUri !== null && photoUri !== failedUri;

  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {showPhoto ? (
        <Image
          onError={() => setFailedUri(photoUri)}
          source={{ uri: photoUri }}
          style={styles.photo}
          resizeMode="cover"
        />
      ) : (
        <Ionicons
          name="person"
          size={size * 0.84}
          color={colors.secondary}
          style={styles.placeholderIcon}
        />
      )}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    avatar: {
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.borderStrong,
      backgroundColor: colors.surface,
    },
    photo: {
      width: "100%",
      height: "100%",
    },
    placeholderIcon: {
      position: "absolute",
      bottom: -8,
      alignSelf: "center",
    },
  });
