import { Redirect, Stack } from "expo-router";

import { useAuthStore } from "@/src/state/auth-store";

export default function AuthLayout() {
  const { isBootstrapped, profile } = useAuthStore();

  if (isBootstrapped && profile) {
    return (
      <Redirect
        href={profile.role === "admin" ? "/(admin)/(tabs)" : "/(client)/(tabs)"}
      />
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
