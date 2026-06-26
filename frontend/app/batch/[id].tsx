import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAuth, apiFetch } from "@/src/lib/auth";
import { Colors, Spacing, Type, STAGES, stageColor, stageIndex } from "@/src/lib/theme";
import { Header } from "@/src/components/Header";
import { StageBadge } from "@/src/components/StageBadge";

export default function BatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuth();
  const [batch, setBatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [stageNotes, setStageNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const data = await apiFetch(`/batches/${id}`, {}, token);
      setBatch(data);
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    load();
  }, [load]);

  const submitStage = async () => {
    if (!selectedStage) {
      setModalErr("Pick a stage");
      return;
    }
    setSaving(true);
    setModalErr(null);
    try {
      const updated = await apiFetch(
        `/batches/${id}/update-stage`,
        { method: "POST", body: JSON.stringify({ stage: selectedStage, notes: stageNotes }) },
        token
      );
      setBatch(updated);
      setModalOpen(false);
      setSelectedStage(null);
      setStageNotes("");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    } catch (e: any) {
      setModalErr(e.message || "Failed to update stage");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !batch) {
    return (
      <SafeAreaView style={styles.root}>
        <Header title="Batch" onBack={() => router.back()} />
        <View style={styles.center}>
          <ActivityIndicator color={Colors.brand} />
        </View>
      </SafeAreaView>
    );
  }

  const currentIdx = stageIndex(batch.current_stage);
  const finished = batch.current_stage === "finished_goods";

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <Header
        title={batch.lot_number}
        subtitle={`${batch.material} · ${batch.grade}`}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Hero / specs */}
        <View style={styles.hero}>
          <View style={styles.heroRow}>
            <View style={styles.heroCell}>
              <Text style={styles.heroLabel}>QUANTITY</Text>
              <Text style={styles.heroValue}>{batch.quantity.toLocaleString()}</Text>
            </View>
            <View style={styles.heroCell}>
              <Text style={styles.heroLabel}>SIZE</Text>
              <Text style={styles.heroValue}>{batch.size}</Text>
            </View>
          </View>
          <View style={[styles.heroRow, { borderTopWidth: 1, borderTopColor: Colors.borderStrong }]}>
            <View style={styles.heroCell}>
              <Text style={styles.heroLabel}>STAGE</Text>
              <StageBadge stageKey={batch.current_stage} label={batch.current_stage_label} />
            </View>
            <View style={styles.heroCell}>
              <Text style={styles.heroLabel}>PROGRESS</Text>
              <Text style={styles.heroValue}>{currentIdx + 1}/8</Text>
            </View>
          </View>
        </View>

        {/* Timeline */}
        <Text style={styles.sectionTitle}>PRODUCTION TIMELINE</Text>
        <View style={styles.timeline}>
          {STAGES.map((s, i) => {
            const isCurrent = i === currentIdx;
            const isPast = i < currentIdx || finished;
            const entry = [...batch.history].reverse().find((h: any) => h.stage === s.key);
            return (
              <View key={s.key} style={styles.tlRow}>
                <View style={styles.tlNodeCol}>
                  <View
                    style={[
                      styles.tlNode,
                      isPast && !isCurrent && { backgroundColor: Colors.onSurface, borderColor: Colors.onSurface },
                      isCurrent && { backgroundColor: Colors.brand, borderColor: Colors.brand },
                    ]}
                  />
                  {i < STAGES.length - 1 ? (
                    <View
                      style={[
                        styles.tlLine,
                        (isPast || isCurrent) && { backgroundColor: Colors.onSurface },
                      ]}
                    />
                  ) : null}
                </View>
                <View style={styles.tlBody}>
                  <Text
                    style={[
                      styles.tlLabel,
                      isCurrent && { color: Colors.brand },
                      !isPast && !isCurrent && { color: Colors.muted },
                    ]}
                  >
                    {String(i + 1).padStart(2, "0")} · {s.label.toUpperCase()}
                  </Text>
                  {entry ? (
                    <View style={styles.tlMeta}>
                      <Text style={styles.tlMetaText}>
                        {new Date(entry.timestamp).toLocaleString()} · {entry.updated_by_name}
                      </Text>
                      {entry.notes ? <Text style={styles.tlNotes}>{`"${entry.notes}"`}</Text> : null}
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>

        {/* Activity log */}
        <Text style={styles.sectionTitle}>FULL LOG ({batch.history.length})</Text>
        <View style={styles.log}>
          {[...batch.history].reverse().map((h: any, idx: number) => (
            <View key={idx} style={styles.logRow}>
              <View style={[styles.logDot, { backgroundColor: stageColor(h.stage).bg }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.logStage}>{h.stage_label.toUpperCase()}</Text>
                <Text style={styles.logMeta}>
                  {h.updated_by_name} · {new Date(h.timestamp).toLocaleString()}
                </Text>
                {h.notes ? <Text style={styles.logNotes}>{h.notes}</Text> : null}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {!finished ? (
        <Pressable
          testID="open-update-stage-btn"
          onPress={() => {
            setSelectedStage(STAGES[Math.min(currentIdx + 1, STAGES.length - 1)].key);
            setModalOpen(true);
          }}
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
        >
          <Text style={styles.ctaText}>UPDATE STAGE ▸</Text>
        </Pressable>
      ) : (
        <View style={[styles.cta, { backgroundColor: Colors.success }]}>
          <Text style={styles.ctaText}>✓ FINISHED GOODS</Text>
        </View>
      )}

      <Modal
        visible={modalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>UPDATE STAGE</Text>
              <Pressable onPress={() => setModalOpen(false)} testID="close-stage-modal-btn">
                <Text style={styles.modalClose}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 280 }}>
              {STAGES.map((s) => {
                const sel = selectedStage === s.key;
                return (
                  <Pressable
                    key={s.key}
                    testID={`stage-option-${s.key}`}
                    onPress={() => setSelectedStage(s.key)}
                    style={[styles.stageOpt, sel && styles.stageOptSel]}
                  >
                    <Text style={[styles.stageOptText, sel && { color: Colors.onSurfaceInverse }]}>
                      {s.label.toUpperCase()}
                    </Text>
                    {sel ? <Text style={styles.stageCheck}>✓</Text> : null}
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.label}>NOTES (OPTIONAL)</Text>
            <TextInput
              testID="stage-notes-input"
              value={stageNotes}
              onChangeText={setStageNotes}
              placeholder="e.g. Batch processed, awaiting next stage"
              placeholderTextColor={Colors.muted}
              multiline
              style={styles.modalInput}
            />

            {modalErr ? (
              <Text style={{ color: Colors.error, marginTop: Spacing.sm }}>{modalErr}</Text>
            ) : null}

            <Pressable
              testID="confirm-update-stage-btn"
              onPress={submitStage}
              disabled={saving}
              style={({ pressed }) => [styles.modalCta, pressed && styles.ctaPressed]}
            >
              {saving ? (
                <ActivityIndicator color={Colors.onSurfaceInverse} />
              ) : (
                <Text style={styles.ctaText}>CONFIRM ▸</Text>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surface },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  hero: { borderBottomWidth: 2, borderBottomColor: Colors.borderStrong },
  heroRow: { flexDirection: "row" },
  heroCell: {
    flex: 1,
    padding: Spacing.lg,
    borderRightWidth: 1,
    borderRightColor: Colors.borderStrong,
    gap: 6,
  },
  heroLabel: { fontSize: 10, color: Colors.muted, letterSpacing: 1.5, ...Type.heading },
  heroValue: { fontSize: 22, color: Colors.onSurface, fontFamily: "Courier", ...Type.mono },
  sectionTitle: {
    fontSize: 12,
    color: Colors.onSurface,
    letterSpacing: 1.5,
    padding: Spacing.lg,
    paddingBottom: Spacing.sm,
    ...Type.heading,
  },
  timeline: { paddingHorizontal: Spacing.lg },
  tlRow: { flexDirection: "row", gap: Spacing.md },
  tlNodeCol: { width: 24, alignItems: "center" },
  tlNode: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderColor: Colors.borderStrong,
    backgroundColor: Colors.surface,
    marginTop: 4,
  },
  tlLine: { flex: 1, width: 2, backgroundColor: Colors.border, marginTop: 2, minHeight: 30 },
  tlBody: { flex: 1, paddingBottom: Spacing.lg },
  tlLabel: { fontSize: 13, color: Colors.onSurface, letterSpacing: 0.5, ...Type.heading },
  tlMeta: { marginTop: 4 },
  tlMetaText: { fontSize: 10, color: Colors.muted, fontFamily: "Courier" },
  tlNotes: { fontSize: 12, color: Colors.onSurfaceSecondary, marginTop: 4, fontStyle: "italic" },
  log: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg, gap: Spacing.md },
  logRow: {
    flexDirection: "row",
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    padding: Spacing.md,
  },
  logDot: { width: 12, height: 12, marginTop: 4 },
  logStage: { fontSize: 12, color: Colors.onSurface, ...Type.heading, letterSpacing: 1 },
  logMeta: { fontSize: 10, color: Colors.muted, fontFamily: "Courier", marginTop: 2 },
  logNotes: { fontSize: 12, color: Colors.onSurfaceSecondary, marginTop: 4 },
  cta: {
    position: "absolute",
    left: Spacing.lg,
    right: Spacing.lg,
    bottom: Spacing.lg,
    backgroundColor: Colors.onSurface,
    paddingVertical: Spacing.lg + 4,
    alignItems: "center",
  },
  ctaPressed: { backgroundColor: Colors.brand },
  ctaText: { color: Colors.onSurfaceInverse, fontSize: 15, letterSpacing: 2, ...Type.display },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderTopWidth: 2,
    borderTopColor: Colors.borderStrong,
    padding: Spacing.lg,
  },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md },
  modalTitle: { fontSize: 16, color: Colors.onSurface, letterSpacing: 1.5, ...Type.display },
  modalClose: { fontSize: 22, color: Colors.onSurface, paddingHorizontal: 8 },
  stageOpt: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stageOptSel: { backgroundColor: Colors.onSurface, borderColor: Colors.onSurface },
  stageOptText: { fontSize: 13, color: Colors.onSurface, letterSpacing: 1, ...Type.heading },
  stageCheck: { color: Colors.onSurfaceInverse, fontSize: 14, ...Type.display },
  label: {
    fontSize: 11,
    color: Colors.onSurface,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    letterSpacing: 1.5,
    ...Type.heading,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    minHeight: 60,
    textAlignVertical: "top",
    fontSize: 14,
    color: Colors.onSurface,
  },
  modalCta: {
    backgroundColor: Colors.onSurface,
    paddingVertical: Spacing.lg,
    alignItems: "center",
    marginTop: Spacing.md,
  },
});
