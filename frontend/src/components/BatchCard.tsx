import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, Type, stageIndex } from "@/src/lib/theme";
import { StageBadge } from "./StageBadge";

export function BatchCard({
  batch,
  onPress,
}: {
  batch: any;
  onPress: () => void;
}) {
  const idx = stageIndex(batch.current_stage);
  const totalStages = 8;
  const progress = ((idx + 1) / totalStages) * 100;

  return (
    <Pressable
      testID={`batch-card-${batch.lot_number}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.lot} numberOfLines={1}>
            {batch.lot_number}
          </Text>
          <Text style={styles.material} numberOfLines={1}>
            {batch.material} · {batch.grade} · {batch.size}
          </Text>
        </View>
        <StageBadge stageKey={batch.current_stage} label={batch.current_stage_label} />
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.qty}>QTY {batch.quantity.toLocaleString()}</Text>
        <Text style={styles.step}>STEP {idx + 1}/8</Text>
        <Ionicons name="chevron-forward" size={16} color={Colors.onSurface} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderStrong,
    backgroundColor: Colors.surface,
  },
  cardPressed: { backgroundColor: Colors.surfaceSecondary },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  lot: { fontSize: 18, color: Colors.onSurface, fontFamily: "Courier", ...Type.mono },
  material: { fontSize: 12, color: Colors.muted, marginTop: 4, ...Type.body },
  progressBar: {
    height: 4,
    backgroundColor: Colors.surfaceTertiary,
    marginVertical: Spacing.sm,
  },
  progressFill: { height: 4, backgroundColor: Colors.brand },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  qty: { fontSize: 11, color: Colors.onSurface, fontFamily: "Courier", letterSpacing: 1, ...Type.heading },
  step: { flex: 1, fontSize: 11, color: Colors.muted, fontFamily: "Courier", letterSpacing: 1 },
});
