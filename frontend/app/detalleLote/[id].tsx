import { useEffect, useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Dimensions,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import api from "../services/axios"; // asegúrate de que este archivo esté bien configurado
import { Image } from "react-native";

const { width } = Dimensions.get("window");

type Lote = {
  _id: string;
  productorId: string;
  granja: string;
  tipoHuevo: string;
  numeroLote: string;
  fechaRecoleccion: string;
  fechaEmpaque: string;
  fechaSalida: string;
  tamano: string;
  lugarEmpaque: string;
  cantidadPorCaja: number;
  puntoVenta: string;
  qrCode: string;
};

export default function DetalleLote() {
  const { id } = useLocalSearchParams();
  const [lote, setLote] = useState<Lote | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      api
        .get(`/lotes/${id}`)
        .then((res) => {
          setLote(res.data); // <-- asegúrate que tu backend devuelva { lote: {...} }
        })
        .catch((err) => {
          console.error("Error al obtener lote:", err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color="#E18B3A" />
          <Text style={styles.loadingText}>Cargando datos del lote...</Text>
        </View>
      </View>
    );
  }

  if (!lote) {
    return (
      <View style={styles.errorContainer}>
        <View style={styles.errorContent}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Lote no encontrado</Text>
          <Text style={styles.errorText}>
            No se pudo cargar la información del lote solicitado.
          </Text>
        </View>
      </View>
    );
  }
  console.log("QR desde backend:", lote.qrCode);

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
    return iconMap[tipo.toLowerCase()] || iconMap["default"];
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Detalle del Lote</Text>
        <Text style={styles.headerSubtitle}>#{lote.numeroLote}</Text>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Información Principal */}
        <View style={styles.mainInfoCard}>
          <View style={styles.mainInfoHeader}>
            <View style={styles.typeContainer}>
              <Text style={styles.typeIcon}>{getTypeIcon(lote.tipoHuevo)}</Text>
              <Text style={styles.typeText}>{lote.tipoHuevo}</Text>
            </View>
          </View>

          <View style={styles.mainInfoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Granja</Text>
              <Text style={styles.infoValue}>{lote.granja}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Tamaño</Text>
              <Text style={styles.infoValue}>{lote.tamano}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Cantidad/Caja</Text>
              <Text style={styles.infoValue}>{lote.cantidadPorCaja}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Destino</Text>
              <Text style={styles.infoValue}>{lote.puntoVenta}</Text>
            </View>
          </View>
        </View>

        {/* Fechas */}
        <View style={styles.datesCard}>
          <Text style={styles.cardTitle}>📅 Cronología</Text>

          <View style={styles.dateItem}>
            <View style={styles.dateDot} />
            <View style={styles.dateContent}>
              <Text style={styles.dateLabel}>Recolección</Text>
              <Text style={styles.dateValue}>
                {formatDate(lote.fechaRecoleccion)}
              </Text>
            </View>
          </View>

          <View style={styles.dateLine} />

          <View style={styles.dateItem}>
            <View style={styles.dateDot} />
            <View style={styles.dateContent}>
              <Text style={styles.dateLabel}>Empaque</Text>
              <Text style={styles.dateValue}>
                {formatDate(lote.fechaEmpaque)}
              </Text>
            </View>
          </View>

          <View style={styles.dateLine} />

          <View style={styles.dateItem}>
            <View style={styles.dateDot} />
            <View style={styles.dateContent}>
              <Text style={styles.dateLabel}>Salida</Text>
              <Text style={styles.dateValue}>
                {formatDate(lote.fechaSalida)}
              </Text>
            </View>
          </View>
        </View>

        {/* Código QR */}
        <View style={styles.qrCard}>
          <Text style={styles.cardTitle}>📱 Código QR</Text>
          <View style={styles.qrContainer}>
            <Image source={{ uri: lote.qrCode }} style={styles.qrImage} />
            <Text style={styles.qrText}>
              Escanea para ver información completa
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    backgroundColor: "#E18B3A",
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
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
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  errorContainer: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  errorContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
  },
  mainInfoCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  mainInfoHeader: {
    marginBottom: 20,
  },
  typeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    alignSelf: "flex-start",
  },
  typeIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  typeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    textTransform: "capitalize",
  },
  mainInfoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  infoItem: {
    width: "48%",
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 16,
    color: "#1a1a1a",
    fontWeight: "600",
  },
  datesCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 20,
  },
  dateItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateDot: {
    width: 12,
    height: 12,
    backgroundColor: "#E18B3A",
    borderRadius: 6,
    marginRight: 16,
  },
  dateContent: {
    flex: 1,
    paddingVertical: 8,
  },
  dateLabel: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 16,
    color: "#1a1a1a",
    fontWeight: "600",
  },
  dateLine: {
    width: 2,
    height: 20,
    backgroundColor: "#e2e8f0",
    marginLeft: 5,
    marginVertical: 4,
  },
  qrCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  qrContainer: {
    alignItems: "center",
  },
  qrImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  qrText: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
  },
});
