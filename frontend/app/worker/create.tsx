import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAuth, apiFetch } from "@/src/lib/auth";
import { Colors, Spacing, Type } from "@/src/lib/theme";
import { Header } from "@/src/components/Header";

export default function CreateBatchScreen() {
  const { token } = useAuth();
  const [lot, setLot] = useState(`LOT-${Date.now().toString().slice(-6)}`);
  const [material, setMaterial] = useState("");
  const [grade, setGrade] = useState("");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!lot || !material || !grade || !size || !qty) {
      setError("All fields except notes are required");
      return;
    }
    const q = parseInt(qty, 10);
    if (isNaN(q) || q <= 0) {
      setError("Quantity must be a positive number");
      return;
    }
    setSaving(true);
    try {
      await apiFetch(
        "/batches",
        {
          method: "POST",
          body: JSON.stringify({
            lot_number: lot,
            material,
            grade,
            size,
            quantity: q,
            notes,
          }),
        },
        token
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      // Reset & navigate back
      setLot(`LOT-${Date.now().toString().slice(-6)}`);
      setMaterial("");
      setGrade("");
      setSize("");
      setQty("");
      setNotes("");
      router.replace("/worker/batches");
    } catch (e: any) {
      setError(e.message || "Failed to create batch");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <Header title="New Batch" subtitle="START PRODUCTION" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Field
            label="LOT NUMBER"
            value={lot}
            onChange={setLot}
            mono
            testID="create-lot-input"
          />
          <Field
            label="MATERIAL"
            value={material}
            onChange={setMaterial}
            placeholder="e.g. Stainless Steel"
            testID="create-material-input"
          />
          <Field
            label="GRADE"
            value={grade}
            onChange={setGrade}
            placeholder="e.g. 304, 8.8"
            mono
            testID="create-grade-input"
          />
          <Field
            label="SIZE"
            value={size}
            onChange={setSize}
            placeholder="e.g. M8x40"
            mono
            testID="create-size-input"
          />
          <Field
            label="QUANTITY"
            value={qty}
            onChange={setQty}
            placeholder="0"
            keyboard="number-pad"
            mono
            testID="create-qty-input"
          />
          <Field
            label="NOTES (OPTIONAL)"
            value={notes}
            onChange={setNotes}
            placeholder="Specs, customer..."
            multiline
            testID="create-notes-input"
          />

          {error ? (
            <View style={styles.errorBox} testID="create-error">
              <Text style={styles.errorText}>! {error}</Text>
            </View>
          ) : null}
        </ScrollView>

        <Pressable
          testID="create-submit-btn"
          onPress={handleSubmit}
          disabled={saving}
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
        >
          {saving ? (
            <ActivityIndicator color={Colors.onSurfaceInverse} />
          ) : (
            <Text style={styles.ctaText}>CREATE BATCH ▸</Text>
          )}
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  mono,
  keyboard,
  multiline,
  testID,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
  mono?: boolean;
  keyboard?: "default" | "number-pad" | "email-address";
  multiline?: boolean;
  testID?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: Spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Colors.muted}
        keyboardType={keyboard || "default"}
        multiline={multiline}
        autoCapitalize={mono ? "characters" : "sentences"}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          mono && styles.mono,
          multiline && { minHeight: 80, textAlignVertical: "top" },
          focused && styles.inputFocused,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surface },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  label: {
    fontSize: 11,
    color: Colors.onSurface,
    marginBottom: Spacing.sm,
    letterSpacing: 1.5,
    ...Type.heading,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 16,
    color: Colors.onSurface,
    backgroundColor: Colors.surface,
  },
  mono: { fontFamily: "Courier" },
  inputFocused: { borderWidth: 2, borderColor: Colors.borderStrong },
  errorBox: {
    borderWidth: 2,
    borderColor: Colors.error,
    backgroundColor: "#FEF2F2",
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  errorText: { color: Colors.error, fontSize: 13, ...Type.heading },
  cta: {
    backgroundColor: Colors.onSurface,
    paddingVertical: Spacing.lg + 4,
    alignItems: "center",
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  ctaPressed: { backgroundColor: Colors.brand },
  ctaText: { color: Colors.onSurfaceInverse, fontSize: 16, letterSpacing: 2, ...Type.display },
});
