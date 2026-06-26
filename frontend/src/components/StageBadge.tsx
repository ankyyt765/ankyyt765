import { View, Text, StyleSheet } from "react-native";
import { stageColor, Type } from "@/src/lib/theme";

export function StageBadge({
  stageKey,
  label,
  size = "md",
}: {
  stageKey: string;
  label: string;
  size?: "sm" | "md";
}) {
  const c = stageColor(stageKey);
  return (
    <View
      style={[
        styles.base,
        size === "sm" ? styles.sm : styles.md,
        { backgroundColor: c.bg },
      ]}
    >
      <Text
        style={[
          styles.text,
          size === "sm" ? styles.textSm : styles.textMd,
          { color: c.fg },
        ]}
        numberOfLines={1}
      >
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignSelf: "flex-start" },
  sm: { paddingHorizontal: 6, paddingVertical: 3 },
  md: { paddingHorizontal: 10, paddingVertical: 6 },
  text: { ...Type.heading, letterSpacing: 1 },
  textSm: { fontSize: 9 },
  textMd: { fontSize: 11 },
});
