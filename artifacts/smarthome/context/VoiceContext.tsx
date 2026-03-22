import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { Device, useDevices } from "./DevicesContext";

type VoiceState = "idle" | "listening" | "processing" | "responded";

interface VoiceResult {
  command: string;
  response: string;
  success: boolean;
}

interface VoiceContextType {
  voiceState: VoiceState;
  lastResult: VoiceResult | null;
  startListening: () => void;
  stopListening: () => void;
  processCommand: (text: string) => void;
}

const VoiceContext = createContext<VoiceContextType | null>(null);

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [lastResult, setLastResult] = useState<VoiceResult | null>(null);
  const { devices, toggleDevice, setBrightness } = useDevices();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const processCommand = useCallback(
    (text: string) => {
      setVoiceState("processing");
      const lower = text.toLowerCase();

      const matchedDevice = findDevice(lower, devices);
      let response = "";
      let success = false;

      if (
        lower.includes("turn on") ||
        lower.includes("turn off") ||
        lower.includes("switch on") ||
        lower.includes("switch off")
      ) {
        const wantOn =
          lower.includes("turn on") || lower.includes("switch on");

        if (matchedDevice) {
          if (matchedDevice.isOn !== wantOn) {
            toggleDevice(matchedDevice.id);
          }
          response = `${matchedDevice.name} is now ${wantOn ? "on" : "off"}.`;
          success = true;
        } else if (lower.includes("all lights")) {
          const lights = devices.filter((d) => d.type === "light");
          lights.forEach((d) => {
            if (d.isOn !== wantOn) toggleDevice(d.id);
          });
          response = `All ${lights.length} lights turned ${wantOn ? "on" : "off"}.`;
          success = true;
        } else if (lower.includes("wyze")) {
          const wyzeDevices = devices.filter((d) => d.brand === "wyze");
          wyzeDevices.forEach((d) => {
            if (d.isOn !== wantOn) toggleDevice(d.id);
          });
          response = `All Wyze devices turned ${wantOn ? "on" : "off"}.`;
          success = true;
        } else if (lower.includes("geeni")) {
          const geeniDevices = devices.filter((d) => d.brand === "geeni");
          geeniDevices.forEach((d) => {
            if (d.isOn !== wantOn) toggleDevice(d.id);
          });
          response = `All GEENI devices turned ${wantOn ? "on" : "off"}.`;
          success = true;
        } else {
          response = "I couldn't find that device.";
          success = false;
        }
      } else if (
        lower.includes("brightness") ||
        lower.includes("dim") ||
        lower.includes("brighten")
      ) {
        const percentMatch = lower.match(/(\d+)\s*(?:percent|%)/);
        const target = percentMatch ? parseInt(percentMatch[1]) : null;
        if (matchedDevice && matchedDevice.type === "light" && target !== null) {
          setBrightness(matchedDevice.id, target);
          response = `${matchedDevice.name} brightness set to ${target}%.`;
          success = true;
        } else if (lower.includes("dim")) {
          const lights = devices.filter((d) => d.type === "light" && d.isOn);
          lights.forEach((d) => setBrightness(d.id, 30));
          response = `Dimmed ${lights.length} lights to 30%.`;
          success = true;
        } else {
          response = "Please specify a device and brightness level.";
          success = false;
        }
      } else if (lower.includes("status") || lower.includes("how many")) {
        const onCount = devices.filter((d) => d.isOn).length;
        const offlineCount = devices.filter((d) => !d.isOnline).length;
        response = `${onCount} of ${devices.length} devices are on. ${offlineCount > 0 ? `${offlineCount} device${offlineCount > 1 ? "s are" : " is"} offline.` : "All devices online."}`;
        success = true;
      } else if (lower.includes("goodnight") || lower.includes("good night")) {
        const onLights = devices.filter((d) => d.type === "light" && d.isOn);
        onLights.forEach((d) => toggleDevice(d.id));
        response = `Goodnight! Turned off ${onLights.length} light${onLights.length !== 1 ? "s" : ""}.`;
        success = true;
      } else {
        response =
          "Try saying: 'Turn on [device]', 'Turn off all lights', 'Dim the lights', or 'Status'.";
        success = false;
      }

      setTimeout(() => {
        setLastResult({ command: text, response, success });
        setVoiceState("responded");

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          setVoiceState("idle");
        }, 4000);
      }, 800);
    },
    [devices, toggleDevice, setBrightness]
  );

  const startListening = useCallback(() => {
    setVoiceState("listening");
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  const stopListening = useCallback(() => {
    if (voiceState === "listening") {
      setVoiceState("idle");
    }
  }, [voiceState]);

  return (
    <VoiceContext.Provider
      value={{ voiceState, lastResult, startListening, stopListening, processCommand }}
    >
      {children}
    </VoiceContext.Provider>
  );
}

function findDevice(text: string, devices: Device[]): Device | null {
  const lower = text.toLowerCase();
  for (const device of devices) {
    if (lower.includes(device.name.toLowerCase())) return device;
  }
  const keywords: Record<string, string[]> = {
    living_room: ["living room", "lounge"],
    bedroom: ["bedroom", "bed room"],
    kitchen: ["kitchen"],
    office: ["office", "desk"],
    bathroom: ["bathroom", "bath"],
    garage: ["garage"],
  };
  for (const [room, words] of Object.entries(keywords)) {
    if (words.some((w) => lower.includes(w))) {
      const roomDevices = devices.filter((d) => d.room === room && d.type === "light");
      if (roomDevices.length === 1) return roomDevices[0];
    }
  }
  return null;
}

export function useVoice() {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error("useVoice must be used within VoiceProvider");
  return ctx;
}
