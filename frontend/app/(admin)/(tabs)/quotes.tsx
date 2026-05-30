import { MotiView } from "moti";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { Screen } from "@/src/components/ui/Screen";
import { useAdminWorkspace } from "@/src/hooks/use-garage-data";
import { palette } from "@/src/theme/palette";
import { formatCurrency } from "@/src/utils/format";

export default function AdminQuotesScreen() {
  const { data, isLoading } = useAdminWorkspace();

  return (
    <Screen scroll>
      <Text style={styles.title}>Quote ledger</Text>
      <Text style={styles.subtitle}>
        A single review surface for every appended service line, keeping
        approvals, refusals, and recovered revenue visible at a glance.
      </Text>

      {isLoading || !data ? (
        <ActivityIndicator color={palette.accent} size="large" />
      ) : (
        data.jobs.flatMap((job, index) =>
          job.quotes.map((quote, quoteIndex) => (
            <MotiView
              animate={{ opacity: 1, translateY: 0 }}
              from={{ opacity: 0, translateY: 22 }}
              key={quote.id}
              transition={{
                delay: (index + quoteIndex) * 40,
                type: "timing",
                duration: 320,
              }}
              style={styles.quoteCard}
            >
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.description}>{quote.description}</Text>
                  <Text style={styles.meta}>
                    {job.client.full_name} · {job.vehicle.model} ·{" "}
                    {quote.status}
                  </Text>
                </View>
                <Text style={styles.price}>{formatCurrency(quote.price)}</Text>
              </View>
            </MotiView>
          )),
        )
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
    marginBottom: 16,
  },
  quoteCard: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 14,
    padding: 18,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  description: {
    color: palette.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
  },
  meta: {
    color: palette.muted,
    fontSize: 13,
  },
  price: {
    color: palette.accent,
    fontSize: 17,
    fontWeight: "700",
  },
});
