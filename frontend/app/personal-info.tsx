// app/personal/PersonalInfo.tsx (ajusta la ruta según tu estructura)
import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { getProfile, updateProfileRequest } from "./services/auth";

export default function PersonalInfo() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Para saber si hay cambios
  const [originalName, setOriginalName] = useState("");
  const [originalEmail, setOriginalEmail] = useState("");

  const emailValid = useMemo(() => {
    // Validación sencilla de email
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.trim());
  }, [email]);

  const isDirty = useMemo(
    () =>
      username.trim() !== originalName.trim() ||
      email.trim().toLowerCase() !== originalEmail.trim().toLowerCase(),
    [username, email, originalName, originalEmail]
  );

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        try {
          setLoading(true);
          const data = await getProfile();
          if (data) {
            const u = data.username || "";
            const e = data.email || "";
            setUsername(u);
            setEmail(e);
            setOriginalName(u);
            setOriginalEmail(e);
          }
        } catch (err) {
          console.error(err);
          Alert.alert("Error", "No se pudo cargar la información");
        } finally {
          setLoading(false);
        }
      };
      load();
    }, [])
  );

  const handleSave = async () => {
    if (!username.trim() || !email.trim()) {
      return Alert.alert("Campos requeridos", "Completa nombre y correo.");
    }
    if (!emailValid) {
      return Alert.alert("Correo inválido", "Ingresa un correo válido.");
    }
    if (!isDirty) {
      return Alert.alert("Sin cambios", "No hay cambios para guardar.");
    }

    try {
      setSaving(true);
      await updateProfileRequest(username.trim(), email.trim());
      setOriginalName(username.trim());
      setOriginalEmail(email.trim());
      Alert.alert("Éxito", "Datos actualizados", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      console.error(err);
      const msg = err?.response?.data?.message || "Error al actualizar";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Flecha atrás */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={22} color="#D68D3B" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 15}
      >
        <ScrollView
          style={styles.inner}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header con icono en círculo (consistent look) */}
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <View style={styles.iconCircle}>
                <Ionicons name="id-card-outline" size={48} color="#D68D3B" />
              </View>
            </View>
            <Text style={styles.title}>Información Personal</Text>
            <Text style={styles.subtitle}>Actualiza tu información personal</Text>
          </View>

          {loading ? (
            <View style={{ paddingVertical: 40, alignItems: "center" }}>
              <ActivityIndicator size="large" />
            </View>
          ) : (
            <View style={styles.form}>
              {/* Nombre */}
              <Text style={styles.label}>Nombre</Text>
              <View
                style={[
                  styles.inputContainer,
                  { borderColor: nameFocused ? "#b1762d" : "#e8e8e8" },
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={nameFocused ? "#D68D3B" : "#888"}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  style={styles.inputWithIcon}
                  placeholder="Ingresa tu nombre completo"
                  placeholderTextColor="#d3a679"
                  onFocus={() => setNameFocused(true)}
                  onBlur={() => setNameFocused(false)}
                  autoCapitalize="words"
                />
              </View>

              {/* Correo */}
              <Text style={styles.label}>Correo electrónico</Text>
              <View
                style={[
                  styles.inputContainer,
                  { borderColor: emailFocused ? "#b1762d" : "#e8e8e8" },
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={emailFocused ? "#D68D3B" : "#888"}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  style={styles.inputWithIcon}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="correo@ejemplo.com"
                  placeholderTextColor="#d3a679"
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                />
              </View>

              {/* Ayuda visual de validación de email (opcional) */}
              {!!email && !emailValid && (
                <View style={styles.errorRow}>
                  <Ionicons name="warning" size={14} color="#FF6B6B" />
                  <Text style={styles.errorText}>Formato de correo no válido</Text>
                </View>
              )}
            </View>
          )}

          {/* Botón Guardar */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.boton,
                (!isDirty || !emailValid || saving || loading) && styles.botonDisabled,
              ]}
              onPress={handleSave}
              disabled={!isDirty || !emailValid || saving || loading}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.botonTexto}>
                  <Ionicons name="save-outline" size={16} color="#fff" /> Guardar cambios
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  keyboardView: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 24 },
  backButton: {
    position: "absolute",
    top: 48,
    left: 20,
    padding: 8,
    zIndex: 1,
  },

  // Header
  header: { alignItems: "center", marginTop: 100, marginBottom: 40 },
  iconContainer: { marginBottom: 24 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF5E6",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#F4D5A7",
    shadowColor: "#D68D3B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "600",
    textAlign: "center",
    color: "#000",
    marginBottom: 8,
  },
  subtitle: { fontSize: 15, textAlign: "center", color: "#888", marginTop: 8 },

  // Form
  form: { marginBottom: 24 },
  label: { fontSize: 15, marginBottom: 4, color: "#333" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: "#fff",
  },
  inputIcon: { marginRight: 10 },
  inputWithIcon: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
    color: "#333",
  },

  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: -8,
    marginBottom: 12,
    paddingLeft: 2,
    gap: 6,
  },
  errorText: { fontSize: 13, color: "#FF6B6B", fontWeight: "500" },

  // Botón
  footer: { alignItems: "center", gap: 8, marginTop: 8 },
  boton: {
    backgroundColor: "#D68D3B",
    paddingVertical: 16,
    paddingHorizontal: 50,
    borderRadius: 30,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    minWidth: 280,
    alignItems: "center",
    alignSelf: "center",
  },
  botonDisabled: { opacity: 0.6 },
  botonTexto: { color: "#fff", fontSize: 18, fontWeight: "bold", textAlign: "center" },
});
