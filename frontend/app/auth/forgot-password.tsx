// app/auth/forgot-password.tsx
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { enviarCorreoRecuperacion } from "../services/recovery";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const fadeAnimation = useRef(new Animated.Value(0)).current;
  const slideAnimation = useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnimation, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEnviar = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      Alert.alert("❌ Error", "Por favor ingresa tu correo electrónico");
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      Alert.alert("❌ Error", "Por favor ingresa un correo válido");
      return;
    }

    setIsLoading(true);
    try {
      await enviarCorreoRecuperacion(trimmedEmail);

      Alert.alert(
        "✅ Código enviado",
        "Hemos enviado un código de verificación a tu correo. Revisa también tu carpeta de spam.",
        [
          {
            text: "Continuar",
            onPress: () =>
              router.push({
                pathname: "/auth/token-confirm",
                params: { email: trimmedEmail },
              }),
          },
        ]
      );
    } catch (err: any) {
      console.error("Error al enviar correo:", err);
      Alert.alert(
        "❌ Error",
        err?.response?.data?.message ||
          "No se pudo enviar el código. Verifica que tu correo sea correcto."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color="#D68D3B" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.inner}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnimation,
              transform: [{ translateY: slideAnimation }],
            },
          ]}
        >
          <View style={styles.header}>
            {/* Icono principal mejorado */}
            <View style={styles.iconContainer}>
              <View style={styles.iconCircle}>
                <View style={styles.iconInner}>
                  <Ionicons name="key" size={28} color="#D68D3B" />
                </View>
                <View style={styles.iconGlow} />
              </View>
            </View>

            <Text style={styles.title}>¿Olvidaste tu contraseña?</Text>
            <Text style={styles.subtitle}>
              No te preocupes, ingresa tu correo electrónico y te enviaremos un
              código para recuperar tu cuenta
            </Text>
          </View>

          <View style={styles.form}>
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
                placeholder="Ingresa tu correo electrónico"
                placeholderTextColor="#d3a679"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                editable={!isLoading}
              />
              {email.length > 0 && (
                <TouchableOpacity
                  onPress={() => setEmail("")}
                  style={styles.clearButton}
                >
                  <Ionicons name="close-circle" size={20} color="#CCC" />
                </TouchableOpacity>
              )}
            </View>

            {email && !validateEmail(email) && (
              <View style={styles.errorContainer}>
                <Ionicons name="warning" size={14} color="#FF6B6B" />
                <Text style={styles.errorText}>
                  Por favor ingresa un correo válido
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.boton,
                (isLoading || !email || !validateEmail(email)) &&
                  styles.botonDisabled,
              ]}
              onPress={handleEnviar}
              disabled={isLoading || !email || !validateEmail(email)}
            >
              <Text style={styles.botonTexto}>
                {isLoading ? (
                  <>
                    <Ionicons name="reload" size={16} color="#fff" />{" "}
                    Enviando...
                  </>
                ) : (
                  <>
                    <Ionicons name="send" size={16} color="#fff" /> Enviar
                    código
                  </>
                )}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            

            <View style={styles.loginContainer}>
              <Text style={styles.textoSecundario}>
                ¿Recordaste tu contraseña?{" "}
              </Text>
              <TouchableOpacity onPress={() => router.push("/auth/login")}>
                <Text style={styles.link}>Iniciar sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFBFC",
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
    justifyContent: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  backButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 30,
    left: 20,
    padding: 8,
    zIndex: 1,
    shadowOffset: { width: 0, height: 2 },
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  iconContainer: {
    marginBottom: 24,
    position: "relative",
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#F4D5A7",
    shadowColor: "#D68D3B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  iconInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFF5E6",
    justifyContent: "center",
    alignItems: "center",
  },
  iconGlow: {
    position: "absolute",
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#D68D3B",
    opacity: 0.2,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    color: "#1a1a1a",
    marginBottom: 12,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#666",
    lineHeight: 24,
    paddingHorizontal: 8,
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
  clearButton: {
    padding: 4,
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
    paddingVertical: 18,
    paddingHorizontal: 50,
    borderRadius: 30,
    elevation: 4,
    shadowColor: "#D68D3B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    minWidth: 280,
    alignItems: "center",
    alignSelf: "center",
    marginTop: 16,
  },
  botonDisabled: {
    opacity: 0.5,
    backgroundColor: "#CCC",
    shadowOpacity: 0.1,
  },
  botonTexto: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    gap: 20,
  },
  helpContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F4FD",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#4A90E2",
    gap: 8,
  },
  helpText: {
    fontSize: 14,
    color: "#2B5CB0",
    fontWeight: "500",
    flex: 1,
  },
  loginContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  textoSecundario: {
    fontSize: 15,
    color: "#666",
  },
  link: {
    color: "#007bff",
    fontWeight: "600",
    fontSize: 15,
  },
});
