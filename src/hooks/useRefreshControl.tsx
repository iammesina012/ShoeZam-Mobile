import { useTheme } from "@/context/ThemeContext";
import { useState } from "react";
import { RefreshControl } from "react-native";

// The pull-down-to-refresh circle, for a ScrollView's refreshControl.
export function useRefreshControl(refresh: () => Promise<unknown>) {
  const { colors } = useTheme();
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleRefresh() {
    setIsRefreshing(true);

    try {
      await refresh();
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <RefreshControl
      refreshing={isRefreshing}
      onRefresh={handleRefresh}
      colors={[colors.accent]}
      progressBackgroundColor={colors.popup}
      tintColor={colors.accent}
    />
  );
}
