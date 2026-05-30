import { MotiView } from "moti";
import { StyleSheet, Text, View } from "react-native";

import { palette, statusMeta, statusOrder } from "@/src/theme/palette";
import { JobStatus } from "@/src/types/database";

interface RepairStatusStepperProps {
  status: JobStatus;
}

export function RepairStatusStepper({ status }: RepairStatusStepperProps) {
  const activeIndex = statusOrder.indexOf(status);

  return (
    <View style={styles.row}>
      {statusOrder.map((step, index) => {
        const isCompleted = index < activeIndex;
        const isActive = step === status;
        const meta = statusMeta[step];

        return (
          <View key={step} style={styles.stepWrapper}>
            <View style={styles.dotContainer}>
              {isActive ? (
                <MotiView
                  // The pulsing halo is driven by Moti and restarts when the backend pushes a new job status,
                  // which gives the active repair phase an immediate visual heartbeat.
                  animate={{ opacity: 0, scale: 1.45 }}
                  from={{ opacity: 0.4, scale: 1 }}
                  style={[styles.halo, { backgroundColor: meta.color }]}
                  transition={{ duration: 1400, loop: true, type: "timing" }}
                />
              ) : null}
              <MotiView
                animate={{
                  opacity: isCompleted || isActive ? 1 : 0.35,
                  scale: isActive ? 1.12 : 1,
                }}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      isCompleted || isActive
                        ? meta.color
                        : "rgba(255,255,255,0.2)",
                  },
                ]}
                transition={{ type: "spring", damping: 16, stiffness: 180 }}
              />
            </View>
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {meta.label}
            </Text>
            {index < statusOrder.length - 1 ? (
              <View
                style={[
                  styles.line,
                  {
                    backgroundColor:
                      index < activeIndex
                        ? meta.color
                        : "rgba(255,255,255,0.14)",
                  },
                ]}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stepWrapper: {
    alignItems: "center",
    flex: 1,
    position: "relative",
  },
  dotContainer: {
    alignItems: "center",
    height: 24,
    justifyContent: "center",
    marginBottom: 8,
    width: 24,
  },
  halo: {
    borderRadius: 999,
    height: 24,
    position: "absolute",
    width: 24,
  },
  dot: {
    borderRadius: 999,
    height: 14,
    width: 14,
  },
  label: {
    color: palette.muted,
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },
  activeLabel: {
    color: palette.text,
  },
  line: {
    height: 2,
    left: "58%",
    position: "absolute",
    top: 10,
    width: "84%",
  },
});
