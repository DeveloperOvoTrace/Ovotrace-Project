import { QRCode } from "@masumdev/rn-qrcode";
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { obtenerLotesRequest } from "../services/lote";

interface Lote {
  _id: string;
  granja: string;
  numeroLote: string;
  tipoHuevo: string;
  tamano: string;
  lugarEmpaque: string;
  cantidadPorCaja: number;
  puntoVenta: string;
  fechaRecoleccion: string;
  fechaEmpaque: string;
  fechaSalida: string;
  qrCode: string;
}

const { width } = Dimensions.get("window");
const ITEMS_PER_PAGE = 10; // Número de lotes por página

const Header = ({ totalLotes, currentPage, totalPages }: {
  totalLotes: number;
  currentPage: number;
  totalPages: number;
}) => (
  <View style={styles.header}>
    <Text style={styles.headerTitle}>Mis Lotes</Text>
    <Text style={styles.headerSubtitle}>
      {totalLotes > 0 ? `${totalLotes} lotes registrados` : "Historial de producción"}
    </Text>
    {totalPages > 1 && (
      <Text style={styles.headerPagination}>
        Página {currentPage} de {totalPages}
      </Text>
    )}
  </View>
);

const PaginationControls = ({ 
  currentPage, 
  totalPages, 
  onPageChange, 
  loading 
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  loading: boolean;
}) => {
  if (totalPages <= 1) return null;

  return (
    <View style={styles.paginationWrapper}>
      {/* Controles de navegación principal */}
      <View style={styles.paginationContainer}>
        <TouchableOpacity
          style={[
            styles.navButton,
            (currentPage === 1 || loading) && styles.disabledNavButton
          ]}
          onPress={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || loading}
        >
          <Text style={[
            styles.navButtonText,
            (currentPage === 1 || loading) && styles.disabledNavText
          ]}>
            ← Anterior
          </Text>
        </TouchableOpacity>

        <View style={styles.currentPageContainer}>
          <Text style={styles.currentPageText}>
            {currentPage} de {totalPages}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.navButton,
            (currentPage === totalPages || loading) && styles.disabledNavButton
          ]}
          onPress={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || loading}
        >
          <Text style={[
            styles.navButtonText,
            (currentPage === totalPages || loading) && styles.disabledNavText
          ]}>
            Siguiente →
          </Text>
        </TouchableOpacity>
      </View>

      {/* Texto adicional */}
      <Text style={styles.paginationFooterText}>Ir a página:</Text>
    </View>
  );
};

const EmptyState = () => (
  <View style={styles.emptyContainer}>
    <View style={styles.emptyIconContainer}>
      <Text style={styles.emptyIcon}>📦</Text>
    </View>
    <Text style={styles.emptyTitle}>Sin lotes registrados</Text>
    <Text style={styles.emptyText}>
      Aún no has creado ningún lote.{"\n"}
      ¡Empieza registrando tu primera producción!
    </Text>
  </View>
);

const LoadingIndicator = ({ text = "Cargando lotes..." }) => (
  <View style={styles.loadingContainer}>
    <View style={styles.loadingSpinner}>
      <ActivityIndicator size="large" color="#D68D3B" />
    </View>
    <Text style={styles.loadingText}>{text}</Text>
  </View>
);

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getTypeIcon = (tipoHuevo: string) => {
  switch (tipoHuevo) {
    case "Orgánico":
      return "🌱";
    case "Libre pastoreo":
      return "🐔";
    case "Granja convencional":
      return "🏭";
    default:
      return "🥚";
  }
};

const getSizeColor = (tamano: string) => {
  const colors = {
    S: "#FF6B6B",
    M: "#4ECDC4",
    L: "#45B7D1",
    XL: "#96CEB4",
    NE: "#FFEAA7",
  };
  return colors[tamano] || "#D68D3B";
};

