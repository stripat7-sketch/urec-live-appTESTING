import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { workoutColors as c } from "@/components/workout/palette";
import { useAuth } from "@/contexts/AuthContext";
import {
  GENDERS,
  saveMeasurements,
  validateMeasurements,
} from "@/services/bodyMeasurements";
// Turns what was typed into a number, or null when the box is empty
function toNumber(text: string): number | null {
  const trimmed = text.trim().replace(",", ".");
  return trimmed === "" ? null : Number(trimmed);
}

export default function OnboardingAboutYou() {
  const router = useRouter();
  const { user } = useAuth();
  const { goal, level } = useLocalSearchParams<{
    goal: string;
    level: string;
  }>();
  const [gender, setGender] = useState<string | null>(null);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const finish = async () => {
    const heightCm = toNumber(height);
    const weightKg = toNumber(weight);
    const ageYears = toNumber(age);
    const answers = { heightCm, weightKg, gender, ageYears };

    // Check everything before saving anything
    const measurementError = validateMeasurements(answers);
    if (measurementError) {
      setError(measurementError);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      // Everything from this page goes where Profile > Body measurements reads it
      if (user && Object.values(answers).some((value) => value != null))
        await saveMeasurements(user.username, answers);
      // Next lesson: send the goal and level to the backend through a function in services/
      console.log("Onboarding answers", { goal, level });
      router.replace("/(tabs)");
    } catch {
      setError("Couldn't save your details. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.step}>Step 3 of 3</Text>
        <Text accessibilityRole="header" style={styles.title}>
          About you
        </Text>
        <Text style={styles.hint}>
          All optional. This helps estimate things like calories burned.
        </Text>

        <Text style={styles.label}>Gender</Text>
        <View style={styles.chips}>
          {GENDERS.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected: gender === option }}
              style={[styles.chip, gender === option && styles.selected]}
              onPress={() => setGender(option)}
            >
              <Text style={styles.chipText}>{option}</Text>
            </Pressable>
          ))}
        </View>

        <Field
          label="Height"
          unit="cm"
          value={height}
          onChange={setHeight}
          placeholder="e.g. 175"
        />
        <Field
          label="Weight"
          unit="kg"
          value={weight}
          onChange={setWeight}
          placeholder="e.g. 70"
        />
        <Field
          label="Age"
          unit="years"
          value={age}
          onChange={setAge}
          placeholder="e.g. 21"
          whole
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <Pressable
          accessibilityRole="button"
          style={styles.back}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={saving}
          style={[styles.next, saving && styles.disabled]}
          onPress={finish}
        >
          <Text style={styles.nextText}>{saving ? "Saving…" : "Finish"}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// One labelled number box with its unit on the right
function Field({
  label,
  unit,
  value,
  onChange,
  placeholder,
  whole,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  whole?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel={`${label} in ${unit}`}
          style={styles.input}
          value={value}
          onChangeText={onChange}
          keyboardType={whole ? "number-pad" : "decimal-pad"}
          placeholder={placeholder}
          placeholderTextColor={c.muted}
        />
        <Text style={styles.unit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.canvas },
  content: { flexGrow: 1, padding: 24, gap: 12 },
  step: { fontSize: 13, fontWeight: "600", color: c.muted },
  title: { fontSize: 26, fontWeight: "800", color: c.forest },
  hint: { fontSize: 14, color: c.muted, marginBottom: 8 },
  label: { fontSize: 14, fontWeight: "700", color: c.forest },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.paper,
  },
  selected: { borderColor: c.green, backgroundColor: c.pale },
  chipText: { fontSize: 15, color: c.forest },
  field: { gap: 6 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.paper,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, color: c.forest },
  unit: { fontSize: 15, color: c.muted },
  error: { fontSize: 14, color: "#AD2C2C" },
  back: { marginTop: "auto", alignItems: "center", padding: 12 },
  backText: { fontSize: 15, fontWeight: "600", color: c.green },
  next: {
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    backgroundColor: c.green,
  },
  disabled: { opacity: 0.4 },
  nextText: { fontSize: 16, fontWeight: "700", color: c.paper },
});
