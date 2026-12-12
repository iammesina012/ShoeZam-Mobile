import type { StyleProp, ViewStyle } from "react-native";

export type HeaderProps = {
  title?: string;
  backgroundColor?: string;
  centerTitle?: boolean;
  showBack?: boolean;
  backIconSize?: number;
  // lets a screen choose where its back button goes.
  onBackPress?: () => void;
  showSearch?: boolean;
  showNotification?: boolean;
  showBag?: boolean;
  showLogo?: boolean;
};

export type SearchBarProps = {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
};
