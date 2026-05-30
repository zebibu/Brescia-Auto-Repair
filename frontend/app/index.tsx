import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { useAuthStore } from "@/src/state/auth-store";
import { palette } from "@/src/theme/palette";

export default function IndexScreen() {
  const { isBootstrapped, profile } = useAuthStore();

  if (!isBootstrapped) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color={palette.accent} size="large" />
      </View>
    );
  }

  if (!profile) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Redirect
      href={profile.role === "admin" ? "/(admin)/(tabs)" : "/(client)/(tabs)"}
    />
  );
}
