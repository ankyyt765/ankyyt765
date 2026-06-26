import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, Type } from "@/src/lib/theme";

export function Header({
  title,
  subtitle,
  right,
  onBack,
  testID,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
  testID?: string;
}) {
  return (
    <View style={styles.wrap} testID={testID || "screen-header"}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable
            testID="header-back-btn"
            onPress={onBack}
            hitSlop={12}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={22} color={Colors.onSurface} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {title.toUpperCase()}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 2,
    borderBottomColor: Colors.borderStrong,
    backgroundColor: Colors.surface,
  },
  row: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  backBtn: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 20, color: Colors.onSurface, letterSpacing: -0.5, ...Type.display },
  subtitle: { fontSize: 11, color: Colors.muted, fontFamily: "Courier", marginTop: 2 },
});
