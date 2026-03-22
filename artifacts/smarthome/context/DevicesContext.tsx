import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type DeviceBrand = "wyze" | "geeni";
export type DeviceType =
  | "light"
  | "switch"
  | "plug"
  | "camera"
  | "thermostat"
  | "lock"
  | "fan"
  | "sensor";

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  brand: DeviceBrand;
  room: string;
  isOn: boolean;
  isOnline: boolean;
  brightness?: number;
  colorTemp?: number;
  temperature?: number;
  humidity?: number;
  batteryLevel?: number;
  lastUpdated: number;
}

export interface Room {
  id: string;
  name: string;
  icon: string;
}

interface DevicesContextType {
  devices: Device[];
  rooms: Room[];
  activeRoom: string;
  setActiveRoom: (room: string) => void;
  toggleDevice: (id: string) => void;
  setBrightness: (id: string, brightness: number) => void;
  setColorTemp: (id: string, colorTemp: number) => void;
  updateDevice: (id: string, updates: Partial<Device>) => void;
  isLoading: boolean;
  refreshDevices: () => void;
}

const DevicesContext = createContext<DevicesContextType | null>(null);

const STORAGE_KEY = "@smarthome_devices";

const DEFAULT_ROOMS: Room[] = [
  { id: "all", name: "All", icon: "home" },
  { id: "living_room", name: "Living Room", icon: "sofa" },
  { id: "bedroom", name: "Bedroom", icon: "bed" },
  { id: "kitchen", name: "Kitchen", icon: "chef-hat" },
  { id: "office", name: "Office", icon: "monitor" },
  { id: "bathroom", name: "Bathroom", icon: "droplets" },
  { id: "garage", name: "Garage", icon: "car" },
];

const DEFAULT_DEVICES: Device[] = [
  {
    id: "wyze_1",
    name: "Living Room Bulb",
    type: "light",
    brand: "wyze",
    room: "living_room",
    isOn: true,
    isOnline: true,
    brightness: 80,
    colorTemp: 3000,
    lastUpdated: Date.now(),
  },
  {
    id: "wyze_2",
    name: "Bedroom Light",
    type: "light",
    brand: "wyze",
    room: "bedroom",
    isOn: false,
    isOnline: true,
    brightness: 60,
    colorTemp: 2700,
    lastUpdated: Date.now(),
  },
  {
    id: "wyze_3",
    name: "Front Door Camera",
    type: "camera",
    brand: "wyze",
    room: "garage",
    isOn: true,
    isOnline: true,
    lastUpdated: Date.now(),
  },
  {
    id: "wyze_4",
    name: "Smart Plug Kitchen",
    type: "plug",
    brand: "wyze",
    room: "kitchen",
    isOn: true,
    isOnline: true,
    lastUpdated: Date.now(),
  },
  {
    id: "wyze_5",
    name: "Office Switch",
    type: "switch",
    brand: "wyze",
    room: "office",
    isOn: false,
    isOnline: false,
    lastUpdated: Date.now(),
  },
  {
    id: "geeni_1",
    name: "Kitchen Bulb",
    type: "light",
    brand: "geeni",
    room: "kitchen",
    isOn: true,
    isOnline: true,
    brightness: 100,
    colorTemp: 4000,
    lastUpdated: Date.now(),
  },
  {
    id: "geeni_2",
    name: "Bathroom Light",
    type: "light",
    brand: "geeni",
    room: "bathroom",
    isOn: false,
    isOnline: true,
    brightness: 70,
    colorTemp: 6500,
    lastUpdated: Date.now(),
  },
  {
    id: "geeni_3",
    name: "Living Room Fan",
    type: "fan",
    brand: "geeni",
    room: "living_room",
    isOn: false,
    isOnline: true,
    lastUpdated: Date.now(),
  },
  {
    id: "geeni_4",
    name: "Bedroom Plug",
    type: "plug",
    brand: "geeni",
    room: "bedroom",
    isOn: true,
    isOnline: true,
    lastUpdated: Date.now(),
  },
  {
    id: "geeni_5",
    name: "Garage Sensor",
    type: "sensor",
    brand: "geeni",
    room: "garage",
    isOn: true,
    isOnline: true,
    batteryLevel: 87,
    lastUpdated: Date.now(),
  },
];

export function DevicesProvider({ children }: { children: React.ReactNode }) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [rooms] = useState<Room[]>(DEFAULT_ROOMS);
  const [activeRoom, setActiveRoom] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDevices();
  }, []);

  const loadDevices = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setDevices(JSON.parse(stored));
      } else {
        setDevices(DEFAULT_DEVICES);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DEVICES));
      }
    } catch {
      setDevices(DEFAULT_DEVICES);
    } finally {
      setIsLoading(false);
    }
  };

  const saveDevices = async (updated: Device[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const toggleDevice = useCallback((id: string) => {
    setDevices((prev) => {
      const updated = prev.map((d) =>
        d.id === id ? { ...d, isOn: !d.isOn, lastUpdated: Date.now() } : d
      );
      saveDevices(updated);
      return updated;
    });
  }, []);

  const setBrightness = useCallback((id: string, brightness: number) => {
    setDevices((prev) => {
      const updated = prev.map((d) =>
        d.id === id ? { ...d, brightness, lastUpdated: Date.now() } : d
      );
      saveDevices(updated);
      return updated;
    });
  }, []);

  const setColorTemp = useCallback((id: string, colorTemp: number) => {
    setDevices((prev) => {
      const updated = prev.map((d) =>
        d.id === id ? { ...d, colorTemp, lastUpdated: Date.now() } : d
      );
      saveDevices(updated);
      return updated;
    });
  }, []);

  const updateDevice = useCallback((id: string, updates: Partial<Device>) => {
    setDevices((prev) => {
      const updated = prev.map((d) =>
        d.id === id ? { ...d, ...updates, lastUpdated: Date.now() } : d
      );
      saveDevices(updated);
      return updated;
    });
  }, []);

  const refreshDevices = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      setDevices((prev) =>
        prev.map((d) => ({ ...d, lastUpdated: Date.now() }))
      );
      setIsLoading(false);
    }, 1200);
  }, []);

  return (
    <DevicesContext.Provider
      value={{
        devices,
        rooms,
        activeRoom,
        setActiveRoom,
        toggleDevice,
        setBrightness,
        setColorTemp,
        updateDevice,
        isLoading,
        refreshDevices,
      }}
    >
      {children}
    </DevicesContext.Provider>
  );
}

export function useDevices() {
  const ctx = useContext(DevicesContext);
  if (!ctx) throw new Error("useDevices must be used within DevicesProvider");
  return ctx;
}
