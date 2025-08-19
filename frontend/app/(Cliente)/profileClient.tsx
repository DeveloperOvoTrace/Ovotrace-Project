import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons, Feather, MaterialIcons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { getProfile, logoutRequest } from "../services/auth";
import { uploadAvatar } from "../services/user";
import * as ImagePicker from "expo-image-picker";
import MenuRow from "../components/MenuRow"; // Se agrego esto para usar el componente

interface UserProfile {
  username: string;
  email: string;
  avatar?: string;
  // Agrega aquí más campos si vienen del backend
}

export default function ProfileAdmin() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);

  useFocusEffect(
    useCallback(() => {
      const fetchProfile = async () => {
        try {
          const data = await getProfile();
          if (!data) return;
          setUser(data);
        } catch (error) {
          console.error(error);
          Alert.alert("Sesión expirada", "Por favor inicia sesión nuevamente");
          router.replace("../auth/login"); // ✅ Ruta relativa corregida
        }
      };
      fetchProfile();
    }, [])
  );

  const handleLogout = async () => {
    await logoutRequest();
    router.replace("../auth/login");
  };

  const handleChangeAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permiso requerido", "Se necesita acceso a la galería");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      try {
        const data = await uploadAvatar(result.assets[0].uri);
        setUser((u) => (u ? { ...u, avatar: data.avatar } : u));
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>Perfil</Text>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profileBox}>
          <TouchableOpacity onPress={handleChangeAvatar}>
            <Image
              //source={{ uri: "https://i.pravatar.cc/150" }}
              source={{ uri: user?.avatar || "https://i.pravatar.cc/150" }}
              style={styles.avatar}
            />
          </TouchableOpacity>
          <View style={styles.profileText}>
            <Text style={styles.name}>{user?.username || "Nombre..."}</Text>
            <Text style={styles.email}>{user?.email || "Correo..."}</Text>
          </View>
        </View>

        <View style={styles.separator} />

        <Text style={styles.sectionLabel}>TU INFORMACIÓN</Text>

        <MenuRow
          label="Información Personal"
          icon={<Ionicons name="person-outline" size={20} color="#000" />}
          onPress={() => router.push("../../personal-info")}
        />
        <MenuRow
          label="Cambiar Contraseña"
          icon={<Feather name="lock" size={20} color="#000" />}
          onPress={() => router.push("../auth/forgot-password")}
        />
        <MenuRow
          label="ID Card"
          icon={<MaterialIcons name="credit-card" size={20} color="#000" />}
          onPress={() => router.push("")}
        />

        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>
          ACERCA DE NOSOTROS
        </Text>

        <MenuRow
          label="Ayuda"
          icon={
            <Ionicons
              name="information-circle-outline"
              size={20}
              color="#000"
            />
          }
          onPress={() => router.push("")}
        />
        <MenuRow
          label="Acerca de OvoTrace"
          icon={<Ionicons name="help-circle-outline" size={20} color="#000" />}
          onPress={() => router.push("../about-app")}
        />

        <MenuRow
          label="Cerrar Sesión"
          icon={<Feather name="log-out" size={20} color="#D68D3B" />}
          onPress={handleLogout}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginTop: 10,
    marginLeft: 16,
  },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  profileBox: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 12,
  },
  avatar: { width: 72, height: 72, borderRadius: 36 },
  profileText: { marginLeft: 12 },
  name: { fontSize: 18, fontWeight: "600" },
  email: { color: "#777", marginTop: 2 },
  phone: { color: "#777", marginTop: 2 },
  separator: { height: 1, backgroundColor: "#0A84FF", marginVertical: 8 },
  sectionLabel: {
    fontSize: 12,
    color: "#d3a679",
    marginBottom: 6,
    marginTop: 4,
  },
});
