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

const P = Colors.palette;

interface Automation {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
  icon: string;
  iconColor: string;
  brand: "wyze" | "geeni" | "mixed";
  lastRun?: string;
}

const DEFAULT_AUTOMATIONS: Automation[] = [
  {
    id: "a1",
    name: "Good Morning",
    trigger: "6:30 AM · Weekdays",
    action: "Turn on bedroom & kitchen lights at 60%",
    enabled: true,
    icon: "sunrise",
    iconColor: P.amber,
    brand: "mixed",
    lastRun: "Today, 6:30 AM",
  },
  {
    id: "a2",
    name: "Good Night",
    trigger: "10:30 PM · Every day",
    action: "Turn off all lights & check door sensor",
    enabled: true,
    icon: "moon",
    iconColor: P.blue,
    brand: "mixed",
    lastRun: "Yesterday, 10:30 PM",
  },
  {
    id: "a3",
    name: "Away Mode",
    trigger: "When you leave home",
    action: "Turn off everything · Arm sensors",
    enabled: false,
    icon: "navigation",
    iconColor: P.purple,
    brand: "mixed",
  },
  {
    id: "a4",
    name: "Movie Time",
    trigger: "Manual trigger",
    action: "Dim living room to 20% · Turn off office",
    enabled: true,
    icon: "film",
    iconColor: P.red,
    brand: "wyze",
    lastRun: "2 days ago",
  },
  {
    id: "a5",
    name: "Camera Motion Alert",
    trigger: "Motion detected",
    action: "Flash entrance light · Send notification",
    enabled: true,
    icon: "alert-triangle",
    iconColor: P.amber,
    brand: "wyze",
    lastRun: "3 hours ago",
  },
  {
    id: "a6",
    name: "Energy Saver",
    trigger: "Devices idle for 30 min",
    action: "Dim all lights to 40%",
    enabled: false,
    icon: "battery",
    iconColor: P.geeniGreen,
    brand: "geeni",
  },
];

export default function AutomationsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [automations, setAutomations] = useState(DEFAULT_AUTOMATIONS);

  const toggle = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAutomations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
  };

  const active = automations.filter((a) => a.enabled).length;

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Automations</Text>
          <Text style={styles.subtitle}>{active} of {automations.length} active</Text>
        </View>
        <Pressable
          style={styles.addBtn}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
        >
          <Feather name="plus" size={22} color={P.teal} />
        </Pressable>
      </View>

      {/* Quick scenes */}
      <View style={styles.scenesSection}>
        <Text style={styles.sectionLabel}>Quick Scenes</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scenesScroll}
        >
          {QUICK_SCENES.map((scene) => (
            <Pressable
              key={scene.id}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
              style={[styles.sceneCard, { borderColor: scene.color + "40" }]}
            >
              <View style={[styles.sceneIcon, { backgroundColor: scene.color + "20" }]}>
                <Feather name={scene.icon as any} size={20} color={scene.color} />
              </View>
              <Text style={styles.sceneName}>{scene.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Text style={[styles.sectionLabel, { paddingHorizontal: 20, marginBottom: 12 }]}>
        Scheduled
      </Text>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {automations.map((auto) => (
          <AutomationRow
            key={auto.id}
            automation={auto}
            onToggle={toggle}
          />
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const QUICK_SCENES = [
  { id: "s1", name: "Movie", icon: "film", color: P.red },
  { id: "s2", name: "Reading", icon: "book-open", color: P.amber },
  { id: "s3", name: "Relax", icon: "moon", color: P.blue },
  { id: "s4", name: "Work", icon: "monitor", color: P.teal },
  { id: "s5", name: "Party", icon: "music", color: P.purple },
];

function AutomationRow({
  automation,
  onToggle,
}: {
  automation: Automation;
  onToggle: (id: string) => void;
}) {
  const brandColor =
    automation.brand === "wyze"
      ? P.wyzeBlue
      : automation.brand === "geeni"
        ? P.geeniGreen
        : P.gray400;

  return (
    <View
      style={[
        styles.automRow,
        automation.enabled && styles.automRowActive,
      ]}
    >
      <View
        style={[
          styles.automIcon,
          { backgroundColor: automation.iconColor + "20" },
        ]}
      >
        <Feather name={automation.icon as any} size={20} color={automation.iconColor} />
      </View>

      <View style={styles.automMid}>
        <Text style={styles.automName}>{automation.name}</Text>
        <Text style={styles.automTrigger}>{automation.trigger}</Text>
        <Text style={styles.automAction} numberOfLines={1}>
          {automation.action}
        </Text>
        {automation.lastRun && (
          <Text style={styles.automLastRun}>Last: {automation.lastRun}</Text>
        )}
        {automation.brand !== "mixed" && (
          <View style={styles.automBrandRow}>
            <View style={[styles.automBrandDot, { backgroundColor: brandColor }]} />
            <Text style={[styles.automBrandText, { color: brandColor }]}>
              {automation.brand === "wyze" ? "WYZE" : "GEENI"}
            </Text>
          </View>
        )}
      </View>

      <Switch
        value={automation.enabled}
        onValueChange={() => onToggle(automation.id)}
        trackColor={{ false: P.gray600, true: P.teal + "80" }}
        thumbColor={automation.enabled ? P.teal : P.gray400}
        ios_backgroundColor={P.gray600}
      />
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
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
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
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: P.navyLight,
    borderWidth: 1,
    borderColor: P.gray600 + "50",
    alignItems: "center",
    justifyContent: "center",
  },
  scenesSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    color: P.gray200,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  scenesScroll: {
    gap: 10,
    paddingHorizontal: 20,
  },
  sceneCard: {
    alignItems: "center",
    gap: 8,
    backgroundColor: P.navyLight,
    borderRadius: 18,
    padding: 16,
    minWidth: 80,
    borderWidth: 1,
  },
  sceneIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sceneName: {
    color: P.gray200,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  automRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: P.navyLight,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: P.gray600 + "40",
  },
  automRowActive: {
    borderColor: P.teal + "25",
  },
  automIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  automMid: {
    flex: 1,
    gap: 3,
  },
  automName: {
    color: P.white,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  automTrigger: {
    color: P.gray400,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  automAction: {
    color: P.gray200,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  automLastRun: {
    color: P.gray600,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  automBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  automBrandDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  automBrandText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
});
