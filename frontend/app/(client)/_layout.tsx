import { Redirect, Stack } from "expo-router";

import { useAuthStore } from "@/src/state/auth-store";

export default function ClientLayout() {
  const { isBootstrapped, profile } = useAuthStore();

  if (!isBootstrapped) {
    return null;
  }

  if (!profile) {
    return <Redirect href="/(auth)/login" />;
  }

  if (profile.role !== "client") {
    return <Redirect href="/(admin)/(tabs)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
