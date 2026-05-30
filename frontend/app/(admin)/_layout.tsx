import { Redirect, Stack } from "expo-router";

import { useAuthStore } from "@/src/state/auth-store";

export default function AdminLayout() {
  const { isBootstrapped, profile } = useAuthStore();

  if (!isBootstrapped) {
    return null;
  }

  if (!profile) {
    return <Redirect href="/(auth)/login" />;
  }

  if (profile.role !== "admin") {
    return <Redirect href="/(client)/(tabs)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
