import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/src/lib/auth";
import { Colors, Spacing, Type } from "@/src/lib/theme";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [pwFocused, setPwFocused] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email and password required");
      return;
    }
    setError(null);
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const res = await login(email.trim(), password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Login failed");
      return;
    }
    router.replace("/");
  };

  const quickFill = (which: "admin" | "worker") => {
    if (which === "admin") {
      setEmail("admin@fasttrack.com");
      setPassword("admin123");
    } else {
      setEmail("worker@fasttrack.com");
      setPassword("worker123");
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandBlock}>
            <Text style={styles.brandMark}>■</Text>
            <Text style={styles.brand} testID="brand-title">FASTTRACK</Text>
            <Text style={styles.tagline}>RAW → FINISHED · FACTORY FLOOR OS</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>EMAIL</Text>
            <TextInput
              testID="login-email-input"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@factory.com"
              placeholderTextColor={Colors.muted}
              style={[styles.input, emailFocused && styles.inputFocused]}
            />

            <Text style={styles.label}>PASSWORD</Text>
            <TextInput
              testID="login-password-input"
              value={password}
              onChangeText={setPassword}
              onFocus={() => setPwFocused(true)}
              onBlur={() => setPwFocused(false)}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor={Colors.muted}
              style={[styles.input, pwFocused && styles.inputFocused]}
            />

            {error ? (
              <View style={styles.errorBox} testID="login-error">
                <Text style={styles.errorText}>! {error}</Text>
              </View>
            ) : null}

            <View style={styles.quickRow}>
              <Pressable
                testID="quick-admin-btn"
                onPress={() => quickFill("admin")}
                style={styles.quickBtn}
              >
                <Text style={styles.quickText}>USE ADMIN DEMO</Text>
              </Pressable>
              <Pressable
                testID="quick-worker-btn"
                onPress={() => quickFill("worker")}
                style={styles.quickBtn}
              >
                <Text style={styles.quickText}>USE WORKER DEMO</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>

        <Pressable
          testID="login-submit-button"
          onPress={handleLogin}
          disabled={loading}
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
        >
          {loading ? (
            <ActivityIndicator color={Colors.onSurfaceInverse} />
          ) : (
            <Text style={styles.ctaText}>SIGN IN ▸</Text>
          )}
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surface },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  brandBlock: { marginTop: Spacing.xxl, marginBottom: Spacing.xxxl },
  brandMark: { fontSize: 32, color: Colors.brand, marginBottom: Spacing.sm, ...Type.display },
  brand: { fontSize: 36, color: Colors.onSurface, ...Type.display },
  tagline: {
    fontSize: 11,
    color: Colors.muted,
    marginTop: Spacing.sm,
    fontFamily: "Courier",
    letterSpacing: 1,
  },
  form: { gap: Spacing.md },
  label: {
    fontSize: 11,
    color: Colors.onSurface,
    marginTop: Spacing.md,
    letterSpacing: 1.5,
    ...Type.heading,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    fontSize: 16,
    color: Colors.onSurface,
    fontFamily: "Courier",
    backgroundColor: Colors.surface,
  },
  inputFocused: { borderWidth: 2, borderColor: Colors.borderStrong },
  errorBox: {
    borderWidth: 2,
    borderColor: Colors.error,
    backgroundColor: "#FEF2F2",
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  errorText: { color: Colors.error, fontSize: 13, ...Type.heading },
  quickRow: { flexDirection: "row", gap: Spacing.sm, marginTop: Spacing.lg },
  quickBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    paddingVertical: Spacing.md,
    alignItems: "center",
    backgroundColor: Colors.surfaceSecondary,
  },
  quickText: { fontSize: 10, color: Colors.onSurface, letterSpacing: 1, ...Type.heading },
  cta: {
    backgroundColor: Colors.onSurface,
    paddingVertical: Spacing.lg + 4,
    alignItems: "center",
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  ctaPressed: { backgroundColor: Colors.brand },
  ctaText: { color: Colors.onSurfaceInverse, fontSize: 16, letterSpacing: 2, ...Type.display },
});
