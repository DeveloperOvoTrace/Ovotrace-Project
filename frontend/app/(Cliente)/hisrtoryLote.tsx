import React, { useEffect, useState, useRef } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  Dimensions,
  TouchableOpacity,
  Animated
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { getScanHistory } from "../services/scanHistory";

const { width } = Dimensions.get("window");

export default function HistoryLote() {
  const [history, setHistory] = useState<any[]>([]);
  const router = useRouter();
  
  // Animaciones de entrada/salida de la pantalla
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    getScanHistory()
      .then(setHistory)
      .catch(() => {});
  }, []);

  // Animación de entrada al enfocar la pantalla
  useFocusEffect(
    React.useCallback(() => {
      // Resetear valores
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
      
      // Animación de entrada suave
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Cleanup - animación de salida
      return () => {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: -30,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      };
    }, [])
  );

  if (history.length === 0) {
    return (
      <Animated.View 
        style={[
          styles.container,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mis Lotes Escaneados</Text>
          <Text style={styles.headerSubtitle}>No hay lotes registrados</Text>
        </View>
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
          </View>
          <Text style={styles.emptyTitle}>No hay historial</Text>
          <Text style={styles.emptySubtitle}>
            Los escaneos que realices aparecerán aquí
          </Text>
        </View>
      </Animated.View>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isToday = date.toDateString() === today.toDateString();
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isToday) {
      return `Hoy, ${date.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    } else if (isYesterday) {
      return `Ayer, ${date.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    } else {
      return date.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  };

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mis Lotes Escaneados</Text>
        <Text style={styles.headerSubtitle}>
          {history.length}{" "}
          {history.length === 1 ? "lote registrado" : "lotes registrados"}
        </Text>
      </View>
      
      <Animated.FlatList
        data={history}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        style={{ opacity: fadeAnim }}
        renderItem={({ item, index }) => (
          <AnimatedHistoryItem
            item={item}
            index={index}
            formatDate={formatDate}
            isFirst={index === 0}
            isLast={index === history.length - 1}
            onPress={(loteId) => {
              console.log("🔍 Navegando al lote:", loteId);
              router.push(`/detalleLote/${loteId}`);
            }}
          />
        )}
      />
    </Animated.View>
  );
}

// Componente animado para cada item del historial
const AnimatedHistoryItem = ({ 
  item, 
  index, 
  formatDate, 
  isFirst, 
  isLast,
  onPress 
}: {
  item: any;
  index: number;
  formatDate: (date: string) => string;
  isFirst: boolean;
  isLast: boolean;
  onPress: (loteId: string) => void;
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const itemFadeAnim = useRef(new Animated.Value(0)).current;
  const itemSlideAnim = useRef(new Animated.Value(30)).current;

  // Animación de entrada escalonada para cada item
  useEffect(() => {
    const delay = index * 100; // Delay progresivo para cada item
    
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(itemFadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(itemSlideAnim, {
          toValue: 0,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);
  }, []);

  const handlePressIn = () => {
    // Animación de press (escala hacia abajo y reduce opacidad)
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0.7,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    // Animación de release (vuelve al tamaño normal)
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePress = () => {
    // Animación especial de tap (efecto rebote)
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 400,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Obtener el ID del lote para navegar
    const loteId = item?.loteId?._id || item?.loteId;
    console.log(`Tapped on lote:`, item);
    console.log(`LoteId para navegar:`, loteId);
    
    if (loteId && onPress) {
      onPress(loteId);
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
    >
      <Animated.View
        style={[
          styles.item,
          isFirst && styles.firstItem,
          isLast && styles.lastItem,
          {
            opacity: Animated.multiply(opacityAnim, itemFadeAnim),
            transform: [
              { scale: scaleAnim },
              { translateY: itemSlideAnim }
            ],
          },
        ]}
      >
        <View style={styles.itemHeader}>
          <View style={styles.iconContainer}>
            <Text style={styles.itemIcon}>📦</Text>
          </View>
          <View style={styles.itemContent}>
            <Text style={styles.title}>
              Lote {item?.loteId?.numeroLote || item?.loteId?._id}
            </Text>
            <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
          </View>
        </View>
        <View style={styles.statusIndicator}>
          <View style={styles.statusDot} />
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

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
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#ffffff",
    textAlign: "center",
    opacity: 0.9,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
    backgroundColor: "#f8f9fa",
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    backgroundColor: "#e9ecef",
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  item: {
    backgroundColor: "#ffffff",
    marginBottom: 12,
    padding: 18,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  firstItem: {
    marginTop: 12,
  },
  lastItem: {
    marginBottom: 20,
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: "#f1f5f9",
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  itemIcon: {
    fontSize: 22,
  },
  itemContent: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 6,
  },
  date: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "400",
  },
  statusIndicator: {
    alignItems: "center",
  },
  statusDot: {
    width: 10,
    height: 10,
    backgroundColor: "#22c55e",
    borderRadius: 5,
  },
});