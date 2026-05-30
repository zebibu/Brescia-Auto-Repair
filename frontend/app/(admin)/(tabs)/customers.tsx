import { MotiView } from "moti";
import { startTransition, useDeferredValue, useMemo, useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { Screen } from "@/src/components/ui/Screen";
import { useAdminWorkspace } from "@/src/hooks/use-garage-data";
import { palette, statusMeta } from "@/src/theme/palette";
import { formatVehicleLabel } from "@/src/utils/format";

export default function AdminCustomersScreen() {
  const { data, isLoading } = useAdminWorkspace();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const filteredCustomers = useMemo(() => {
    if (!data) {
      return [];
    }

    const query = deferredSearch.trim().toLowerCase();

    if (!query) {
      return data.customers;
    }

    return data.customers.filter((customer) => {
      if (
        customer.full_name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query)
      ) {
        return true;
      }

      return customer.vehicles.some(
        (vehicle) =>
          vehicle.model.toLowerCase().includes(query) ||
          vehicle.license_plate.toLowerCase().includes(query),
      );
    });
  }, [data, deferredSearch]);

  return (
    <Screen scroll>
      <Text style={styles.title}>Customer directory</Text>
      <Text style={styles.subtitle}>
        Search input is deferred so list transitions stay smooth while profile
        and vehicle cards filter in motion.
      </Text>
      <TextInput
        autoCapitalize="none"
        placeholder="Search by customer, email, model, or plate"
        placeholderTextColor={palette.muted}
        style={styles.search}
        value={search}
        onChangeText={(value) => startTransition(() => setSearch(value))}
      />

      {isLoading ? (
        <ActivityIndicator color={palette.accent} size="large" />
      ) : (
        filteredCustomers.map((customer, index) => (
          <MotiView
            animate={{ opacity: 1, translateY: 0 }}
            from={{ opacity: 0, translateY: 22 }}
            key={customer.id}
            transition={{ delay: index * 60, type: "timing", duration: 320 }}
            style={styles.card}
          >
            <Text style={styles.name}>{customer.full_name}</Text>
            <Text style={styles.meta}>
              {customer.email} · {customer.phone}
            </Text>
            {customer.vehicles.map((vehicle) => (
              <View key={vehicle.id} style={styles.vehicleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vehicleTitle}>
                    {formatVehicleLabel(
                      vehicle.type,
                      vehicle.model,
                      vehicle.year,
                    )}
                  </Text>
                  <Text style={styles.vehiclePlate}>
                    {vehicle.license_plate}
                  </Text>
                </View>
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: `${statusMeta[vehicle.activeJob?.status ?? "completed"].color}1A`,
                    },
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {vehicle.activeJob
                      ? statusMeta[vehicle.activeJob.status].label
                      : "No active job"}
                  </Text>
                </View>
              </View>
            ))}
          </MotiView>
        ))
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
  search: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: palette.border,
    borderRadius: 18,
    borderWidth: 1,
    color: palette.text,
    fontSize: 15,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  card: {
    backgroundColor: "rgba(19, 39, 56, 0.92)",
    borderColor: palette.border,
    borderRadius: 26,
    borderWidth: 1,
    gap: 12,
    marginBottom: 16,
    padding: 20,
  },
  name: {
    color: palette.text,
    fontSize: 20,
    fontWeight: "700",
  },
  meta: {
    color: palette.muted,
    fontSize: 13,
    marginBottom: 8,
  },
  vehicleRow: {
    alignItems: "center",
    borderTopColor: palette.border,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 12,
    paddingTop: 12,
  },
  vehicleTitle: {
    color: palette.text,
    fontSize: 15,
    fontWeight: "600",
  },
  vehiclePlate: {
    color: palette.muted,
    fontSize: 12,
    marginTop: 3,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  badgeText: {
    color: palette.text,
    fontSize: 11,
    fontWeight: "700",
  },
});
