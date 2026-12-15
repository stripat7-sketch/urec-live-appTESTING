import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { workoutColors as c } from "@/components/workout/palette";

const LEVELS = ["New to the gym", "Some experience", "Experienced"];

export default function OnboardingExperience() {
  const router = useRouter();
  const { goal } = useLocalSearchParams<{ goal: string }>();
  const [level, setLevel] = useState<string | null>(null);

  const next = () => {
    router.push({
      pathname: "/onboarding/about-you",
      params: { goal: goal ?? "", level: level ?? "" },
    });
  };

  return (
    <View style={styles.page}>
      <Text style={styles.step}>Step 2 of 3</Text>
      <Text accessibilityRole="header" style={styles.title}>
        How experienced are you?
      </Text>
      {LEVELS.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="radio"
          accessibilityState={{ selected: level === option }}
          style={[styles.option, level === option && styles.selected]}
          onPress={() => setLevel(option)}
        >
          <Text style={styles.optionText}>{option}</Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        style={styles.back}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>Back</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        disabled={!level}
        style={[styles.next, !level && styles.disabled]}
        onPress={next}
      >
        <Text style={styles.nextText}>Next</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 24, gap: 12, backgroundColor: c.canvas },
  step: { fontSize: 13, fontWeight: "600", color: c.muted },
  title: { fontSize: 26, fontWeight: "800", color: c.forest, marginBottom: 8 },
  option: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.paper,
  },
  selected: { borderColor: c.green, backgroundColor: c.pale },
  optionText: { fontSize: 16, color: c.forest },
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
