import React, { useState, useRef, useEffect } from "react";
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
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/axios";

export default function VerifyTokenScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [digits, setDigits] = useState<string[]>(new Array(8).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const inputs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  const handleChange = (text: string, index: number) => {
    const val = text.slice(-1).toUpperCase();
    const newDigits = [...digits];
    newDigits[index] = val;
    setDigits(newDigits);
    if (val && index < 7) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (text: string, index: number) => {
    if (text === "" && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const raw = digits.join("");
    const token = raw.trim().toUpperCase();

    if (token.length !== 8) {
      return Alert.alert("Error", "Ingresa los 8 caracteres del código");
    }

    setIsLoading(true);
    try {
      console.log("🟢 Verificando token:", { email, token });
      await api.post("/verify-token", { email, token });

      Alert.alert("✓ Código válido", undefined, [
        {
          text: "OK",
          onPress: () =>
            router.push({
              pathname: "/auth/reset-password",
              params: { email, token },
            }),
        },
      ]);
    } catch (err: any) {
      Alert.alert(
        "Error",
        err.response?.data?.message || "Token inválido o expirado"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resendCode = () => {
    Alert.alert(
      "Reenviar código",
      "¿Deseas recibir un nuevo código de verificación?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Reenviar", onPress: () => {
          // Aquí podrías llamar a la función para reenviar el código
          Alert.alert("Éxito", "Código reenviado a tu correo");
        }}
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={22} color="#D68D3B" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 15}
      >
        <View style={styles.header}>
          {/* Icono principal */}
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Ionicons name="shield-checkmark-outline" size={48} color="#D68D3B" />
            </View>
          </View>

          <Text style={styles.title}>Verificar código</Text>
          <Text style={styles.subtitle}>
            Hemos enviado un código de 8 caracteres a
          </Text>
          <Text style={styles.email}>{email}</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Ingresa el código de verificación</Text>
          <View style={styles.codeContainer}>
            {digits.map((d, i) => (
              <TextInput
                key={i}
                ref={(ref) => {
                  inputs.current[i] = ref;
                }}
                style={[
                  styles.digitInput,
                  d ? styles.digitInputFilled : null
                ]}
                maxLength={1}
                keyboardType="default"
                autoCapitalize="characters"
                value={d}
                onChangeText={(t) => handleChange(t, i)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace') {
                    handleBackspace(d, i);
                  }
                }}
              />
            ))}
          </View>

          <TouchableOpacity 
            style={[styles.boton, isLoading && styles.botonDisabled]} 
            onPress={handleVerify}
            disabled={isLoading}
          >
            <Text style={styles.botonTexto}>
              {isLoading ? "Verificando..." : "Verificar código"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.textoSecundario}>¿No recibiste el código?</Text>
          <TouchableOpacity onPress={resendCode}>
            <Text style={styles.link}>Reenviar código</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 20,
    padding: 8,
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF5E6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F4D5A7',
    shadowColor: '#D68D3B',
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
    fontWeight: '600',
    textAlign: 'center',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    color: '#888',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    color: '#D68D3B',
  },
  form: {
    marginBottom: 32,
  },
  label: {
    fontSize: 15,
    marginBottom: 16,
    color: '#333',
    textAlign: 'center',
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  digitInput: {
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 12,
    width: 40,
    height: 56,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    backgroundColor: '#FAFAFA',
    color: '#333',
  },
  digitInputFilled: {
    borderColor: '#D68D3B',
    backgroundColor: '#FFF5E6',
  },
  boton: {
    backgroundColor: '#D68D3B',
    paddingVertical: 16,
    paddingHorizontal: 50,
    borderRadius: 30,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    minWidth: 280,
    alignItems: 'center',
    alignSelf: 'center',
  },
  botonDisabled: {
    opacity: 0.7,
  },
  botonTexto: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: 8,
  },
  textoSecundario: {
    fontSize: 15,
    color: '#333',
    textAlign: 'center',
  },
  link: {
    color: '#007bff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});