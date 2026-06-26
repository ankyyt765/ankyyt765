import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuth } from "@/src/lib/auth";
import { Colors, Spacing, Type } from "@/src/lib/theme";
import { Header } from "@/src/components/Header";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <Header title="Profile" subtitle="ACCOUNT" />
      <View style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.label}>NAME</Text>
          <Text style={styles.value}>{user?.name}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>EMAIL</Text>
          <Text style={styles.valueMono}>{user?.email}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>ROLE</Text>
          <Text style={styles.value}>{user?.role.toUpperCase()}</Text>
        </View>

        <Pressable
          testID="logout-btn"
          onPress={handleLogout}
          style={({ pressed }) => [styles.cta, pressed && { backgroundColor: Colors.error }]}
        >
          <Text style={styles.ctaText}>SIGN OUT ▸</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surface },
  body: { padding: Spacing.lg, gap: Spacing.md },
  card: { borderWidth: 1, borderColor: Colors.borderStrong, padding: Spacing.lg },
  label: { fontSize: 10, color: Colors.muted, letterSpacing: 1.5, marginBottom: 6, ...Type.heading },
  value: { fontSize: 18, color: Colors.onSurface, ...Type.heading },
  valueMono: { fontSize: 16, color: Colors.onSurface, fontFamily: "Courier" },
  cta: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.onSurface,
    paddingVertical: Spacing.lg,
    alignItems: "center",
  },
  ctaText: { color: Colors.onSurfaceInverse, fontSize: 14, letterSpacing: 2, ...Type.display },
});
