import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { BrandBadge } from "@/components/DeviceCard";
import { Device, useDevices } from "@/context/DevicesContext";
import { router } from "expo-router";

const P = Colors.palette;

type FilterBrand = "all" | "wyze" | "geeni";
type FilterType = "all" | Device["type"];

export default function DevicesScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { devices, toggleDevice } = useDevices();
  const [brand, setBrand] = useState<FilterBrand>("all");
  const [type, setType] = useState<FilterType>("all");

  const filtered = devices.filter((d) => {
    if (brand !== "all" && d.brand !== brand) return false;
    if (type !== "all" && d.type !== type) return false;
    return true;
  });

  const typeOptions: { label: string; value: FilterType; icon: string }[] = [
    { label: "All", value: "all", icon: "apps" },
    { label: "Lights", value: "light", icon: "lightbulb-outline" },
    { label: "Switches", value: "switch", icon: "toggle-switch" },
    { label: "Plugs", value: "plug", icon: "power-plug" },
    { label: "Cameras", value: "camera", icon: "cctv" },
    { label: "Fans", value: "fan", icon: "fan" },
    { label: "Sensors", value: "sensor", icon: "motion-sensor" },
  ];

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>All Devices</Text>
        <Text style={styles.count}>{filtered.length} devices</Text>
      </View>

      {/* Brand filter */}
      <View style={styles.brandRow}>
        {(["all", "wyze", "geeni"] as FilterBrand[]).map((b) => (
          <Pressable
            key={b}
            onPress={() => {
              Haptics.selectionAsync();
              setBrand(b);
            }}
            style={[
              styles.brandChip,
              brand === b && {
                backgroundColor:
                  b === "wyze"
                    ? P.wyzeBlue + "22"
                    : b === "geeni"
                      ? P.geeniGreen + "22"
                      : P.teal + "22",
                borderColor:
                  b === "wyze"
                    ? P.wyzeBlue + "60"
                    : b === "geeni"
                      ? P.geeniGreen + "60"
                      : P.teal + "60",
              },
            ]}
          >
            <Text
              style={[
                styles.brandChipText,
                brand === b && {
                  color:
                    b === "wyze"
                      ? P.wyzeBlue
                      : b === "geeni"
                        ? P.geeniGreen
                        : P.teal,
                },
              ]}
            >
              {b === "all" ? "All" : b === "wyze" ? "Wyze" : "GEENI"}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Type filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.typeScroll}
      >
        {typeOptions.map((opt) => (
          <Pressable
            key={opt.value}
            onPress={() => {
              Haptics.selectionAsync();
              setType(opt.value);
            }}
            style={[
              styles.typeChip,
              type === opt.value && styles.typeChipActive,
            ]}
          >
            <MaterialCommunityIcons
              name={opt.icon as any}
              size={16}
              color={type === opt.value ? P.teal : P.gray400}
            />
            <Text
              style={[
                styles.typeChipText,
                type === opt.value && styles.typeChipTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="devices" size={48} color={P.gray600} />
            <Text style={styles.emptyText}>No devices match this filter</Text>
          </View>
        ) : (
          filtered.map((device) => (
            <DeviceRow key={device.id} device={device} onToggle={toggleDevice} />
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function DeviceRow({
  device,
  onToggle,
}: {
  device: Device;
  onToggle: (id: string) => void;
}) {
  const typeIconMap: Record<Device["type"], string> = {
    light: "lightbulb-outline",
    switch: "toggle-switch",
    plug: "power-plug",
    camera: "cctv",
    thermostat: "thermometer",
    lock: "lock",
    fan: "fan",
    sensor: "motion-sensor",
  };

  const isOn = device.isOn;
  const isOffline = !device.isOnline;

  return (
    <Pressable
      onPress={() => router.push({ pathname: "/device/[id]", params: { id: device.id } })}
      style={[styles.row, isOn && !isOffline && styles.rowActive]}
    >
      <View
        style={[
          styles.rowIconBg,
          {
            backgroundColor: isOffline
              ? P.gray600 + "30"
              : isOn
                ? P.teal + "20"
                : P.gray600 + "30",
          },
        ]}
      >
        <MaterialCommunityIcons
          name={typeIconMap[device.type] as any}
          size={22}
          color={isOffline ? P.gray600 : isOn ? P.teal : P.gray400}
        />
      </View>

      <View style={styles.rowMid}>
        <Text style={styles.rowName}>{device.name}</Text>
        <View style={styles.rowMeta}>
          <BrandBadge brand={device.brand} />
          <Text style={styles.rowRoom}>
            {device.room.replace("_", " ")}
          </Text>
          {device.type === "light" && device.brightness !== undefined && isOn && (
            <Text style={styles.rowDetail}>{device.brightness}%</Text>
          )}
        </View>
      </View>

      <View style={styles.rowRight}>
        {isOffline ? (
          <View style={styles.offlineDot} />
        ) : (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onToggle(device.id);
            }}
            style={[
              styles.toggleBtn,
              { backgroundColor: isOn ? P.teal : P.gray600 },
            ]}
            hitSlop={8}
          >
            <View
              style={[
                styles.toggleKnob,
                { alignSelf: isOn ? "flex-end" : "flex-start" },
              ]}
            />
          </Pressable>
        )}
        <Feather name="chevron-right" size={16} color={P.gray600} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: P.navy,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    color: P.white,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  count: {
    color: P.gray400,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  brandRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  brandChip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: P.navyLight,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  brandChipText: {
    color: P.gray400,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  typeScroll: {
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  typeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: P.navyLight,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  typeChipActive: {
    backgroundColor: P.teal + "18",
    borderColor: P.teal + "50",
  },
  typeChipText: {
    color: P.gray400,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  typeChipTextActive: {
    color: P.teal,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: P.navyLight,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  rowActive: {
    borderColor: P.teal + "30",
  },
  rowIconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  rowMid: {
    flex: 1,
    gap: 6,
  },
  rowName: {
    color: P.white,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  rowMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  rowRoom: {
    color: P.gray400,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textTransform: "capitalize",
  },
  rowDetail: {
    color: P.teal,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  toggleBtn: {
    width: 42,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  toggleKnob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: P.white,
  },
  offlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: P.red,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    color: P.gray400,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
});
