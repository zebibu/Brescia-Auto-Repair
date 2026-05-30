import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { VehicleCarousel } from "@/src/components/client/VehicleCarousel";
import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { Screen } from "@/src/components/ui/Screen";
import {
    useClientWorkspace,
    useCreateVehicle,
    useRemoveVehicle,
} from "@/src/hooks/use-garage-data";
import { useAuthStore } from "@/src/state/auth-store";
import { palette } from "@/src/theme/palette";

const emptyVehicle = {
  type: "SUV",
  model: "",
  year: "2024",
  license_plate: "",
};

export default function ClientVehiclesScreen() {
  const profile = useAuthStore((state) => state.profile);
  const { data, isLoading } = useClientWorkspace(profile?.id);
  const createVehicle = useCreateVehicle(profile?.id);
  const removeVehicle = useRemoveVehicle(profile?.id);
  const [vehicleForm, setVehicleForm] = useState(emptyVehicle);

  async function handleCreateVehicle() {
    try {
      await createVehicle.mutateAsync({
        type: vehicleForm.type,
        model: vehicleForm.model.trim(),
        year: Number(vehicleForm.year),
        license_plate: vehicleForm.license_plate.trim(),
      });
      setVehicleForm(emptyVehicle);
    } catch (error) {
      Alert.alert(
        "Vehicle could not be added",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  async function handleRemoveVehicle(vehicleId: string) {
    try {
      await removeVehicle.mutateAsync(vehicleId);
    } catch (error) {
      Alert.alert(
        "Vehicle could not be removed",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  return (
    <Screen scroll>
      <Text style={styles.title}>Vehicle roster</Text>
      <Text style={styles.subtitle}>
        New vehicles enter with a spring layout transition so the service list
        feels physically connected to each account change.
      </Text>

      {isLoading ? (
        <ActivityIndicator color={palette.accent} size="large" />
      ) : (
        <VehicleCarousel
          vehicles={data?.vehicles ?? []}
          onRemove={handleRemoveVehicle}
        />
      )}

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>Add another vehicle</Text>
        <TextInput
          placeholder="Type"
          placeholderTextColor={palette.muted}
          style={styles.input}
          value={vehicleForm.type}
          onChangeText={(value) =>
            setVehicleForm((current) => ({ ...current, type: value }))
          }
        />
        <TextInput
          placeholder="Model"
          placeholderTextColor={palette.muted}
          style={styles.input}
          value={vehicleForm.model}
          onChangeText={(value) =>
            setVehicleForm((current) => ({ ...current, model: value }))
          }
        />
        <View style={styles.row}>
          <TextInput
            keyboardType="number-pad"
            placeholder="Year"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.rowInput]}
            value={vehicleForm.year}
            onChangeText={(value) =>
              setVehicleForm((current) => ({ ...current, year: value }))
            }
          />
          <TextInput
            autoCapitalize="characters"
            placeholder="License plate"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.rowInput]}
            value={vehicleForm.license_plate}
            onChangeText={(value) =>
              setVehicleForm((current) => ({
                ...current,
                license_plate: value,
              }))
            }
          />
        </View>
        <AnimatedScaleButton
          loading={createVehicle.isPending}
          onPress={handleCreateVehicle}
          title="Add vehicle"
        />
      </View>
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
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 12,
    marginTop: 22,
    padding: 20,
  },
  formTitle: {
    color: palette.text,
    fontSize: 19,
    fontWeight: "700",
    marginBottom: 4,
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
    gap: 12,
  },
  rowInput: {
    flex: 1,
  },
});
