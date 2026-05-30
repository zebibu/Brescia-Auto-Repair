import { AnimatePresence, MotiView } from "moti";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { palette } from "@/src/theme/palette";
import { QuoteBundle } from "@/src/types/database";
import { formatCurrency } from "@/src/utils/format";

interface QuoteResponseSheetProps {
  visible: boolean;
  quote: QuoteBundle | null;
  isSubmitting: boolean;
  onClose: () => void;
  onApprove: () => void;
  onRefuse: () => void;
}

export function QuoteResponseSheet({
  visible,
  quote,
  isSubmitting,
  onClose,
  onApprove,
  onRefuse,
}: QuoteResponseSheetProps) {
  return (
    <Modal animationType="none" transparent visible={visible}>
      <AnimatePresence>
        {visible && quote ? (
          <View style={styles.overlay}>
            <Pressable onPress={onClose} style={StyleSheet.absoluteFill} />
            <MotiView
              animate={{ opacity: 1, translateY: 0 }}
              from={{ opacity: 0, translateY: 280 }}
              style={styles.sheet}
              transition={{ type: "spring", damping: 18, stiffness: 160 }}
            >
              <Text style={styles.title}>{quote.description}</Text>
              <Text style={styles.subtitle}>
                {quote.vehicle.model} · {quote.vehicle.license_plate}
              </Text>
              <Text style={styles.price}>{formatCurrency(quote.price)}</Text>
              <View style={styles.buttonRow}>
                <AnimatedScaleButton
                  disabled={isSubmitting}
                  loading={isSubmitting}
                  onPress={onApprove}
                  title="Accept"
                  variant="secondary"
                />
                <AnimatedScaleButton
                  disabled={isSubmitting}
                  onPress={onRefuse}
                  title="Refuse"
                  variant="ghost"
                />
              </View>
            </MotiView>
          </View>
        ) : null}
      </AnimatePresence>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: palette.overlay,
    flex: 1,
    justifyContent: "flex-end",
    padding: 18,
  },
  sheet: {
    backgroundColor: "#132738",
    borderColor: palette.border,
    borderRadius: 30,
    borderWidth: 1,
    gap: 12,
    padding: 22,
  },
  title: {
    color: palette.text,
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
  },
  subtitle: {
    color: palette.muted,
    fontSize: 14,
  },
  price: {
    color: palette.accent,
    fontSize: 32,
    fontWeight: "800",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
});
