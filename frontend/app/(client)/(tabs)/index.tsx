import { MotiView } from "moti";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";

import { RepairStatusStepper } from "@/src/components/client/RepairStatusStepper";
import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { Screen } from "@/src/components/ui/Screen";
import { useClientWorkspace } from "@/src/hooks/use-garage-data";
import { useRealtimeGarageSync } from "@/src/hooks/use-realtime-garage-sync";
import { authService } from "@/src/services/auth-service";
import { useAuthStore } from "@/src/state/auth-store";
import { palette } from "@/src/theme/palette";
import { formatCurrency, formatVehicleLabel } from "@/src/utils/format";

export default function ClientHomeScreen() {
  const profile = useAuthStore((state) => state.profile);
  const { data, isLoading } = useClientWorkspace(profile?.id);

  useRealtimeGarageSync(Boolean(profile?.id));

  const activeJobs = (data?.jobs ?? []).filter(
    (job) => job.status !== "completed",
  );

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
          <Text style={styles.eyebrow}>Client live tracker</Text>
          <Text style={styles.title}>
            Welcome back, {profile?.full_name?.split(" ")[0] ?? "Driver"}.
          </Text>
        </View>
        <AnimatedScaleButton
          compact
          title="Sign out"
          variant="ghost"
          onPress={handleSignOut}
        />
      </View>

      {isLoading ? (
        <ActivityIndicator color={palette.accent} size="large" />
      ) : (
        <>
          <View style={styles.heroCard}>
            <Text style={styles.heroLabel}>Vehicles in service</Text>
            <Text style={styles.heroValue}>{activeJobs.length}</Text>
            <Text style={styles.heroHint}>
              Real-time listeners keep this timeline aligned with admin updates
              from the shop floor.
            </Text>
          </View>

          {activeJobs.map((job, index) => (
            <MotiView
              animate={{ opacity: 1, translateY: 0 }}
              from={{ opacity: 0, translateY: 24 }}
              key={job.id}
              transition={{ delay: index * 80, type: "timing", duration: 380 }}
              style={styles.jobCard}
            >
              <View style={styles.jobHeader}>
                <View>
                  <Text style={styles.jobVehicle}>
                    {formatVehicleLabel(
                      job.vehicle.type,
                      job.vehicle.model,
                      job.vehicle.year,
                    )}
                  </Text>
                  <Text style={styles.jobPlate}>
                    {job.vehicle.license_plate}
                  </Text>
                </View>
                <Text style={styles.jobTotal}>
                  {formatCurrency(job.total_cost)}
                </Text>
              </View>
              <RepairStatusStepper status={job.status} />
              <Text style={styles.quoteHint}>
                {job.quotes.length} service item
                {job.quotes.length === 1 ? "" : "s"} on this ticket.
              </Text>
            </MotiView>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    marginBottom: 20,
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
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 34,
  },
  heroCard: {
    backgroundColor: "rgba(246,179,76,0.12)",
    borderColor: "rgba(246,179,76,0.2)",
    borderRadius: 30,
    borderWidth: 1,
    marginBottom: 18,
    padding: 22,
  },
  heroLabel: {
    color: palette.accent,
    fontFamily: "SpaceMono",
    fontSize: 12,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  heroValue: {
    color: palette.text,
    fontSize: 48,
    fontWeight: "800",
    marginBottom: 8,
  },
  heroHint: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 22,
  },
  jobCard: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 26,
    borderWidth: 1,
    gap: 16,
    marginBottom: 16,
    padding: 20,
  },
  jobHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  jobVehicle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: "700",
  },
  jobPlate: {
    color: palette.muted,
    fontSize: 13,
    marginTop: 4,
  },
  jobTotal: {
    color: palette.success,
    fontSize: 18,
    fontWeight: "700",
  },
  quoteHint: {
    color: palette.muted,
    fontSize: 13,
  },
});
