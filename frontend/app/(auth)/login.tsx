import { router } from "expo-router";
import { MotiView } from "moti";
import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";

import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { Screen } from "@/src/components/ui/Screen";
import { isDemoMode } from "@/src/lib/env";
import { authService } from "@/src/services/auth-service";
import { useAuthStore } from "@/src/state/auth-store";
import { palette } from "@/src/theme/palette";

const demoCredentials = {
  client: { email: "client@garage.app", password: "demo-password" },
  admin: { email: "admin@garage.app", password: "demo-password" },
};

export default function LoginScreen() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const [email, setEmail] = useState(demoCredentials.client.email);
  const [password, setPassword] = useState(demoCredentials.client.password);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignIn() {
    try {
      setIsSubmitting(true);
      const session = await authService.signIn(email.trim(), password);
      setAuth(session);
      router.replace(
        session.profile.role === "admin"
          ? "/(admin)/(tabs)"
          : "/(client)/(tabs)",
      );
    } catch (error) {
      Alert.alert(
        "Sign in failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Screen scroll>
      <MotiView
        from={{ opacity: 0, translateY: 18 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 500 }}
      >
        <Text style={styles.eyebrow}>
          Garage operations with live repair intelligence
        </Text>
        <Text style={styles.title}>
          Role-aware garage management, tuned for the bay floor and the customer
          lounge.
        </Text>
        <Text style={styles.subtitle}>
          Sign in once, then Expo Router switches the entire experience to the
          client tracker or the admin control board based on the profile role.
        </Text>
      </MotiView>

      <MotiView
        from={{ opacity: 0, translateY: 28 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 500, delay: 120 }}
        style={styles.panel}
      >
        <View style={styles.modeRow}>
          <Text style={styles.panelTitle}>Secure access</Text>
          <View style={styles.modePill}>
            <Text style={styles.modeText}>
              {isDemoMode ? "Demo Mode" : "Live Supabase"}
            </Text>
          </View>
        </View>

        {isDemoMode ? (
          <View style={styles.demoRow}>
            <AnimatedScaleButton
              title="Use Client Demo"
              variant="secondary"
              onPress={() => {
                setEmail(demoCredentials.client.email);
                setPassword(demoCredentials.client.password);
              }}
            />
            <AnimatedScaleButton
              title="Use Admin Demo"
              variant="ghost"
              onPress={() => {
                setEmail(demoCredentials.admin.email);
                setPassword(demoCredentials.admin.password);
              }}
            />
          </View>
        ) : null}

        <Text style={styles.label}>Email</Text>
        <TextInput
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="admin@garage.app"
          placeholderTextColor={palette.muted}
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          placeholder="••••••••"
          placeholderTextColor={palette.muted}
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <AnimatedScaleButton
          disabled={isSubmitting}
          loading={isSubmitting}
          onPress={handleSignIn}
          title="Enter workspace"
        />
      </MotiView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    color: palette.accent,
    fontFamily: "SpaceMono",
    fontSize: 12,
    marginBottom: 14,
    textTransform: "uppercase",
  },
  title: {
    color: palette.text,
    fontSize: 34,
    fontWeight: "700",
    lineHeight: 42,
    marginBottom: 12,
  },
  subtitle: {
    color: palette.muted,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 28,
  },
  panel: {
    backgroundColor: "rgba(19, 39, 56, 0.9)",
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 12,
    padding: 22,
  },
  modeRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  panelTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: "700",
  },
  modePill: {
    backgroundColor: "rgba(246, 179, 76, 0.14)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  modeText: {
    color: palette.accent,
    fontSize: 12,
    fontWeight: "700",
  },
  demoRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 8,
  },
  label: {
    color: palette.text,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: palette.border,
    borderRadius: 18,
    borderWidth: 1,
    color: palette.text,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
});
