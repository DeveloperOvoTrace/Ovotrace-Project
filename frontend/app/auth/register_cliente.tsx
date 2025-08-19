// app/auth/register_cliente.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { registerRequest } from "../../app/services/auth";

export default function RegisterClient() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [name, setName] = useState("");
  const [nameFocused, setNameFocused] = useState(false);

  const [email, setEmail] = useState("");
  const [emailFocused, setEmailFocused] = useState(false);

  const [password, setPassword] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);

  const [confirm, setConfirm] = useState("");
  const [confirmFocused, setConfirmFocused] = useState(false);

  // Validaciones de contraseña
  const isMinLength = password.length >= 6;
  const hasNumber = /\d/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirm) {
      return Alert.alert("Error", "Por favor completa todos los campos.");
    }
    if (password !== confirm) {
      return Alert.alert("Error", "Las contraseñas no coinciden.");
    }
    if (!isMinLength || !hasNumber || !hasUppercase || !hasLowercase) {
      return Alert.alert("Error", "La contraseña no cumple los requisitos.");
    }
    try {
      await registerRequest(name, email, password, "cliente");
      Alert.alert("¡Listo!", "Revisa tu correo para verificar tu cuenta.", [
        {
          text: "OK",
          onPress: () =>
            router.push({
              pathname: "/auth/verify-email",
              params: { email },
            }),
        },
      ]);
    } catch (err: any) {
      console.error(err.response || err);
      const msg = err.response?.data?.message || "Error registrando cliente.";
      Alert.alert("Error", msg);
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
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Header centrado con icono */}
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <View style={styles.iconCircle}>
                <Ionicons name="person-circle-outline" size={48} color="#D68D3B" />
              </View>
            </View>
            <Text style={styles.title}>Registro Cliente</Text>
            <Text style={styles.subtitle}>Crea tu cuenta para continuar</Text>
          </View>

          <View style={styles.form}>
            {/* Nombre */}
            <Text style={styles.label}>Nombre</Text>
            <View
              style={[
                styles.inputContainer,
                { borderColor: nameFocused ? "#b1762d" : "#ccc" },
              ]}
            >
              <Ionicons
                name="person-outline"
                size={20}
                color={nameFocused ? "#D68D3B" : "#888"}
                style={styles.inputIcon}
              />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Tu nombre"
                placeholderTextColor="#d3a679"
                style={styles.inputWithIcon}
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
              />
            </View>

            {/* Correo */}
            <Text style={styles.label}>Correo electrónico</Text>
            <View
              style={[
                styles.inputContainer,
                { borderColor: emailFocused ? "#b1762d" : "#ccc" },
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={20}
                color={emailFocused ? "#D68D3B" : "#888"}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.inputWithIcon}
                value={email}
                onChangeText={setEmail}
                placeholder="email@dominio.com"
                placeholderTextColor="#d3a679"
                keyboardType="email-address"
                autoCapitalize="none"
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                autoCorrect={false}
              />
            </View>

            {/* Contraseña */}
            <Text style={styles.label}>Contraseña</Text>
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
                value={password}
                onChangeText={setPassword}
                placeholder="6+ caracteres"
                placeholderTextColor="#d3a679"
                secureTextEntry={!showPassword}
                style={styles.inputWithIcon}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                textContentType="newPassword"
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={22}
                  color="#666"
                  style={{ paddingLeft: 8 }}
                />
              </TouchableOpacity>
            </View>

            {/* Requisitos de contraseña con íconos */}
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
                  name={hasUppercase ? "checkmark-circle" : "close-circle"}
                  size={16}
                  color={hasUppercase ? "#22C55E" : "#EF4444"}
                />
                <Text
                  style={[
                    styles.requirement,
                    hasUppercase ? styles.valid : styles.invalid,
                  ]}
                >
                  Letra mayúscula
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <Ionicons
                  name={hasLowercase ? "checkmark-circle" : "close-circle"}
                  size={16}
                  color={hasLowercase ? "#22C55E" : "#EF4444"}
                />
                <Text
                  style={[
                    styles.requirement,
                    hasLowercase ? styles.valid : styles.invalid,
                  ]}
                >
                  Letra minúscula
                </Text>
              </View>
            </View>

            {/* Confirmar contraseña */}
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
                value={confirm}
                onChangeText={setConfirm}
                placeholder="Repite la contraseña"
                placeholderTextColor="#d3a679"
                secureTextEntry={!showConfirm}
                style={styles.inputWithIcon}
                onFocus={() => setConfirmFocused(true)}
                onBlur={() => setConfirmFocused(false)}
                textContentType="oneTimeCode"
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowConfirm((v) => !v)}>
                <Ionicons
                  name={showConfirm ? "eye-off" : "eye"}
                  size={22}
                  color="#666"
                  style={{ paddingLeft: 8 }}
                />
              </TouchableOpacity>
            </View>

            {/* Mensaje de error si las contraseñas no coinciden */}
            {!!confirm && password !== confirm && (
              <View style={styles.errorContainer}>
                <Ionicons name="warning" size={14} color="#FF6B6B" />
                <Text style={styles.errorText}>Las contraseñas no coinciden</Text>
              </View>
            )}

            {/* Botón */}
            <TouchableOpacity style={styles.button} onPress={handleRegister}>
              <Text style={styles.buttonText}>
                <Ionicons name="person-add" size={16} color="#fff" />{" "}
                Registrarse
              </Text>
            </TouchableOpacity>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
              <TouchableOpacity onPress={() => router.push("/auth/login")}>
                <Text style={styles.link}>Iniciar sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  keyboardView: {
    flex: 1,
  },
  backButton: {
    position: "absolute",
    top: 48,
    left: 20,
    padding: 8,
    zIndex: 1,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 40,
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
  subtitle: {
    fontSize: 15,
    color: "#888",
    marginTop: 8,
    textAlign: "center",
  },

  form: {
    marginBottom: 32,
  },
  label: {
    fontSize: 15,
    color: "#333",
    marginBottom: 4,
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
    paddingVertical: 12,
    fontSize: 15,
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

  button: {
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
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
    textAlign: "center",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  footerText: {
    fontSize: 15,
    color: "#333",
  },
  link: {
    color: "#007bff",
    fontWeight: "bold",
    fontSize: 15,
  },
});
