import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useDevices } from "@/context/DevicesContext";

const P = Colors.palette;

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { devices } = useDevices();
  const [notifications, setNotifications] = useState(true);
  const [energyTracking, setEnergyTracking] = useState(false);
  const [autoSync, setAutoSync] = useState(true);

  const wyzeCount = devices.filter((d) => d.brand === "wyze").length;
  const geeniCount = devices.filter((d) => d.brand === "geeni").length;

  return (
    <ScrollView
      style={[styles.root, { paddingTop: topPad }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Settings</Text>

      {/* Account section */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>CONNECTED ACCOUNTS</Text>

        <AccountRow
          brand="wyze"
          status="Connected"
          deviceCount={wyzeCount}
        />
        <AccountRow
          brand="geeni"
          status="Connected"
          deviceCount={geeniCount}
        />
      </View>

      {/* Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>PREFERENCES</Text>

        <ToggleRow
          icon="bell"
          label="Push Notifications"
          sub="Alerts for offline devices & automations"
          value={notifications}
          onToggle={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setNotifications((v) => !v);
          }}
        />
        <ToggleRow
          icon="zap"
          label="Energy Tracking"
          sub="Monitor power usage across devices"
          value={energyTracking}
          onToggle={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setEnergyTracking((v) => !v);
          }}
        />
        <ToggleRow
          icon="refresh-cw"
          label="Auto Sync"
          sub="Sync device states every 30 seconds"
          value={autoSync}
          onToggle={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setAutoSync((v) => !v);
          }}
        />
      </View>

      {/* Voice commands */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>VOICE COMMANDS</Text>
        <View style={styles.voiceCommandsCard}>
          <Text style={styles.vcTitle}>Available Commands</Text>
          {VOICE_EXAMPLES.map((ex) => (
            <View key={ex} style={styles.vcRow}>
              <Feather name="mic" size={12} color={P.teal} />
              <Text style={styles.vcText}>"{ex}"</Text>
            </View>
          ))}
        </View>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ABOUT</Text>
        <View style={styles.aboutCard}>
          <AboutRow label="Version" value="1.0.0" />
          <AboutRow label="Total Devices" value={`${devices.length}`} />
          <AboutRow label="Wyze Devices" value={`${wyzeCount}`} color={P.wyzeBlue} />
          <AboutRow label="GEENI Devices" value={`${geeniCount}`} color={P.geeniGreen} />
        </View>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

function AccountRow({
  brand,
  status,
  deviceCount,
}: {
  brand: "wyze" | "geeni";
  status: string;
  deviceCount: number;
}) {
  const isWyze = brand === "wyze";
  const color = isWyze ? P.wyzeBlue : P.geeniGreen;
  const label = isWyze ? "Wyze" : "GEENI";

  return (
    <Pressable
      style={styles.accountRow}
      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
    >
      <View style={[styles.accountIcon, { backgroundColor: color + "20" }]}>
        <View style={[styles.accountDot, { backgroundColor: color }]} />
      </View>
      <View style={styles.accountMid}>
        <Text style={styles.accountLabel}>{label}</Text>
        <Text style={styles.accountSub}>{deviceCount} devices · {status}</Text>
      </View>
      <View style={[styles.connectedBadge, { backgroundColor: color + "20" }]}>
        <View style={[styles.connectedDot, { backgroundColor: color }]} />
        <Text style={[styles.connectedText, { color }]}>Active</Text>
      </View>
      <Feather name="chevron-right" size={16} color={P.gray600} />
    </Pressable>
  );
}

function ToggleRow({
  icon,
  label,
  sub,
  value,
  onToggle,
}: {
  icon: string;
  label: string;
  sub: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={[styles.toggleIcon, { backgroundColor: P.teal + "18" }]}>
        <Feather name={icon as any} size={18} color={P.teal} />
      </View>
      <View style={styles.toggleMid}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleSub}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: P.gray600, true: P.teal + "80" }}
        thumbColor={value ? P.teal : P.gray400}
        ios_backgroundColor={P.gray600}
      />
    </View>
  );
}

function AboutRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View style={styles.aboutRow}>
      <Text style={styles.aboutLabel}>{label}</Text>
      <Text style={[styles.aboutValue, color ? { color } : {}]}>{value}</Text>
    </View>
  );
}

const VOICE_EXAMPLES = [
  "Turn on living room light",
  "Turn off all lights",
  "Dim the lights to 30%",
  "Turn on Wyze devices",
  "Goodnight",
  "Status",
];

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: P.navy,
  },
  content: {
    paddingHorizontal: 16,
  },
  title: {
    color: P.white,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    paddingTop: 16,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    color: P.gray400,
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginBottom: 12,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: P.navyLight,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
    marginBottom: 8,
  },
  accountIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  accountDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  accountMid: {
    flex: 1,
    gap: 3,
  },
  accountLabel: {
    color: P.white,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  accountSub: {
    color: P.gray400,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  connectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  connectedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  connectedText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: P.navyLight,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
    marginBottom: 8,
  },
  toggleIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleMid: {
    flex: 1,
    gap: 3,
  },
  toggleLabel: {
    color: P.white,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  toggleSub: {
    color: P.gray400,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  voiceCommandsCard: {
    backgroundColor: P.navyLight,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: P.teal + "25",
    gap: 10,
  },
  vcTitle: {
    color: P.gray200,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  vcRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  vcText: {
    color: P.gray400,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  aboutCard: {
    backgroundColor: P.navyLight,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
    gap: 12,
  },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  aboutLabel: {
    color: P.gray400,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  aboutValue: {
    color: P.white,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
