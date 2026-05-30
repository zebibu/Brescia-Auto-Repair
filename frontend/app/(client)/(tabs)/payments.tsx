import { useStripe } from "@stripe/stripe-react-native";
import { MotiView } from "moti";
import { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";

import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { Screen } from "@/src/components/ui/Screen";
import {
    useClientWorkspace,
    useSettleReadyJob,
} from "@/src/hooks/use-garage-data";
import { env, isDemoMode } from "@/src/lib/env";
import { paymentService } from "@/src/services/payment-service";
import { useAuthStore } from "@/src/state/auth-store";
import { palette } from "@/src/theme/palette";
import { JobCardBundle } from "@/src/types/database";
import { formatCurrency, formatVehicleLabel } from "@/src/utils/format";

export default function ClientPaymentsScreen() {
  const profile = useAuthStore((state) => state.profile);
  const { data, isLoading } = useClientWorkspace(profile?.id);
  const settleReadyJob = useSettleReadyJob(profile?.id);
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  const payableJobs = (data?.jobs ?? []).filter(
    (job) => job.status === "ready" || job.status === "completed",
  );

  async function handleCheckout(job: JobCardBundle) {
    try {
      setActiveJobId(job.id);
      const paymentSheet = await paymentService.createPaymentSheet(job.id);

      if (
        !isDemoMode &&
        env.stripePublishableKey &&
        paymentSheet.mode === "live" &&
        paymentSheet.clientSecret
      ) {
        const initResult = await initPaymentSheet({
          customerEphemeralKeySecret: paymentSheet.ephemeralKeySecret,
          customerId: paymentSheet.customerId,
          merchantDisplayName: "Garage Mobile",
          paymentIntentClientSecret: paymentSheet.clientSecret,
          defaultBillingDetails: {
            name: profile?.full_name,
            email: profile?.email,
          },
        });

        if (initResult.error) {
          throw new Error(initResult.error.message);
        }

        const presentResult = await presentPaymentSheet();

        if (presentResult.error) {
          throw new Error(presentResult.error.message);
        }
      }

      await settleReadyJob.mutateAsync(job.id);
    } catch (error) {
      Alert.alert(
        "Checkout failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setActiveJobId(null);
    }
  }

  return (
    <Screen scroll>
      <Text style={styles.title}>Payments</Text>
      <Text style={styles.subtitle}>
        Ready jobs transition straight into an animated checkout state. In live
        mode the card flow hands off to the Stripe payment sheet; in demo mode
        it settles locally.
      </Text>

      {isLoading ? (
        <ActivityIndicator color={palette.accent} size="large" />
      ) : (
        payableJobs.map((job, index) => (
          <MotiView
            animate={{ opacity: 1, scale: 1, translateY: 0 }}
            from={{ opacity: 0, scale: 0.98, translateY: 22 }}
            key={job.id}
            transition={{ delay: index * 70, type: "timing", duration: 340 }}
            style={styles.paymentCard}
          >
            <View style={styles.cardRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.vehicleLabel}>
                  {formatVehicleLabel(
                    job.vehicle.type,
                    job.vehicle.model,
                    job.vehicle.year,
                  )}
                </Text>
                <Text style={styles.vehicleMeta}>
                  {job.vehicle.license_plate}
                </Text>
              </View>
              <Text style={styles.total}>{formatCurrency(job.total_cost)}</Text>
            </View>
            <AnimatedScaleButton
              disabled={job.status === "completed"}
              loading={activeJobId === job.id || settleReadyJob.isPending}
              onPress={() => handleCheckout(job)}
              title={job.status === "completed" ? "Paid" : "Pay now"}
            />
          </MotiView>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: palette.text,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 10,
  },
  subtitle: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 18,
  },
  paymentCard: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 26,
    borderWidth: 1,
    gap: 16,
    marginBottom: 16,
    padding: 20,
  },
  cardRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  vehicleLabel: {
    color: palette.text,
    fontSize: 17,
    fontWeight: "700",
  },
  vehicleMeta: {
    color: palette.muted,
    fontSize: 13,
    marginTop: 4,
  },
  total: {
    color: palette.success,
    fontSize: 20,
    fontWeight: "800",
  },
});
