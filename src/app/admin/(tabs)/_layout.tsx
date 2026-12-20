import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { useTheme } from "@/context/ThemeContext";

type IconName = ComponentProps<typeof Ionicons>["name"];

// One entry of the admin bottom bar. The icon is filled while its screen is open.
function tabOptions(title: string, icon: IconName, activeIcon: IconName) {
  return {
    title,
    tabBarIcon: ({
      focused,
      size,
      color,
    }: {
      focused: boolean;
      size: number;
      color: unknown;
    }) => (
      <Ionicons
        name={focused ? activeIcon : icon}
        size={size}
        color={color as string}
      />
    ),
  };
}

// The admin bottom bar. Forms and single orders are outside this folder, so they open
// full screen without the bar.
export default function AdminTabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.divider,
          height: 80,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen name="index" options={tabOptions("Dashboard", "grid-outline", "grid")} />
      <Tabs.Screen name="products" options={tabOptions("Products", "shirt-outline", "shirt")} />
      <Tabs.Screen name="brands" options={tabOptions("Brands", "pricetag-outline", "pricetag")} />
      <Tabs.Screen name="banners" options={tabOptions("Banners", "images-outline", "images")} />
      <Tabs.Screen name="orders" options={tabOptions("Orders", "receipt-outline", "receipt")} />
    </Tabs>
  );
}
