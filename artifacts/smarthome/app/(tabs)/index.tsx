import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import DeviceCard from "@/components/DeviceCard";
import VoiceModal from "@/components/VoiceModal";
import { useDevices } from "@/context/DevicesContext";

const P = Colors.palette;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { devices, rooms, activeRoom, setActiveRoom, toggleDevice, isLoading, refreshDevices } = useDevices();
  const [voiceVisible, setVoiceVisible] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filteredDevices =
    activeRoom === "all"
      ? devices
      : devices.filter((d) => d.room === activeRoom);

  const onCount = devices.filter((d) => d.isOn).length;
  const offlineCount = devices.filter((d) => !d.isOnline).length;

  const pairs = [];
  for (let i = 0; i < filteredDevices.length; i += 2) {
    pairs.push(filteredDevices.slice(i, i + 2));
  }

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refreshDevices}
            tintColor={P.teal}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good evening</Text>
            <Text style={styles.subtitle}>
              {onCount} active · {offlineCount > 0 ? `${offlineCount} offline` : "All online"}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setVoiceVisible(true);
            }}
            style={styles.voiceBtn}
          >
            <LinearGradient
              colors={[P.teal, P.blueGlow]}
              style={styles.voiceBtnGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Feather name="mic" size={20} color={P.white} />
            </LinearGradient>
          </Pressable>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard
            icon="zap"
            label="Active"
            value={`${onCount}`}
            sub="devices on"
            color={P.teal}
          />
          <StatCard
            icon="wifi-off"
            label="Offline"
            value={`${offlineCount}`}
            sub="devices"
            color={offlineCount > 0 ? P.red : P.gray400}
          />
          <StatCard
            icon="home"
            label="Rooms"
            value={`${rooms.length - 1}`}
            sub="connected"
            color={P.blue}
          />
        </View>

        {/* Brand filter row */}
        <View style={styles.brandRow}>
          <BrandFilter brand="all" />
          <BrandFilter brand="wyze" />
          <BrandFilter brand="geeni" />
        </View>

        {/* Room filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.roomScroll}
        >
          {rooms.map((room) => (
            <Pressable
              key={room.id}
              onPress={() => {
                Haptics.selectionAsync();
                setActiveRoom(room.id);
              }}
              style={[
                styles.roomChip,
                activeRoom === room.id && styles.roomChipActive,
              ]}
            >
              <Text
                style={[
                  styles.roomChipText,
                  activeRoom === room.id && styles.roomChipTextActive,
                ]}
              >
                {room.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Device grid */}
        <Text style={styles.sectionTitle}>
          {filteredDevices.length} Device{filteredDevices.length !== 1 ? "s" : ""}
        </Text>

        {filteredDevices.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="home-outline" size={48} color={P.gray600} />
            <Text style={styles.emptyText}>No devices in this room</Text>
          </View>
        ) : (
          pairs.map((pair, i) => (
            <View key={i} style={styles.row}>
              {pair.map((device) => (
                <View key={device.id} style={styles.col}>
                  <DeviceCard device={device} onToggle={toggleDevice} />
                </View>
              ))}
              {pair.length === 1 && <View style={styles.col} />}
            </View>
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <VoiceModal visible={voiceVisible} onClose={() => setVoiceVisible(false)} />
    </View>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + "22" }]}>
        <Feather name={icon as any} size={16} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statSub}>{sub}</Text>
    </View>
  );
}

function BrandFilter({ brand }: { brand: "all" | "wyze" | "geeni" }) {
  const { devices } = useDevices();
  const [active, setActive] = React.useState(brand === "all");

  const count =
    brand === "all"
      ? devices.length
      : devices.filter((d) => d.brand === brand).length;

  const color =
    brand === "wyze" ? P.wyzeBlue : brand === "geeni" ? P.geeniGreen : P.teal;
  const label =
    brand === "all" ? "All" : brand === "wyze" ? "Wyze" : "GEENI";

  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        setActive((v) => !v);
      }}
      style={[
        styles.brandFilter,
        active && { borderColor: color + "80", backgroundColor: color + "15" },
      ]}
    >
      <View style={[styles.brandDot, { backgroundColor: color }]} />
      <Text style={[styles.brandFilterText, active && { color }]}>
        {label}
      </Text>
      <Text style={[styles.brandCount, active && { color: color + "AA" }]}>
        {count}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: P.navy,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
    paddingBottom: 20,
  },
  greeting: {
    color: P.white,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    color: P.gray400,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  voiceBtn: {
    borderRadius: 20,
    overflow: "hidden",
  },
  voiceBtnGrad: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: P.navyLight,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statSub: {
    color: P.gray400,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  brandRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  brandFilter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: P.navyLight,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  brandDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  brandFilterText: {
    color: P.gray400,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  brandCount: {
    color: P.gray600,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  roomScroll: {
    gap: 8,
    paddingBottom: 4,
    marginBottom: 16,
  },
  roomChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: P.navyLight,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  roomChipActive: {
    backgroundColor: P.teal + "22",
    borderColor: P.teal + "60",
  },
  roomChipText: {
    color: P.gray400,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  roomChipTextActive: {
    color: P.teal,
  },
  sectionTitle: {
    color: P.gray200,
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  col: {
    flex: 1,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    color: P.gray400,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
});
