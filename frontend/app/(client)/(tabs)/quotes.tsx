import { MotiView } from "moti";
import { useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { QuoteResponseSheet } from "@/src/components/client/QuoteResponseSheet";
import { Screen } from "@/src/components/ui/Screen";
import {
    useClientWorkspace,
    useRespondToQuote,
} from "@/src/hooks/use-garage-data";
import { useAuthStore } from "@/src/state/auth-store";
import { palette } from "@/src/theme/palette";
import { QuoteBundle } from "@/src/types/database";
import { formatCurrency } from "@/src/utils/format";

export default function ClientQuotesScreen() {
  const profile = useAuthStore((state) => state.profile);
  const { data, isLoading } = useClientWorkspace(profile?.id);
  const respondToQuote = useRespondToQuote(profile?.id);
  const [selectedQuote, setSelectedQuote] = useState<QuoteBundle | null>(null);

  const sortedQuotes = useMemo(
    () =>
      [...(data?.quotes ?? [])].sort((left, right) => {
        if (left.status === right.status) {
          return 0;
        }

        if (left.status === "pending") {
          return -1;
        }

        if (right.status === "pending") {
          return 1;
        }

        return left.status.localeCompare(right.status);
      }),
    [data?.quotes],
  );

  async function handleDecision(status: "approved" | "refused") {
    if (!selectedQuote) {
      return;
    }

    try {
      await respondToQuote.mutateAsync({ quoteId: selectedQuote.id, status });
      setSelectedQuote(null);
    } catch (error) {
      Alert.alert(
        "Quote update failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  return (
    <Screen scroll>
      <Text style={styles.title}>Service quotes</Text>
      <Text style={styles.subtitle}>
        Pending items open inside a slide-up decision sheet with spring-scale
        acceptance actions and haptic confirmation.
      </Text>

      {isLoading ? (
        <ActivityIndicator color={palette.accent} size="large" />
      ) : (
        sortedQuotes.map((quote, index) => (
          <MotiView
            animate={{ opacity: 1, translateY: 0 }}
            from={{ opacity: 0, translateY: 26 }}
            key={quote.id}
            transition={{ delay: index * 70, type: "timing", duration: 320 }}
          >
            <Pressable
              onPress={() => setSelectedQuote(quote)}
              style={styles.quoteCard}
            >
              <View style={styles.quoteHeader}>
                <Text style={styles.quoteDescription}>{quote.description}</Text>
                <Text style={styles.quotePrice}>
                  {formatCurrency(quote.price)}
                </Text>
              </View>
              <Text style={styles.quoteMeta}>
                {quote.vehicle.model} · {quote.vehicle.license_plate}
              </Text>
              <View
                style={[
                  styles.statusPill,
                  quote.status === "pending"
                    ? styles.pendingPill
                    : quote.status === "approved"
                      ? styles.approvedPill
                      : styles.refusedPill,
                ]}
              >
                <Text style={styles.statusText}>
                  {quote.status.toUpperCase()}
                </Text>
              </View>
            </Pressable>
          </MotiView>
        ))
      )}

      <QuoteResponseSheet
        isSubmitting={respondToQuote.isPending}
        onApprove={() => handleDecision("approved")}
        onClose={() => setSelectedQuote(null)}
        onRefuse={() => handleDecision("refused")}
        quote={selectedQuote}
        visible={Boolean(selectedQuote)}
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
    marginBottom: 18,
  },
  quoteCard: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    marginBottom: 14,
    padding: 18,
  },
  quoteHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  quoteDescription: {
    color: palette.text,
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    paddingRight: 12,
  },
  quotePrice: {
    color: palette.accent,
    fontSize: 18,
    fontWeight: "700",
  },
  quoteMeta: {
    color: palette.muted,
    fontSize: 13,
  },
  statusPill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  pendingPill: {
    backgroundColor: "rgba(255, 209, 102, 0.14)",
  },
  approvedPill: {
    backgroundColor: "rgba(88, 225, 193, 0.14)",
  },
  refusedPill: {
    backgroundColor: "rgba(255, 107, 107, 0.14)",
  },
  statusText: {
    color: palette.text,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
});
