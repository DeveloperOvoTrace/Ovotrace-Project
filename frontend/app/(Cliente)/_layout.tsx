// app/(Cliente)/_layout.tsx
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function ClientTabsLayout() {
  const icons = {
    index: "home",
    escanerLote: "qr-code",
    historyLote: "time",
    profileClient: "settings",
  } as const;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#8B4513",
        tabBarInactiveTintColor: "gray",
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={icons.index} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="escanerLote"
        options={{
          title: "Escanear",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={icons.escanerLote} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="hisrtoryLote"
        options={{
          title: "Historial",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={icons.historyLote} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profileClient"
        options={{
          title: "Configuración",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={icons.profileClient} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
