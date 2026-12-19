import { createStyles } from "@/styles/auth.styles";
import { Ionicons } from "@expo/vector-icons";
import { useState, type ComponentProps } from "react";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";

type AuthFieldProps = Omit<
  TextInputProps,
  "style" | "secureTextEntry" | "placeholderTextColor"
> & {
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  // shows this message under the field and marks the field as invalid.
  error?: string | null;
  // smaller sizes, used on the register screen.
  compact?: boolean;
  // hides the text and adds a show/hide button.
  isPassword?: boolean;
};

// A labeled text field with a leading icon, used by login and register.
export default function AuthField({
  label,
  icon,
  error = null,
  compact = false,
  isPassword = false,
  ...inputProps
}: AuthFieldProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const iconSize = compact ? 20 : 22;

  return (
    <View style={[styles.inputGroup, compact && styles.registerInputGroup]}>
      <Text style={[styles.inputLabel, compact && styles.registerInputLabel]}>
        {label}
      </Text>
      <View
        style={[styles.inputContainer, error ? styles.inputContainerError : null]}
      >
        <Ionicons name={icon} size={iconSize} style={styles.inputIcon} />
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.secondary}
          secureTextEntry={isPassword && !isPasswordVisible}
          style={[styles.input, compact && styles.registerInput]}
          underlineColorAndroid="transparent"
          {...inputProps}
        />
        {isPassword ? (
          <Pressable
            accessibilityLabel={
              isPasswordVisible ? "Hide password" : "Show password"
            }
            accessibilityRole="button"
            onPress={() => setIsPasswordVisible((isVisible) => !isVisible)}
            hitSlop={8}
          >
            <Ionicons
              name={isPasswordVisible ? "eye-outline" : "eye-off-outline"}
              size={iconSize}
              style={styles.inputIcon}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.fieldError}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
