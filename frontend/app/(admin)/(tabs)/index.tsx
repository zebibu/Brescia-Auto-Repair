import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";

import { MetricCard } from "@/src/components/admin/MetricCard";
import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { Screen } from "@/src/components/ui/Screen";
import { useAdminWorkspace } from "@/src/hooks/use-garage-data";
import { useRealtimeGarageSync } from "@/src/hooks/use-realtime-garage-sync";
import { authService } from "@/src/services/auth-service";
import { palette } from "@/src/theme/palette";

export default function AdminHomeScreen() {
  const { data, isLoading } = useAdminWorkspace();

  useRealtimeGarageSync(true);

  async function handleSignOut() {
    try {
      await authService.signOut();
    } catch (error) {
      Alert.alert(
        "Sign out failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  return (
    <Screen scroll>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>Admin command deck</Text>
          <Text style={styles.title}>
            Run the floor from a single live board.
          </Text>
        </View>
        <AnimatedScaleButton
          compact
          title="Sign out"
          variant="ghost"
          onPress={handleSignOut}
        />
      </View>

      {isLoading || !data ? (
        <ActivityIndicator color={palette.accent} size="large" />
      ) : (
        <View style={styles.metricGrid}>
          <MetricCard
            index={0}
            label="Revenue tracked"
            tone="accent"
            value={data.metrics.revenue}
          />
          <MetricCard
            index={1}
            label="Cars in shop"
            tone="success"
            value={data.metrics.carsInShop}
          />
          <MetricCard
            index={2}
            label="Pending approvals"
            tone="warning"
            value={data.metrics.pendingApprovals}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    marginBottom: 18,
  },
  eyebrow: {
    color: palette.accent,
    fontFamily: "SpaceMono",
    fontSize: 12,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  title: {
    color: palette.text,
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 36,
  },
  metricGrid: {
    gap: 14,
  },
});
