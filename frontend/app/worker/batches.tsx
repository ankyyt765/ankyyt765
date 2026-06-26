import { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { useAuth, apiFetch, WS_URL } from "@/src/lib/auth";
import { Colors, Spacing, Type, STAGES } from "@/src/lib/theme";
import { Header } from "@/src/components/Header";
import { BatchCard } from "@/src/components/BatchCard";

export default function BatchesScreen() {
  const { token, user } = useAuth();
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch("/batches", {}, token);
      setBatches(data);
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // WebSocket subscription for real-time refresh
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
        }
      } catch {}
    };
    return () => {
      ws.close();
    };
  }, [token, load]);

  const visible = filter ? batches.filter((b) => b.current_stage === filter) : batches;

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <Header
        title="Production"
        subtitle={`${user?.name?.toUpperCase()} · WORKER`}
        right={
          <View style={styles.liveBadge} testID="live-indicator">
            <View style={[styles.dot, { backgroundColor: live ? Colors.success : Colors.muted }]} />
            <Text style={styles.liveText}>{live ? "LIVE" : "OFF"}</Text>
          </View>
        }
      />

      <View style={styles.filterRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          <Chip label="ALL" active={filter === null} onPress={() => setFilter(null)} testID="chip-all" />
          {STAGES.map((s) => (
            <Chip
              key={s.key}
              label={s.short}
              active={filter === s.key}
              onPress={() => setFilter(s.key)}
              testID={`chip-${s.key}`}
            />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.brand} />
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.empty} testID="empty-state">
          <Image
            source={{ uri: "https://images.pexels.com/photos/17373000/pexels-photo-17373000.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" }}
            style={styles.emptyImg}
            contentFit="cover"
          />
          <Text style={styles.emptyTitle}>NO BATCHES</Text>
          <Text style={styles.emptyText}>
            {filter ? "No batches at this stage." : "Create the first production batch."}
          </Text>
          <Pressable
            testID="create-first-batch-btn"
            onPress={() => router.push("/worker/create")}
            style={styles.emptyCta}
          >
            <Text style={styles.emptyCtaText}>+ NEW BATCH</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BatchCard batch={item} onPress={() => router.push(`/batch/${item.id}`)} />
          )}
          refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={Colors.brand} />}
          contentContainerStyle={{ paddingBottom: 100 }}
          testID="batches-list"
        />
      )}
    </SafeAreaView>
  );
}

function Chip({
  label,
  active,
  onPress,
  testID,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surface },
  filterRow: {
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderStrong,
    backgroundColor: Colors.surface,
    justifyContent: "center",
  },
  chipScroll: {
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
  },
  chip: {
    height: 36,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
    flexShrink: 0,
  },
  chipActive: { backgroundColor: Colors.onSurface, borderColor: Colors.onSurface },
  chipText: { fontSize: 11, color: Colors.onSurface, letterSpacing: 1, ...Type.heading },
  chipTextActive: { color: Colors.onSurfaceInverse },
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
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: Spacing.xl, gap: Spacing.md },
  emptyImg: { width: 200, height: 140, marginBottom: Spacing.md },
  emptyTitle: { fontSize: 22, color: Colors.onSurface, letterSpacing: 1, ...Type.display },
  emptyText: { fontSize: 13, color: Colors.muted, textAlign: "center", fontFamily: "Courier" },
  emptyCta: {
    backgroundColor: Colors.onSurface,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    marginTop: Spacing.md,
  },
  emptyCtaText: { color: Colors.onSurfaceInverse, fontSize: 13, letterSpacing: 2, ...Type.display },
});
