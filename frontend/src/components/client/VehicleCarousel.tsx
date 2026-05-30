import { MotiView } from "moti";
import { ScrollView, StyleSheet, Text } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";

import { AnimatedScaleButton } from "@/src/components/ui/AnimatedScaleButton";
import { palette } from "@/src/theme/palette";
import { Vehicle } from "@/src/types/database";
import { formatVehicleLabel } from "@/src/utils/format";

interface VehicleCarouselProps {
  vehicles: Vehicle[];
  onRemove: (vehicleId: string) => void;
}

export function VehicleCarousel({ vehicles, onRemove }: VehicleCarouselProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
    >
      {vehicles.map((vehicle, index) => (
        <MotiView
          animate={{ opacity: 1, translateX: 0 }}
          from={{ opacity: 0, translateX: 32 }}
          key={vehicle.id}
          transition={{ delay: index * 80, type: "timing", duration: 360 }}
        >
          <Animated.View
            // Reanimated layout springs keep card insertion and removal feeling attached to the list,
            // so vehicle changes read as structural updates rather than abrupt re-renders.
            layout={LinearTransition.springify().damping(18).stiffness(140)}
            style={styles.card}
          >
            <Text style={styles.vehicleLabel}>
              {formatVehicleLabel(vehicle.type, vehicle.model, vehicle.year)}
            </Text>
            <Text style={styles.plate}>{vehicle.license_plate}</Text>
            <AnimatedScaleButton
              compact
              onPress={() => onRemove(vehicle.id)}
              title="Remove"
              variant="ghost"
            />
          </Animated.View>
        </MotiView>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginHorizontal: -4,
  },
  card: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    marginHorizontal: 4,
    padding: 20,
    width: 280,
  },
  vehicleLabel: {
    color: palette.text,
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 26,
    marginBottom: 8,
  },
  plate: {
    color: palette.muted,
    fontSize: 14,
    marginBottom: 18,
  },
});
