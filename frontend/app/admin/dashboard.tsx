import { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useAuth, apiFetch, WS_URL } from "@/src/lib/auth";
import { Colors, Spacing, Type, stageColor } from "@/src/lib/theme";
import { Header } from "@/src/components/Header";

export default function AdminDashboard() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const liveDot = useSharedValue(1);

  useEffect(() => {
    liveDot.value = withRepeat(
      withSequence(withTiming(0.3, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
      true
    );
  }, [liveDot]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: liveDot.value }));

  const load = useCallback(async () => {
    try {
      const data = await apiFetch("/dashboard/stats", {}, token);
      setStats(data);
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!token) return;
    const ws = new WebSocket(`${WS_URL}?token=${token}`);
    wsRef.current = ws;
    ws.onopen = () => setLive(true);
    ws.onclose = () => setLive(false);
    ws.onerror = () => setLive(false);
    ws.onmessage = (ev) => {
      try {
        const m = JSON.parse(ev.data);
        if (m.type === "batch_created" || m.type === "stage_updated") {
          load();
          setLastUpdate(new Date().toLocaleTimeString());
        }
      } catch {}
    };
    return () => {
      ws.close();
    };
  }, [token, load]);

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <Header
        title="Dashboard"
        subtitle={`${user?.name?.toUpperCase()} · ADMIN`}
        right={
          <View style={styles.liveBadge} testID="admin-live-indicator">
            <Animated.View
              style={[styles.dot, { backgroundColor: live ? Colors.success : Colors.muted }, dotStyle]}
            />
            <Text style={styles.liveText}>{live ? "LIVE" : "OFF"}</Text>
          </View>
        }
      />

      {loading || !stats ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.brand} />
        </View>
      ) : (
        <ScrollView
          refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={Colors.brand} />}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* Top metric grid */}
          <View style={styles.metricGrid}>
            <Metric label="TOTAL BATCHES" value={stats.total_batches} accent={Colors.onSurface} testID="metric-total" />
            <Metric
              label="IN PROGRESS"
              value={stats.in_progress}
              accent={Colors.brand}
              testID="metric-in-progress"
            />
          </View>
          <View style={styles.metricGrid}>
            <Metric label="FINISHED" value={stats.finished} accent={Colors.success} testID="metric-finished" />
            <Metric label="QTY DONE" value={stats.qty_finished} accent={Colors.onSurface} testID="metric-qty-finished" />
          </View>

          {/* Stage breakdown */}
          <Text style={styles.sectionTitle}>BY STAGE</Text>
          <View style={styles.stageGrid}>
            {stats.by_stage.map((s: any) => {
              const c = stageColor(s.stage);
              return (
                <View key={s.stage} style={styles.stageRow} testID={`stage-row-${s.stage}`}>
                  <View style={[styles.stageBlock, { backgroundColor: c.bg }]}>
                    <Text style={[styles.stageBlockText, { color: c.fg }]} numberOfLines={1}>
                      {s.label.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.stageCount}>{s.count}</Text>
                </View>
              );
            })}
          </View>

          {/* Live feed */}
          <View style={styles.feedHeader}>
            <Text style={styles.sectionTitle}>LIVE FEED</Text>
            {lastUpdate ? (
              <Text style={styles.feedTime}>LAST · {lastUpdate}</Text>
            ) : null}
          </View>
          <View style={styles.feed} testID="live-feed">
            {stats.recent.length === 0 ? (
              <Text style={styles.empty}>No activity yet.</Text>
            ) : (
              stats.recent.map((r: any, i: number) => {
                const c = stageColor(r.entry.stage);
                return (
                  <View key={i} style={styles.feedRow}>
                    <View style={[styles.feedDot, { backgroundColor: c.bg }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.feedTitle} numberOfLines={1}>
                        {r.lot_number} → {r.entry.stage_label.toUpperCase()}
                      </Text>
                      <Text style={styles.feedMeta} numberOfLines={1}>
                        {r.material} · {r.entry.updated_by_name} · {new Date(r.entry.timestamp).toLocaleTimeString()}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function Metric({
  label,
  value,
  accent,
  testID,
}: {
  label: string;
  value: number;
  accent: string;
  testID?: string;
}) {
  return (
    <View style={styles.metricCard} testID={testID}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricValue, { color: accent }]}>{value.toLocaleString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surface },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dot: { width: 8, height: 8 },
  liveText: { fontSize: 10, letterSpacing: 1, ...Type.heading },
  metricGrid: { flexDirection: "row" },
  metricCard: {
    flex: 1,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    marginRight: -1,
    marginBottom: -1,
    gap: Spacing.sm,
    minHeight: 110,
    justifyContent: "space-between",
  },
  metricLabel: { fontSize: 10, color: Colors.muted, letterSpacing: 1.5, ...Type.heading },
  metricValue: { fontSize: 40, fontFamily: "Courier", letterSpacing: -1, ...Type.mono },
  sectionTitle: {
    fontSize: 12,
    color: Colors.onSurface,
    letterSpacing: 1.5,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.sm,
    ...Type.heading,
  },
  stageGrid: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  stageRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  stageBlock: { flex: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  stageBlockText: { fontSize: 12, letterSpacing: 1, ...Type.heading },
  stageCount: {
    width: 60,
    textAlign: "center",
    fontSize: 18,
    color: Colors.onSurface,
    fontFamily: "Courier",
    borderLeftWidth: 1,
    borderLeftColor: Colors.borderStrong,
    paddingVertical: Spacing.md,
    ...Type.mono,
  },
  feedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingRight: Spacing.lg,
  },
  feedTime: {
    fontSize: 10,
    color: Colors.muted,
    fontFamily: "Courier",
    paddingTop: Spacing.xl,
    letterSpacing: 1,
  },
  feed: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  feedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.borderStrong,
    backgroundColor: Colors.surfaceSecondary,
  },
  feedDot: { width: 10, height: 10 },
  feedTitle: { fontSize: 13, color: Colors.onSurface, ...Type.heading, letterSpacing: 0.5 },
  feedMeta: { fontSize: 10, color: Colors.muted, fontFamily: "Courier", marginTop: 2 },
  empty: { color: Colors.muted, fontFamily: "Courier", padding: Spacing.lg },
});
