import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { workoutColors as c } from "@/components/workout/palette";

const GOALS = [
  "Build strength",
  "Lose weight",
  "Improve fitness",
  "Stay consistent",
];

export default function OnboardingGoals() {
  const router = useRouter();
  const [goal, setGoal] = useState<string | null>(null);

  return (
    <View style={styles.page}>
      <Text style={styles.step}>Step 1 of 2</Text>
      <Text accessibilityRole="header" style={styles.title}>
        What is your main goal?
      </Text>
      {GOALS.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="radio"
          accessibilityState={{ selected: goal === option }}
          style={[styles.option, goal === option && styles.selected]}
          onPress={() => setGoal(option)}
        >
          <Text style={styles.optionText}>{option}</Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        disabled={!goal}
        style={[styles.next, !goal && styles.disabled]}
        onPress={() =>
          router.push({
            pathname: "/onboarding/experience",
            params: { goal: goal ?? "" },
          })
        }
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
  next: {
    marginTop: "auto",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    backgroundColor: c.green,
  },
  disabled: { opacity: 0.4 },
  nextText: { fontSize: 16, fontWeight: "700", color: c.paper },
});
