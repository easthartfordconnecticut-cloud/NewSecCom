import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useAnimatedValue,
} from "react-native";
import Colors from "@/constants/colors";
import { Device } from "@/context/DevicesContext";

const P = Colors.palette;

interface Props {
  device: Device;
  onToggle: (id: string) => void;
}

function DeviceIcon({
  type,
  brand,
  color,
  size = 24,
}: {
  type: Device["type"];
  brand: Device["brand"];
  color: string;
  size?: number;
}) {
  const iconMap: Record<Device["type"], React.ReactNode> = {
    light: (
      <Ionicons name="bulb" size={size} color={color} />
    ),
    switch: (
      <MaterialCommunityIcons name="toggle-switch" size={size} color={color} />
    ),
    plug: (
      <MaterialCommunityIcons name="power-plug" size={size} color={color} />
    ),
    camera: (
      <Feather name="camera" size={size} color={color} />
    ),
    thermostat: (
      <MaterialCommunityIcons name="thermometer" size={size} color={color} />
    ),
    lock: (
      <Feather name="lock" size={size} color={color} />
    ),
    fan: (
      <MaterialCommunityIcons name="fan" size={size} color={color} />
    ),
    sensor: (
      <MaterialCommunityIcons name="motion-sensor" size={size} color={color} />
    ),
  };
  return <>{iconMap[type]}</>;
}

export function BrandBadge({ brand }: { brand: Device["brand"] }) {
  const isWyze = brand === "wyze";
  return (
    <View
      style={[
        styles.brandBadge,
        { backgroundColor: isWyze ? P.wyzeBlue + "33" : P.geeniGreen + "33" },
      ]}
    >
      <View
        style={[
          styles.brandDot,
          { backgroundColor: isWyze ? P.wyzeBlue : P.geeniGreen },
        ]}
      />
      <Text
        style={[
          styles.brandText,
          { color: isWyze ? P.wyzeBlue : P.geeniGreen },
        ]}
      >
        {isWyze ? "WYZE" : "GEENI"}
      </Text>
    </View>
  );
}

export default function DeviceCard({ device, onToggle }: Props) {
  const scale = useAnimatedValue(1);

  const handleToggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.94,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle(device.id);
  }, [device.id, onToggle, scale]);

  const handleDetail = useCallback(() => {
    router.push({ pathname: "/device/[id]", params: { id: device.id } });
  }, [device.id]);

  const isOn = device.isOn;
  const isOffline = !device.isOnline;

  const iconColor = isOffline
    ? P.gray400
    : isOn
      ? P.teal
      : P.gray400;

  const cardGradient: [string, string] = isOffline
    ? [P.gray800, P.gray700]
    : isOn
      ? [P.navyLight, P.navyMid]
      : [P.gray800, P.navyLight];

  return (
    <Animated.View style={[{ transform: [{ scale }] }]}>
      <Pressable onPress={handleDetail} style={styles.pressable}>
        <LinearGradient
          colors={cardGradient}
          style={[
            styles.card,
            isOn && !isOffline && styles.cardActive,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {isOn && !isOffline && (
            <View style={styles.glowOverlay} />
          )}

          <View style={styles.topRow}>
            <View
              style={[
                styles.iconBg,
                {
                  backgroundColor: isOn && !isOffline
                    ? P.teal + "22"
                    : P.gray600 + "40",
                },
              ]}
            >
              <DeviceIcon
                type={device.type}
                brand={device.brand}
                color={iconColor}
                size={22}
              />
            </View>

            <Pressable
              onPress={handleToggle}
              style={[
                styles.toggleBtn,
                {
                  backgroundColor: isOn && !isOffline
                    ? P.teal
                    : P.gray600,
                },
              ]}
              hitSlop={8}
            >
              <View
                style={[
                  styles.toggleKnob,
                  {
                    backgroundColor: P.white,
                    alignSelf: isOn ? "flex-end" : "flex-start",
                  },
                ]}
              />
            </Pressable>
          </View>

          <View style={styles.bottomRow}>
            <Text
              style={[
                styles.deviceName,
                { color: isOffline ? P.gray400 : P.white },
              ]}
              numberOfLines={2}
            >
              {device.name}
            </Text>

            <View style={styles.statusRow}>
              <BrandBadge brand={device.brand} />
              {isOffline && (
                <View style={styles.offlineBadge}>
                  <Text style={styles.offlineText}>Offline</Text>
                </View>
              )}
            </View>

            {device.type === "light" && device.brightness !== undefined && isOn && (
              <Text style={styles.subText}>{device.brightness}% brightness</Text>
            )}
            {device.type === "sensor" && device.batteryLevel !== undefined && (
              <Text style={styles.subText}>
                <Feather name="battery" size={10} color={P.gray400} />{" "}
                {device.batteryLevel}%
              </Text>
            )}
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    minHeight: 160,
    justifyContent: "space-between",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: P.gray600 + "60",
  },
  cardActive: {
    borderColor: P.teal + "40",
    shadowColor: P.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  glowOverlay: {
    position: "absolute",
    top: -20,
    right: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: P.teal + "10",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  iconBg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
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
  },
  bottomRow: {
    gap: 6,
  },
  deviceName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  brandBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  brandDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  brandText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  offlineBadge: {
    backgroundColor: P.red + "22",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  offlineText: {
    color: P.red,
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
  },
  subText: {
    color: P.gray400,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
