import { MotiView } from "moti";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";

import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { palette, statusMeta, statusOrder } from "@/src/theme/palette";
import { JobCardBundle } from "@/src/types/database";
import { formatCurrency } from "@/src/utils/format";

interface JobKanbanBoardProps {
  jobs: JobCardBundle[];
  onAdvance: (job: JobCardBundle) => void;
  onOpenQuote: (job: JobCardBundle) => void;
}

export function JobKanbanBoard({
  jobs,
  onAdvance,
  onOpenQuote,
}: JobKanbanBoardProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {statusOrder.map((status, statusIndex) => {
        const columnJobs = jobs.filter((job) => job.status === status);
        const meta = statusMeta[status];

        return (
          <View key={status} style={styles.column}>
            <Text style={[styles.columnTitle, { color: meta.color }]}>
              {meta.label}
            </Text>
            {columnJobs.map((job, cardIndex) => (
              <MotiView
                animate={{ opacity: 1, translateY: 0 }}
                from={{ opacity: 0, translateY: 24 }}
                key={job.id}
                transition={{
                  delay: (statusIndex + cardIndex) * 50,
                  type: "timing",
                  duration: 320,
                }}
              >
                <Animated.View
                  layout={LinearTransition.springify()
                    .damping(18)
                    .stiffness(150)}
                  style={styles.jobCard}
                >
                  <Text style={styles.cardTitle}>{job.vehicle.model}</Text>
                  <Text style={styles.cardMeta}>{job.client.full_name}</Text>
                  <Text style={styles.cardMeta}>
                    {job.vehicle.license_plate}
                  </Text>
                  <Text style={styles.cost}>
                    {formatCurrency(job.total_cost)}
                  </Text>
                  <View style={styles.buttonGroup}>
                    {status !== "completed" ? (
                      <AnimatedScaleButton
                        compact
                        onPress={() => onAdvance(job)}
                        title="Advance"
                        variant="secondary"
                      />
                    ) : null}
                    <AnimatedScaleButton
                      compact
                      onPress={() => onOpenQuote(job)}
                      title="Add quote"
                      variant="ghost"
                    />
                  </View>
                </Animated.View>
              </MotiView>
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: {
    marginRight: 16,
    width: 280,
  },
  columnTitle: {
    fontFamily: "SpaceMono",
    fontSize: 13,
    marginBottom: 12,
    textTransform: "uppercase",
  },
  jobCard: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
    padding: 18,
  },
  cardTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: "700",
  },
  cardMeta: {
    color: palette.muted,
    fontSize: 13,
  },
  cost: {
    color: palette.accent,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 8,
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
});
