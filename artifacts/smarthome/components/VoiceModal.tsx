import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useVoice } from "@/context/VoiceContext";

const P = Colors.palette;

const SAMPLE_COMMANDS = [
  "Turn on living room light",
  "Turn off all lights",
  "Dim the lights to 30%",
  "Turn on kitchen bulb",
  "Goodnight",
  "Status",
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function VoiceModal({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { voiceState, lastResult, startListening, processCommand } = useVoice();
  const [typedText, setTypedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (voiceState === "listening") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [voiceState, pulseAnim]);

  const handleMicPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsTyping(false);
    startListening();
    setTimeout(() => {
      const commands = SAMPLE_COMMANDS;
      const random = commands[Math.floor(Math.random() * commands.length)];
      processCommand(random);
    }, 1500);
  }, [startListening, processCommand]);

  const handleSend = useCallback(() => {
    if (!typedText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    processCommand(typedText.trim());
    setTypedText("");
    setIsTyping(false);
  }, [typedText, processCommand]);

  const handleSampleCommand = (cmd: string) => {
    Haptics.selectionAsync();
    processCommand(cmd);
  };

  const isListening = voiceState === "listening";
  const isProcessing = voiceState === "processing";
  const isResponded = voiceState === "responded";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.sheet}
      >
        <View
          style={[
            styles.container,
            { paddingBottom: insets.bottom + 16 },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Voice Control</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={20} color={P.gray400} />
            </Pressable>
          </View>

          <View style={styles.micContainer}>
            <Animated.View
              style={[
                styles.micOuter,
                {
                  transform: [{ scale: pulseAnim }],
                  opacity: isListening ? 1 : 0,
                },
              ]}
            />
            <Pressable
              onPress={handleMicPress}
              style={[
                styles.micBtn,
                isListening && styles.micBtnActive,
                isProcessing && styles.micBtnProcessing,
              ]}
            >
              {isProcessing ? (
                <View style={styles.processingDots}>
                  {[0, 1, 2].map((i) => (
                    <ProcessingDot key={i} delay={i * 200} />
                  ))}
                </View>
              ) : (
                <Feather
                  name="mic"
                  size={32}
                  color={isListening ? P.white : P.teal}
                />
              )}
            </Pressable>
          </View>

          <Text style={styles.stateText}>
            {isListening
              ? "Listening..."
              : isProcessing
                ? "Processing..."
                : isResponded && lastResult
                  ? lastResult.success
                    ? "Done!"
                    : "Hmm..."
                  : "Tap to speak"}
          </Text>

          {isResponded && lastResult && (
            <View
              style={[
                styles.resultBubble,
                {
                  borderColor: lastResult.success
                    ? P.teal + "40"
                    : P.red + "40",
                },
              ]}
            >
              <Feather
                name={lastResult.success ? "check-circle" : "alert-circle"}
                size={16}
                color={lastResult.success ? P.teal : P.red}
              />
              <View style={styles.resultTexts}>
                <Text style={styles.resultCmd}>"{lastResult.command}"</Text>
                <Text style={styles.resultResp}>{lastResult.response}</Text>
              </View>
            </View>
          )}

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or type a command</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder="e.g. Turn off all lights"
              placeholderTextColor={P.gray400}
              value={typedText}
              onChangeText={setTypedText}
              onFocus={() => setIsTyping(true)}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <Pressable
              onPress={handleSend}
              style={[
                styles.sendBtn,
                { opacity: typedText.trim() ? 1 : 0.4 },
              ]}
            >
              <Feather name="send" size={18} color={P.navy} />
            </Pressable>
          </View>

          <View style={styles.samples}>
            {SAMPLE_COMMANDS.slice(0, 4).map((cmd) => (
              <Pressable
                key={cmd}
                onPress={() => handleSampleCommand(cmd)}
                style={styles.sampleChip}
              >
                <Text style={styles.sampleText}>{cmd}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function ProcessingDot({ delay }: { delay: number }) {
  const anim = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.4, duration: 400, useNativeDriver: true }),
      ])
    ).start();
  }, [anim, delay]);

  return (
    <Animated.View style={[styles.dot, { opacity: anim }]} />
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  container: {
    backgroundColor: P.navyMid,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: P.gray600 + "60",
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: P.gray600,
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    color: P.white,
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  closeBtn: {
    padding: 4,
  },
  micContainer: {
    alignItems: "center",
    justifyContent: "center",
    height: 100,
    marginBottom: 12,
  },
  micOuter: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: P.teal + "20",
    borderWidth: 1,
    borderColor: P.teal + "40",
  },
  micBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: P.navyLight,
    borderWidth: 2,
    borderColor: P.teal + "60",
    alignItems: "center",
    justifyContent: "center",
  },
  micBtnActive: {
    backgroundColor: P.teal,
    borderColor: P.teal,
  },
  micBtnProcessing: {
    borderColor: P.blue,
  },
  processingDots: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: P.teal,
  },
  stateText: {
    color: P.gray400,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    marginBottom: 16,
  },
  resultBubble: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: P.navyLight,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  resultTexts: {
    flex: 1,
    gap: 4,
  },
  resultCmd: {
    color: P.gray400,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  resultResp: {
    color: P.white,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: P.gray600 + "80",
  },
  dividerText: {
    color: P.gray400,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: P.navyLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: P.gray600 + "60",
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    color: P.white,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    paddingVertical: 14,
  },
  sendBtn: {
    backgroundColor: P.teal,
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  samples: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sampleChip: {
    backgroundColor: P.navyLight,
    borderWidth: 1,
    borderColor: P.gray600 + "60",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  sampleText: {
    color: P.gray200,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
