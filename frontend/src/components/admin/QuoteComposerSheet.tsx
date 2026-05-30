import { AnimatePresence, MotiView } from "moti";
import { useEffect, useState } from "react";
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { palette } from "@/src/theme/palette";
import { JobCardBundle } from "@/src/types/database";

interface QuoteComposerSheetProps {
  visible: boolean;
  job: JobCardBundle | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (description: string, price: number) => void;
}

export function QuoteComposerSheet({
  visible,
  job,
  isSubmitting,
  onClose,
  onSubmit,
}: QuoteComposerSheetProps) {
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");

  useEffect(() => {
    if (visible) {
      setDescription("");
      setPrice("");
    }
  }, [visible]);

  return (
    <Modal animationType="none" transparent visible={visible}>
      <AnimatePresence>
        {visible && job ? (
          <View style={styles.overlay}>
            <Pressable onPress={onClose} style={StyleSheet.absoluteFill} />
            <MotiView
              animate={{ opacity: 1, translateY: 0 }}
              from={{ opacity: 0, translateY: 300 }}
              style={styles.sheet}
              transition={{ type: "spring", damping: 18, stiffness: 160 }}
            >
              <Text style={styles.title}>
                Append quote to {job.vehicle.model}
              </Text>
              <TextInput
                placeholder="Service description"
                placeholderTextColor={palette.muted}
                style={styles.input}
                value={description}
                onChangeText={setDescription}
              />
              <TextInput
                keyboardType="decimal-pad"
                placeholder="Price"
                placeholderTextColor={palette.muted}
                style={styles.input}
                value={price}
                onChangeText={setPrice}
              />
              <View style={styles.row}>
                <AnimatedScaleButton
                  disabled={isSubmitting}
                  onPress={onClose}
                  title="Cancel"
                  variant="ghost"
                />
                <AnimatedScaleButton
                  loading={isSubmitting}
                  onPress={() => onSubmit(description.trim(), Number(price))}
                  title="Save quote"
                  variant="secondary"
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
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: palette.border,
    borderRadius: 18,
    borderWidth: 1,
    color: palette.text,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
});
