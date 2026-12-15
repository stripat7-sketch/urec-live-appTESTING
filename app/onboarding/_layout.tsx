import { Stack } from "expo-router";

export default function OnboardingLayout() {
  // No swipe-back: members move forward with the buttons, so they can't skip a step by accident
  return (
    <Stack screenOptions={{ headerShown: false, gestureEnabled: false }} />
  );
}
