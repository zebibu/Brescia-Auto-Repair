import { MotiView } from "moti";
import { StyleSheet, Text } from "react-native";

import { palette } from "@/src/theme/palette";
import { formatCurrency } from "@/src/utils/format";

interface MetricCardProps {
  index: number;
  label: string;
  value: number;
  tone: "accent" | "success" | "warning";
}

const toneMap = {
  accent: palette.accent,
  success: palette.success,
  warning: palette.warning,
} as const;

export function MetricCard({ index, label, value, tone }: MetricCardProps) {
  const displayValue = label.toLowerCase().includes("revenue")
    ? formatCurrency(value)
    : String(value);

  return (
    <MotiView
      animate={{ opacity: 1, translateY: 0 }}
      from={{ opacity: 0, translateY: 28 }}
      style={styles.card}
      transition={{ delay: index * 120, type: "timing", duration: 360 }}
    >
      <Text style={[styles.label, { color: toneMap[tone] }]}>{label}</Text>
      <Text style={styles.value}>{displayValue}</Text>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    padding: 20,
  },
  label: {
    fontFamily: "SpaceMono",
    fontSize: 12,
    marginBottom: 14,
    textTransform: "uppercase",
  },
  value: {
    color: palette.text,
    fontSize: 32,
    fontWeight: "800",
  },
});
