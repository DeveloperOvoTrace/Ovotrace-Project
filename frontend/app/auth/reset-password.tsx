// app/auth/reset-password.tsx
import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import api from "../services/axios";

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email, token } = useLocalSearchParams<{
    email: string;
    token: string;
  }>();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmFocused, setConfirmFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validaciones
  const isMinLength = newPassword.length >= 6;
  const hasNumber = /\d/.test(newPassword);
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const allValid = isMinLength && hasNumber && hasUpper && hasLower;

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      return Alert.alert("Error", "Completa todos los campos");
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert("Error", "Las contraseñas no coinciden");
    }
    if (!allValid) {
      return Alert.alert("Error", "La contraseña no cumple los requisitos");
    }

    setIsLoading(true);
    try {
      await api.post("/reset-password", {
        email,
        token,
        password: newPassword,
      });
      Alert.alert("Éxito", "Contraseña actualizada correctamente", [
        { text: "OK", onPress: () => router.push("/auth/login") },
      ]);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Error al restablecer contraseña"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={22} color="#D68D3B" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.inner}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 15}
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Ionicons name="lock-closed-outline" size={48} color="#D68D3B" />
            </View>
          </View>

          <Text style={styles.title}>Cambiar contraseña</Text>
          <Text style={styles.subtitle}>Ingresa tu nueva contraseña para</Text>
          <Text style={styles.email}>{email}</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Nueva contraseña</Text>
          <View
            style={[
              styles.inputContainer,
              { borderColor: passwordFocused ? "#b1762d" : "#ccc" },
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={passwordFocused ? "#D68D3B" : "#888"}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.inputWithIcon}
              placeholder="Ingresa tu nueva contraseña"
              placeholderTextColor="#d3a679"
              secureTextEntry={!showPassword}
              value={newPassword}
              onChangeText={setNewPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off" : "eye"}
                size={22}
                color="#666"
                style={{ paddingLeft: 8 }}
              />
            </TouchableOpacity>
          </View>

          {/* Requisitos */}
          <View style={styles.requirements}>
            <View style={styles.requirementItem}>
              <Ionicons
                name={isMinLength ? "checkmark-circle" : "close-circle"}
                size={16}
                color={isMinLength ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirement,
                  isMinLength ? styles.valid : styles.invalid,
                ]}
              >
                Mínimo 6 caracteres
              </Text>
            </View>
            <View style={styles.requirementItem}>
              <Ionicons
                name={hasNumber ? "checkmark-circle" : "close-circle"}
                size={16}
                color={hasNumber ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirement,
                  hasNumber ? styles.valid : styles.invalid,
                ]}
              >
                Contiene un número
              </Text>
            </View>
            <View style={styles.requirementItem}>
              <Ionicons
                name={hasUpper ? "checkmark-circle" : "close-circle"}
                size={16}
                color={hasUpper ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirement,
                  hasUpper ? styles.valid : styles.invalid,
                ]}
              >
                Letra mayúscula
              </Text>
            </View>
            <View style={styles.requirementItem}>
              <Ionicons
                name={hasLower ? "checkmark-circle" : "close-circle"}
                size={16}
                color={hasLower ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirement,
                  hasLower ? styles.valid : styles.invalid,
                ]}
              >
                Letra minúscula
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Confirmar contraseña</Text>
          <View
            style={[
              styles.inputContainer,
              { borderColor: confirmFocused ? "#b1762d" : "#ccc" },
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={confirmFocused ? "#D68D3B" : "#888"}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.inputWithIcon}
              placeholder="Confirma tu nueva contraseña"
              placeholderTextColor="#d3a679"
              secureTextEntry={!showConfirm}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onFocus={() => setConfirmFocused(true)}
              onBlur={() => setConfirmFocused(false)}
            />
            <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
              <Ionicons
                name={showConfirm ? "eye-off" : "eye"}
                size={22}
                color="#666"
                style={{ paddingLeft: 8 }}
              />
            </TouchableOpacity>
          </View>

          {confirmPassword && newPassword !== confirmPassword && (
            <View style={styles.errorContainer}>
              <Ionicons name="warning" size={14} color="#FF6B6B" />
              <Text style={styles.errorText}>Las contraseñas no coinciden</Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.boton,
              (!allValid ||
                newPassword !== confirmPassword ||
                !newPassword ||
                !confirmPassword ||
                isLoading) &&
                styles.botonDisabled,
            ]}
            onPress={handleResetPassword}
            disabled={
              !allValid ||
              newPassword !== confirmPassword ||
              !newPassword ||
              !confirmPassword ||
              isLoading
            }
          >
            <Text style={styles.botonTexto}>
              {isLoading ? (
                <>
                  <Ionicons name="reload" size={16} color="#fff" />{" "}
                  Actualizando...
                </>
              ) : (
                <>
                  <Ionicons name="shield-checkmark" size={16} color="#fff" />{" "}
                  Cambiar contraseña
                </>
              )}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
    justifyContent: "center",
  },
  backButton: {
    position: "absolute",
    top: 48,
    left: 20,
    padding: 8,
    zIndex: 1,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  iconContainer: {
    marginBottom: 24,
  },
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
    shadowOffset: {
      width: 0,
      height: 4,
    },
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
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    color: "#888",
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    color: "#D68D3B",
  },
  form: {
    marginBottom: 32,
  },
  label: {
    fontSize: 15,
    marginBottom: 4,
    color: "#333",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  inputIcon: {
    marginRight: 10,
  },
  inputWithIcon: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
    color: "#333",
  },
  requirements: {
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  requirement: {
    fontSize: 14,
    marginLeft: 8,
    fontWeight: "500",
  },
  valid: {
    color: "#22C55E",
  },
  invalid: {
    color: "#EF4444",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  errorText: {
    fontSize: 13,
    color: "#FF6B6B",
    marginLeft: 6,
    fontWeight: "500",
  },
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
    marginTop: 16,
  },
  botonDisabled: {
    opacity: 0.5,
    backgroundColor: "#CCC",
  },
  botonTexto: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});
