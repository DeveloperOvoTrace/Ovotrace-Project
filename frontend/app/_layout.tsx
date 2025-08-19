import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Pantalla de inicio que no quieres borrar */}
      <Stack.Screen name="home" />

      {/* Tu stack principal */}
      <Stack.Screen name="index" />
      <Stack.Screen name="(Cliente)" />
      <Stack.Screen name="(Productor)" />
      <Stack.Screen name="(Admin)" />

      {/* Ruta dinámica de detalle de lote, fuera de los tabs */}
      <Stack.Screen
        name="detalleLote/[id]"
        options={{
          headerShown: false,
          // presentation: 'modal', // si quieres que abra en modal
        }}
      />
    </Stack>
  );
}