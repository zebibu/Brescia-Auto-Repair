import { useMemo, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";

import { JobKanbanBoard } from "@/src/components/admin/JobKanbanBoard";
import { QuoteComposerSheet } from "@/src/components/admin/QuoteComposerSheet";
import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { Screen } from "@/src/components/ui/Screen";
import {
    useAdminWorkspace,
    useCreateJobCard,
    useCreateQuote,
    useUpdateJobStatus,
} from "@/src/hooks/use-garage-data";
import { palette, statusOrder } from "@/src/theme/palette";
import { JobCardBundle } from "@/src/types/database";
import { formatVehicleLabel } from "@/src/utils/format";

function getNextStatus(currentStatus: JobCardBundle["status"]) {
  const currentIndex = statusOrder.indexOf(currentStatus);
  return statusOrder[Math.min(currentIndex + 1, statusOrder.length - 1)];
}

export default function AdminJobsScreen() {
  const { data, isLoading } = useAdminWorkspace();
  const createJobCard = useCreateJobCard();
  const updateJobStatus = useUpdateJobStatus();
  const createQuote = useCreateQuote();
  const [selectedJob, setSelectedJob] = useState<JobCardBundle | null>(null);

  const idleVehicles = useMemo(() => {
    if (!data) {
      return [];
    }

    return data.customers.flatMap((customer) =>
      customer.vehicles
        .filter((vehicle) => !vehicle.activeJob)
        .map((vehicle) => ({ vehicle, customer })),
    );
  }, [data]);

  async function handleCreateJob(vehicleId: string) {
    try {
      await createJobCard.mutateAsync(vehicleId);
    } catch (error) {
      Alert.alert(
        "Job card creation failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  async function handleAdvance(job: JobCardBundle) {
    try {
      await updateJobStatus.mutateAsync({
        jobCardId: job.id,
        status: getNextStatus(job.status),
      });
    } catch (error) {
      Alert.alert(
        "Status update failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  async function handleCreateQuote(description: string, price: number) {
    if (!selectedJob) {
      return;
    }

    try {
      await createQuote.mutateAsync({
        jobCardId: selectedJob.id,
        description,
        price,
      });
      setSelectedJob(null);
    } catch (error) {
      Alert.alert(
        "Quote could not be created",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  return (
    <Screen scroll>
      <Text style={styles.title}>Job control</Text>
      <Text style={styles.subtitle}>
        Open new tickets for idle vehicles, then move cards through each repair
        stage in real time from the same board.
      </Text>

      {isLoading || !data ? (
        <ActivityIndicator color={palette.accent} size="large" />
      ) : (
        <>
          <View style={styles.quickCreateCard}>
            <Text style={styles.quickCreateTitle}>Open a new ticket</Text>
            {idleVehicles.map(({ vehicle, customer }) => (
              <View key={vehicle.id} style={styles.quickCreateRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.quickCreateVehicle}>
                    {formatVehicleLabel(
                      vehicle.type,
                      vehicle.model,
                      vehicle.year,
                    )}
                  </Text>
                  <Text style={styles.quickCreateMeta}>
                    {customer.full_name} · {vehicle.license_plate}
                  </Text>
                </View>
                <AnimatedScaleButton
                  compact
                  loading={createJobCard.isPending}
                  onPress={() => handleCreateJob(vehicle.id)}
                  title="Create"
                  variant="secondary"
                />
              </View>
            ))}
          </View>

          <JobKanbanBoard
            jobs={data.jobs}
            onAdvance={handleAdvance}
            onOpenQuote={setSelectedJob}
          />
        </>
      )}

      <QuoteComposerSheet
        isSubmitting={createQuote.isPending}
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onSubmit={handleCreateQuote}
        visible={Boolean(selectedJob)}
      />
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
    marginBottom: 16,
  },
  quickCreateCard: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 26,
    borderWidth: 1,
    gap: 14,
    marginBottom: 18,
    padding: 20,
  },
  quickCreateTitle: {
    color: palette.text,
    fontSize: 19,
    fontWeight: "700",
  },
  quickCreateRow: {
    alignItems: "center",
    borderTopColor: palette.border,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 12,
    paddingTop: 14,
  },
  quickCreateVehicle: {
    color: palette.text,
    fontSize: 15,
    fontWeight: "600",
  },
  quickCreateMeta: {
    color: palette.muted,
    fontSize: 12,
    marginTop: 4,
  },
});
