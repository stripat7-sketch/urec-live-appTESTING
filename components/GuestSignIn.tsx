import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { workoutColors as colors } from "@/components/workout/palette";

export default function GuestSignIn({ title, description, embedded = false }: { title: string; description: string; embedded?: boolean }) {
  const card = (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <Link href="/login" style={styles.link}>Sign in or create an account</Link>
    </View>
  );
  return embedded ? card : <View style={styles.page}>{card}</View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas, padding: 20 },
  card: { backgroundColor: colors.paper, padding: 20, gap: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.line },
  title: { color: colors.forest, fontSize: 24, fontWeight: "700" },
  description: { color: colors.muted, fontSize: 16 },
  link: { color: colors.green, fontSize: 16, fontWeight: "700", paddingVertical: 12 },
});
