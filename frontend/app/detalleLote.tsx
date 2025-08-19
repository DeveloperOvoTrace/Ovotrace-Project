import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Alert,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

const { width } = Dimensions.get("window");

export default function DetalleLote() {
  const router = useRouter();
  const { id, granja, numeroLote, fechaRecoleccion, fechaEmpaque, tipoHuevo, tamano, lugarEmpaque, cantidadPorCaja, fechaSalida, puntoVenta, qr } = useLocalSearchParams();

  const guardarImagen = async () => {
    try {
      const filename = FileSystem.documentDirectory + 'codigo_qr.png';
      const base64Data = qr?.toString().replace('data:image/png;base64,', '');

      await FileSystem.writeAsStringAsync(filename, base64Data!, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'No se pudo guardar la imagen');
        return;
      }

      const asset = await MediaLibrary.createAssetAsync(filename);
      await MediaLibrary.createAlbumAsync('Ovotrace', asset, false);
      Alert.alert('Éxito', 'Código QR guardado en tu galería');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Hubo un problema al guardar la imagen');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getTypeIcon = (tipo: string) => {
    const iconMap: { [key: string]: string } = {
      organico: "🌱",
      "libre pastoreo": "🐓",
      convencional: "🥚",
      default: "📦",
    };
    return iconMap[tipo?.toLowerCase()] || iconMap["default"];
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Detalles del Lote</Text>
        <Text style={styles.headerSubtitle}>#{numeroLote}</Text>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Información Principal */}
        <View style={styles.mainInfoCard}>
          <View style={styles.typeContainer}>
            <Text style={styles.typeIcon}>{getTypeIcon(tipoHuevo?.toString() || "")}</Text>
            <Text style={styles.typeText}>{tipoHuevo}</Text>
          </View>

          <View style={styles.mainInfoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Granja</Text>
              <Text style={styles.infoValue}>{granja}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Tamaño</Text>
              <Text style={styles.infoValue}>{tamano}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Cantidad por Caja</Text>
              <Text style={styles.infoValue}>{cantidadPorCaja}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Lugar de Empaque</Text>
              <Text style={styles.infoValue}>{lugarEmpaque}</Text>
            </View>
          </View>

          <View style={styles.destinationSection}>
            <Text style={styles.infoLabel}>Punto de Venta</Text>
            <Text style={styles.infoValue}>{puntoVenta}</Text>
          </View>
        </View>

        {/* Fechas */}
        <View style={styles.datesCard}>
          <Text style={styles.cardTitle}>📅 Cronología del Lote</Text>

          <View style={styles.dateItem}>
            <View style={styles.dateDot} />
            <View style={styles.dateContent}>
              <Text style={styles.dateLabel}>Fecha de Recolección</Text>
              <Text style={styles.dateValue}>
                {formatDate(fechaRecoleccion?.toString() || "")}
              </Text>
            </View>
          </View>

          <View style={styles.dateLine} />

          <View style={styles.dateItem}>
            <View style={styles.dateDot} />
            <View style={styles.dateContent}>
              <Text style={styles.dateLabel}>Fecha de Empaque</Text>
              <Text style={styles.dateValue}>
                {formatDate(fechaEmpaque?.toString() || "")}
              </Text>
            </View>
          </View>

          <View style={styles.dateLine} />

          <View style={styles.dateItem}>
            <View style={styles.dateDot} />
            <View style={styles.dateContent}>
              <Text style={styles.dateLabel}>Fecha de Salida</Text>
              <Text style={styles.dateValue}>
                {formatDate(fechaSalida?.toString() || "")}
              </Text>
            </View>
          </View>
        </View>

        {/* Código QR */}
        <View style={styles.qrCard}>
          <Text style={styles.cardTitle}>📱 Código QR Generado</Text>
          <View style={styles.qrContainer}>
            <Image 
              source={{ uri: qr?.toString() }} 
              style={styles.qrImage}
              resizeMode="contain"
            />
            <Text style={styles.qrText}>
              Escanea para ver información completa
            </Text>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={guardarImagen}>
            <Text style={styles.saveButtonText}>💾 Guardar QR en galería</Text>
          </TouchableOpacity>
        </View>

        {/* Botón de regreso */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Volver</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#D68D3B",
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#ffffff",
    textAlign: "center",
    opacity: 0.9,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  mainInfoCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderColor: "#eee",
    borderWidth: 1,
  },
  typeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#eee",
  },
  typeIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  typeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textTransform: "capitalize",
  },
  mainInfoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  infoItem: {
    width: "48%",
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: "#555",
    fontWeight: "500",
  },
  destinationSection: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  datesCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderColor: "#eee",
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  dateItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateDot: {
    width: 12,
    height: 12,
    backgroundColor: "#D68D3B",
    borderRadius: 6,
    marginRight: 16,
  },
  dateContent: {
    flex: 1,
    paddingVertical: 8,
  },
  dateLabel: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 16,
    color: "#555",
    fontWeight: "500",
  },
  dateLine: {
    width: 2,
    height: 20,
    backgroundColor: "#eee",
    marginLeft: 5,
    marginVertical: 4,
  },
  qrCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderColor: "#eee",
    borderWidth: 1,
  },
  qrContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  qrImage: {
    width: 200,
    height: 200,
    borderRadius: 10,
    marginBottom: 16,
  },
  qrText: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    fontWeight: "500",
  },
  saveButton: {
    backgroundColor: "#D68D3B",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  backButton: {
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
  },
  backButtonText: {
    color: "#666",
    fontSize: 14,
    fontWeight: "600",
  },
});