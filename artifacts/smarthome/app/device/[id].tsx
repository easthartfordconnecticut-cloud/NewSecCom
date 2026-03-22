import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { BrandBadge } from "@/components/DeviceCard";
import { useDevices } from "@/context/DevicesContext";

const P = Colors.palette;

export default function DeviceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { devices, toggleDevice, setBrightness, setColorTemp } = useDevices();

  const device = devices.find((d) => d.id === id);

  if (!device) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <Text style={styles.notFound}>Device not found</Text>
      </View>
    );
  }

  const isOn = device.isOn;
  const isOffline = !device.isOnline;

  const typeIconMap: Record<string, string> = {
    light: "lightbulb-outline",
    switch: "toggle-switch",
    plug: "power-plug",
    camera: "cctv",
    thermostat: "thermometer",
    lock: "lock",
    fan: "fan",
    sensor: "motion-sensor",
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={
          isOn && !isOffline
            ? [P.navyMid, P.navy]
            : [P.navyDark, P.navy]
        }
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Feather name="chevron-down" size={24} color={P.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Device</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Device icon + name */}
        <View style={styles.deviceHero}>
          <View
            style={[
              styles.heroIconBg,
              {
                backgroundColor: isOffline
                  ? P.gray600 + "30"
                  : isOn
                    ? P.teal + "20"
                    : P.gray600 + "20",
                borderColor: isOffline
                  ? P.gray600 + "40"
                  : isOn
                    ? P.teal + "40"
                    : P.gray600 + "30",
              },
            ]}
          >
            <MaterialCommunityIcons
              name={typeIconMap[device.type] as any}
              size={48}
              color={isOffline ? P.gray600 : isOn ? P.teal : P.gray400}
            />
          </View>

          {isOn && !isOffline && (
            <View style={styles.heroGlow} />
          )}

          <Text style={styles.heroName}>{device.name}</Text>
          <View style={styles.heroMeta}>
            <BrandBadge brand={device.brand} />
            <Text style={styles.heroRoom}>
              {device.room.replace("_", " ")}
            </Text>
            {isOffline && (
              <View style={styles.offlineBadge}>
                <Text style={styles.offlineText}>Offline</Text>
              </View>
            )}
          </View>
        </View>

        {/* Main toggle */}
        {!isOffline && (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              toggleDevice(device.id);
            }}
            style={[
              styles.mainToggle,
              isOn && styles.mainToggleOn,
            ]}
          >
            <LinearGradient
              colors={isOn ? [P.teal, P.blueGlow] : [P.navyLight, P.gray800]}
              style={styles.mainToggleGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons
                name={isOn ? "power" : "power-outline"}
                size={28}
                color={isOn ? P.white : P.gray400}
              />
              <Text style={[styles.mainToggleText, isOn && { color: P.white }]}>
                {isOn ? "Turn Off" : "Turn On"}
              </Text>
            </LinearGradient>
          </Pressable>
        )}

        {/* Brightness slider (lights only) */}
        {device.type === "light" && isOn && !isOffline && (
          <View style={styles.controlCard}>
            <View style={styles.controlHeader}>
              <Feather name="sun" size={18} color={P.amber} />
              <Text style={styles.controlLabel}>Brightness</Text>
              <Text style={styles.controlValue}>{device.brightness ?? 100}%</Text>
            </View>
            <SliderRow
              value={device.brightness ?? 100}
              min={5}
              max={100}
              color={P.amber}
              onChange={(v) => setBrightness(device.id, v)}
            />
            <View style={styles.presetRow}>
              {[25, 50, 75, 100].map((pct) => (
                <Pressable
                  key={pct}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setBrightness(device.id, pct);
                  }}
                  style={[
                    styles.preset,
                    device.brightness === pct && styles.presetActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      device.brightness === pct && styles.presetTextActive,
                    ]}
                  >
                    {pct}%
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Color temp (lights only) */}
        {device.type === "light" && isOn && !isOffline && (
          <View style={styles.controlCard}>
            <View style={styles.controlHeader}>
              <Feather name="thermometer" size={18} color={P.blue} />
              <Text style={styles.controlLabel}>Color Temperature</Text>
              <Text style={styles.controlValue}>
                {device.colorTemp ?? 4000}K
              </Text>
            </View>
            <SliderRow
              value={device.colorTemp ?? 4000}
              min={2700}
              max={6500}
              color={P.blue}
              onChange={(v) => setColorTemp(device.id, v)}
            />
            <View style={styles.presetRow}>
              {[
                { label: "Warm", val: 2700 },
                { label: "Neutral", val: 4000 },
                { label: "Cool", val: 6500 },
              ].map((t) => (
                <Pressable
                  key={t.val}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setColorTemp(device.id, t.val);
                  }}
                  style={[
                    styles.preset,
                    Math.abs((device.colorTemp ?? 4000) - t.val) < 100 &&
                      styles.presetActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      Math.abs((device.colorTemp ?? 4000) - t.val) < 100 &&
                        styles.presetTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Device info */}
        <View style={styles.controlCard}>
          <Text style={[styles.controlLabel, { marginBottom: 12 }]}>
            Device Info
          </Text>
          <InfoRow label="Type" value={device.type} />
          <InfoRow label="Brand" value={device.brand === "wyze" ? "Wyze" : "GEENI"} />
          <InfoRow label="Room" value={device.room.replace("_", " ")} />
          <InfoRow label="Status" value={isOffline ? "Offline" : isOn ? "On" : "Off"} />
          {device.batteryLevel !== undefined && (
            <InfoRow label="Battery" value={`${device.batteryLevel}%`} />
          )}
          <InfoRow
            label="Last Updated"
            value={new Date(device.lastUpdated).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function SliderRow({
  value,
  min,
  max,
  color,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  color: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;

  const steps = 5;
  const stepSize = (max - min) / (steps - 1);

  return (
    <View style={styles.sliderTrack}>
      <View
        style={[
          styles.sliderFill,
          { width: `${pct}%` as any, backgroundColor: color },
        ]}
      />
      <View style={styles.sliderKnob} />
      {/* Tappable step markers */}
      <View style={StyleSheet.absoluteFill}>
        {Array.from({ length: steps }).map((_, i) => {
          const stepVal = Math.round(min + i * stepSize);
          const stepPct = (i / (steps - 1)) * 100;
          return (
            <Pressable
              key={i}
              onPress={() => {
                Haptics.selectionAsync();
                onChange(stepVal);
              }}
              style={[
                styles.sliderStep,
                { left: `${stepPct}%` as any },
              ]}
              hitSlop={16}
            />
          );
        })}
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: P.navy,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: P.navyLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: P.gray600 + "50",
  },
  headerTitle: {
    color: P.gray400,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  deviceHero: {
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  heroIconBg: {
    width: 100,
    height: 100,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  heroGlow: {
    position: "absolute",
    top: 0,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: P.teal + "15",
    shadowColor: P.teal,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
  },
  heroName: {
    color: P.white,
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  heroMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heroRoom: {
    color: P.gray400,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textTransform: "capitalize",
  },
  offlineBadge: {
    backgroundColor: P.red + "22",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  offlineText: {
    color: P.red,
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  mainToggle: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: P.gray600 + "50",
  },
  mainToggleOn: {
    borderColor: P.teal + "50",
    shadowColor: P.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  mainToggleGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 20,
  },
  mainToggleText: {
    color: P.gray400,
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  controlCard: {
    backgroundColor: P.navyLight,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  controlHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  controlLabel: {
    color: P.gray200,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  controlValue: {
    color: P.white,
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  sliderTrack: {
    height: 6,
    backgroundColor: P.gray700,
    borderRadius: 3,
    marginBottom: 16,
    overflow: "visible",
    justifyContent: "center",
  },
  sliderFill: {
    height: 6,
    borderRadius: 3,
  },
  sliderKnob: {
    position: "absolute",
    right: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: P.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sliderStep: {
    position: "absolute",
    width: 4,
    height: 4,
    top: 1,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
  },
  preset: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: P.gray800,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  presetActive: {
    backgroundColor: P.teal + "18",
    borderColor: P.teal + "50",
  },
  presetText: {
    color: P.gray400,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  presetTextActive: {
    color: P.teal,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: P.gray600 + "30",
  },
  infoLabel: {
    color: P.gray400,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  infoValue: {
    color: P.white,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    textTransform: "capitalize",
  },
  notFound: {
    color: P.gray400,
    fontSize: 18,
    textAlign: "center",
    marginTop: 100,
    fontFamily: "Inter_400Regular",
  },
});