export default function Lote() {
  const router = useRouter();
  const [allLotes, setAllLotes] = useState<Lote[]>([]);
  const [displayLotes, setDisplayLotes] = useState<Lote[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageLoading, setPageLoading] = useState(false);

  const updateDisplayLotes = useCallback((lotes: Lote[], page: number) => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const paginatedLotes = lotes.slice(startIndex, endIndex);
    const totalPagesCalculated = Math.ceil(lotes.length / ITEMS_PER_PAGE);
    
    setDisplayLotes(paginatedLotes);
    setTotalPages(totalPagesCalculated);
  }, []);

  const loadLotes = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      
      const data = await obtenerLotesRequest();
      setAllLotes(data);
      updateDisplayLotes(data, 1);
      setCurrentPage(1);
    } catch (e) {
      console.error("Error cargando lotes:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [updateDisplayLotes]);

  const handlePageChange = useCallback(async (newPage: number) => {
    if (newPage === currentPage || newPage < 1 || newPage > totalPages) return;
    
    setPageLoading(true);
    
    // Simular un pequeño delay para mejor UX
    setTimeout(() => {
      updateDisplayLotes(allLotes, newPage);
      setCurrentPage(newPage);
      setPageLoading(false);
    }, 300);
  }, [currentPage, totalPages, allLotes, updateDisplayLotes]);

  const handleRefresh = useCallback(() => {
    loadLotes(true);
  }, [loadLotes]);

  useEffect(() => {
    loadLotes();
  }, [loadLotes]);

  const renderLoteItem = ({ item, index }: { item: Lote; index: number }) => (
    <View style={[styles.card, { marginTop: index === 0 ? 10 : 0 }]}>
      <View style={styles.cardHeader}>
        <View style={styles.loteInfo}>
          <View style={styles.loteBadge}>
            <Text style={styles.loteNumber}>#{item.numeroLote}</Text>
          </View>
          <View style={styles.typeContainer}>
            <Text style={styles.typeIcon}>{getTypeIcon(item.tipoHuevo)}</Text>
            <Text style={styles.typeText}>{item.tipoHuevo}</Text>
          </View>
        </View>
        <View
          style={[
            styles.sizeBadge,
            { backgroundColor: getSizeColor(item.tamano) },
          ]}
        >
          <Text style={styles.sizeText}>{item.tamano}</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Granja:</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
              {item.granja}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Recolección:</Text>
            <Text style={styles.infoValue}>
              {formatDate(item.fechaRecoleccion)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Cantidad:</Text>
            <Text style={styles.infoValue}>
              {item.cantidadPorCaja} huevos/caja
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Destino:</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
              {item.puntoVenta}
            </Text>
          </View>
        </View>

        <View style={styles.qrSection}>
          <View style={styles.qrContainer}>
            <Image
              source={{ uri: item.qrCode }}
              style={styles.qrCode}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.qrLabel}>QR Code</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() =>
            router.push({
              pathname: "/detalleLote",
              params: {
                id: item._id,
                granja: item.granja,
                numeroLote: item.numeroLote,
                tipoHuevo: item.tipoHuevo,
                tamano: item.tamano,
                lugarEmpaque: item.lugarEmpaque,
                cantidadPorCaja: item.cantidadPorCaja.toString(),
                puntoVenta: item.puntoVenta,
                fechaRecoleccion: item.fechaRecoleccion,
                fechaEmpaque: item.fechaEmpaque,
                fechaSalida: item.fechaSalida,
                qr: item.qrCode,
              },
            })
          }
        >
          <Text style={styles.detailsButtonText}>Ver Detalles</Text>
          <Text style={styles.detailsButtonIcon}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#D68D3B" />
        <Header totalLotes={0} currentPage={1} totalPages={1} />
        <LoadingIndicator />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#D68D3B" />
      <Header 
        totalLotes={allLotes.length} 
        currentPage={currentPage} 
        totalPages={totalPages} 
      />

      {pageLoading && (
        <View style={styles.pageLoadingOverlay}>
          <ActivityIndicator size="small" color="#D68D3B" />
          <Text style={styles.pageLoadingText}>Cambiando página...</Text>
        </View>
      )}

      <FlatList
        data={displayLotes}
        keyExtractor={(item) => item._id}
        renderItem={renderLoteItem}
        contentContainerStyle={[
          styles.listContainer,
          displayLotes.length === 0 && styles.emptyListContainer
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#D68D3B"]}
            tintColor="#D68D3B"
            progressBackgroundColor="#F8F9FA"
          />
        }
        ListEmptyComponent={<EmptyState />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListFooterComponent={() => (
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            loading={pageLoading}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    backgroundColor: "#D68D3B",
    paddingVertical: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#F4E4C1",
    textAlign: "center",
    opacity: 0.9,
  },
  headerPagination: {
    fontSize: 14,
    color: "#F4E4C1",
    textAlign: "center",
    opacity: 0.8,
    marginTop: 4,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  separator: {
    height: 15,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginVertical: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderLeftWidth: 4,
    borderLeftColor: "#D68D3B",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  loteInfo: {
    flex: 1,
  },
  loteBadge: {
    backgroundColor: "#FFF8F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "#D68D3B",
    marginBottom: 8,
  },
  loteNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#B8621B",
  },
  typeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  typeIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  typeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  sizeBadge: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sizeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  cardContent: {
    flexDirection: "row",
    marginBottom: 15,
  },
  infoSection: {
    flex: 1,
    paddingRight: 15,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 13,
    color: "#666",
    width: 100,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 13,
    color: "#333",
    fontWeight: "600",
    flex: 1,
  },
  qrSection: {
    alignItems: "center",
    justifyContent: "center",
  },
  qrContainer: {
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  qrCode: {
    width: 60,
    height: 60,
  },
  qrLabel: {
    fontSize: 10,
    color: "#999",
    marginTop: 4,
    fontWeight: "500",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  detailsButton: {
    backgroundColor: "#D68D3B",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: "#D68D3B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    marginRight: 6,
  },
  detailsButtonIcon: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  loadingSpinner: {
    backgroundColor: "#fff",
    borderRadius: 50,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  pageLoadingOverlay: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  pageLoadingText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    backgroundColor: "#FFF8F0",
    borderRadius: 40,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#F4E4C1",
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#B8621B",
    marginBottom: 12,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
  },
  // Estilos de paginación
  paginationWrapper: {
    paddingTop: 20,
    paddingBottom: 20,
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  navButton: {
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  disabledNavButton: {
    backgroundColor: "#F0F0F0",
    borderColor: "#D0D0D0",
  },
  navButtonText: {
    color: "#333",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  disabledNavText: {
    color: "#999",
  },
  currentPageContainer: {
    backgroundColor: "#FFF8F0",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#D68D3B",
  },
  currentPageText: {
    color: "#D68D3B",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  paginationFooterText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 12,
    fontWeight: "500",
  },
});