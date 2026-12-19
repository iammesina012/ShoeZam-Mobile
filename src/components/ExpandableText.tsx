import { useState } from "react";
import {
  Pressable,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";

type ExpandableTextProps = {
  children: string;
  style?: StyleProp<TextStyle>;
  // how many lines are shown before "See all" appears.
  collapsedLines?: number;
  // the height of one line. Needed to know how tall the collapsed text is.
  lineHeight?: number;
};

// Shows the first few lines of a long text with a "See all" button. A text that fits in
// those lines is shown as it is, without the button.
export default function ExpandableText({
  children,
  style,
  collapsedLines = 4,
  lineHeight = 22,
}: ExpandableTextProps) {
  const { colors } = useTheme();
  // how tall the whole text is on this screen. Unknown until it is drawn once in full,
  // and kept after that (the cut-short text is shorter).
  const [fullHeight, setFullHeight] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong =
    fullHeight !== null && fullHeight > collapsedLines * lineHeight + 1;

  function handleLayout(event: LayoutChangeEvent) {
    const { height } = event.nativeEvent.layout;

    setFullHeight((current) => current ?? height);
  }

  return (
    <View>
      <Text
        style={[style, { lineHeight }]}
        numberOfLines={isLong && !isExpanded ? collapsedLines : undefined}
        onLayout={handleLayout}
      >
        {children}
      </Text>
      {isLong ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isExpanded }}
          hitSlop={8}
          onPress={() => setIsExpanded((current) => !current)}
          style={{ alignSelf: "flex-start", marginTop: 8 }}
        >
          <Text style={{ color: colors.accent, fontWeight: "600" }}>
            {isExpanded ? "See less" : "See all"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
