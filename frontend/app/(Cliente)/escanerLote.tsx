import {
  OnSuccessfulScanProps,
  QRCodeScanner,
} from "@masumdev/rn-qrcode-scanner";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import { 
  Alert, 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity,
  Animated,
  Dimensions 
} from "react-native";
import { useRouter } from "expo-router";
import { addScanHistory } from "../services/scanHistory";
import api from "../services/axios"; // Usar el axios configurado
import AsyncStorage from "@react-native-async-storage/async-storage";

// Interfaces para TypeScript
interface EggData {
  id: string;
  productorId: string;
  granja: string;
  vacunaciones: {
    bronquitis: boolean;
    newcastle: boolean;
    refuerzo: boolean;
    viruelaAviar: boolean;
    otra: string;
  };
  tipoHuevo: string;
  numeroLote: string;
  fechaRecoleccion: string;
  tamano: string;
  fechaEmpaque: string;
  lugarEmpaque: string;
  cantidadPorCaja: number;
  fechaSalida: string;
  puntoVenta: string;
}

const { width, height } = Dimensions.get('window');

export default function TabTwoScreen() {
  const [data, setData] = useState<OnSuccessfulScanProps>();
  const [showScanner, setShowScanner] = useState(true);
  const [showAROverlay, setShowAROverlay] = useState(false);
  const [eggData, setEggData] = useState<EggData | null>(null);
  const router = useRouter();

  // Función para simular obtener datos del huevo (aquí conectarías con tu API)
  const getEggDataFromLoteId = async (loteId: string): Promise<EggData> => {
    // Simular datos - aquí harías la llamada a tu API
    return {
      id: loteId,
      productorId: "PROD001",
      granja: "Granja San José",
      vacunaciones: {
        bronquitis: true,
        newcastle: true,
        refuerzo: false,
        viruelaAviar: true,
        otra: ""
      },
      tipoHuevo: "Libre de Jaula",
      numeroLote: loteId,
      fechaRecoleccion: "2024-01-15",
      tamano: "Grande",
      fechaEmpaque: "2024-01-16",
      lugarEmpaque: "Planta Procesadora XYZ",
      cantidadPorCaja: 12,
      fechaSalida: "2024-01-17",
      puntoVenta: "Supermercado ABC"
    };
  };

  const handleScan = async (data: OnSuccessfulScanProps) => {
    try {
      const code = data.code?.trim();
      console.log("Datos recibidos del escáner:", data);
      console.log("Código extraído:", code);
      
      if (!code) {
        Alert.alert("Error", "El código QR está vacío o no se pudo leer.");
        return;
      }

      setData(data);
      setShowScanner(false);

      console.log("Código crudo:", code);

      // Intentar parsear como JSON
      let parsed;
      try {
        parsed = JSON.parse(code);
        console.log("✅ JSON parseado exitosamente:", parsed);
      } catch (jsonError) {
        console.log("❌ No es JSON válido:", jsonError);
        // Usar código simple como loteId
        const eggInfo = await getEggDataFromLoteId(code);
        setEggData(eggInfo);
        setShowAROverlay(true);
        return;
      }

      // Verificar el formato del JSON
      let loteId = null;
      
      if (parsed.loteId) {
        // Formato nuevo: {"loteId":"68905f036d44e4e4761d5f48"}
        loteId = parsed.loteId;
        console.log("🔍 ID del lote a buscar:", loteId);
        
        // Llamar al backend para obtener datos completos usando axios configurado
        try {
          console.log("🔍 Llamando a API con ID:", loteId);
          const response = await api.get(`/lotes/${loteId}`);
          const loteData = response.data;
          console.log("✅ Datos del lote obtenidos de la BD:", loteData);
          
          // Mapear datos del backend a nuestro formato
          const eggInfo: EggData = {
            id: loteData._id || loteData.id,
            productorId: loteData.productorId || '',
            granja: loteData.granja || 'Sin información',
            vacunaciones: {
              bronquitis: loteData.vacunaciones?.bronquitis || false,
              newcastle: loteData.vacunaciones?.newcastle || false,
              refuerzo: loteData.vacunaciones?.refuerzo || false,
              viruelaAviar: loteData.vacunaciones?.viruelaAviar || false,
              otra: loteData.vacunaciones?.otra || ''
            },
            tipoHuevo: loteData.tipoHuevo || 'Sin información',
            numeroLote: loteData.numeroLote || 'Sin número',
            fechaRecoleccion: loteData.fechaRecoleccion || '',
            tamano: loteData.tamano || 'Sin información',
            fechaEmpaque: loteData.fechaEmpaque || '',
            lugarEmpaque: loteData.lugarEmpaque || 'Sin información',
            cantidadPorCaja: loteData.cantidadPorCaja || 0,
            fechaSalida: loteData.fechaSalida || '',
            puntoVenta: loteData.puntoVenta || 'Sin información'
          };
          
          console.log("✅ Datos mapeados para AR:", eggInfo);
          setEggData(eggInfo);
          setShowAROverlay(true);
          return;
          
        } catch (apiError) {
          console.error("❌ Error obteniendo datos del lote:", apiError);
          Alert.alert("Error", "No se pudo obtener la información del lote desde el servidor.");
          setShowScanner(true);
          return;
        }
      } 
      else if (parsed.numeroLote) {
        // Formato anterior: JSON completo con toda la info
        const eggInfo: EggData = {
          id: parsed.id || '',
          productorId: parsed.productorId || '',
          granja: parsed.granja || 'Sin información',
          vacunaciones: {
            bronquitis: parsed.vacunaciones?.bronquitis || false,
            newcastle: parsed.vacunaciones?.newcastle || false,
            refuerzo: parsed.vacunaciones?.refuerzo || false,
            viruelaAviar: parsed.vacunaciones?.viruelaAviar || false,
            otra: parsed.vacunaciones?.otra || ''
          },
          tipoHuevo: parsed.tipoHuevo || 'Sin información',
          numeroLote: String(parsed.numeroLote) || 'Sin número',
          fechaRecoleccion: parsed.fechaRecoleccion || '',
          tamano: parsed.tamano || 'Sin información',
          fechaEmpaque: parsed.fechaEmpaque || '',
          lugarEmpaque: parsed.lugarEmpaque || 'Sin información',
          cantidadPorCaja: parsed.cantidadPorCaja || 0,
          fechaSalida: parsed.fechaSalida || '',
          puntoVenta: parsed.puntoVenta || 'Sin información'
        };
        
        setEggData(eggInfo);
        setShowAROverlay(true);
        return;
      } 
      else {
        // JSON sin formato reconocido
        console.log("❌ JSON no tiene formato reconocido");
        throw new Error("Formato no reconocido");
      }

    } catch (error) {
      console.error("❌ Error general en handleScan:", error);
      Alert.alert(
        "Error de Escaneo", 
        "No se pudo procesar el código QR.",
        [
          {
            text: "Reintentar",
            onPress: () => setShowScanner(true)
          }
        ]
      );
    }
  };

  // Función para cerrar el AR y mostrar opciones
  const handleCloseAR = () => {
    setShowAROverlay(false);
    
    if (!eggData) return;

    Alert.alert("Código escaneado", `Lote ID: ${eggData.numeroLote}`, [
      {
        text: "Ver lote",
        onPress: async () => {
          try {
            // DEBUG: Ver qué estamos enviando
            console.log("🔍 Enviando al historial:", eggData.id);
            console.log("🔍 Tipo de dato:", typeof eggData.id);
            console.log("🔍 Longitud:", eggData.id?.length);
            
            await addScanHistory(eggData.id);
            console.log("✅ Historial guardado exitosamente");
            
            console.log("🔍 Navegando a:", `/detalleLote/${eggData.id}`);
            router.push(`/detalleLote/${eggData.id}`);
          } catch (error) {
            console.error("❌ Error en Ver lote:", error);
          }
        },
      },
      {
        text: "Nuevo escaneo",
        onPress: () => {
          // LIMPIAR COMPLETAMENTE EL ESTADO
          setShowScanner(true);
          setShowAROverlay(false);
          setEggData(null);
          setData(undefined);
        },
        style: "cancel",
      },
    ]);
  };

  useFocusEffect(
    useCallback(() => {
      // LIMPIAR COMPLETAMENTE AL ENFOCAR LA PANTALLA
      setShowScanner(true);
      setShowAROverlay(false);
      setEggData(null);
      setData(undefined); // LIMPIAR también el data
      
      return () => {
        setShowScanner(false);
        setShowAROverlay(false);
        setEggData(null);
        setData(undefined);
      };
    }, [])
  );

  return (
    <View style={styles.container}>
      {showScanner && (
        <QRCodeScanner
          core={{
            onSuccessfulScan: handleScan,
          }}
        />
      )}

      {showAROverlay && eggData && (
        <View style={styles.arContainer}>
          {/* Cámara de fondo usando QRCodeScanner */}
          <QRCodeScanner
            core={{
              onSuccessfulScan: () => {}, // No hacer nada
            }}
          />
          {/* Overlay semi-transparente para ocultar interfaz del escáner */}
          <View style={{
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            pointerEvents: 'none'
          }} />
          <AROverlay eggData={eggData} onClose={handleCloseAR} />
        </View>
      )}

      {/* MOSTRAR DATA CONTAINER SOLO SI NO HAY AR OVERLAY Y HAY DATA */}
      {/* Comentado para no mostrar el JSON crudo */}
      {/* {data?.code && !showAROverlay && !showScanner && (
        <View style={styles.dataContainer}>
          <Text style={styles.text}>{data.code}</Text>
        </View>
      )} */}
    </View>
  );
}

// Componente AR Overlay
const AROverlay: React.FC<{ eggData: EggData; onClose: () => void }> = ({ 
  eggData, 
  onClose 
}) => {
  // Animaciones para simular AR
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(100)).current;
  const rotateEntrance = useRef(new Animated.Value(0)).current;
  const [isExiting, setIsExiting] = useState(false);

  // Formatear fechas ISO
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Sin fecha';
    
    try {
      // Si es una fecha ISO (incluye T), usar Date directamente
      const date = new Date(dateString);
      
      // Verificar que la fecha sea válida
      if (isNaN(date.getTime())) {
        return 'Fecha inválida';
      }
      
      return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (error) {
      return 'Fecha inválida';
    }
  };

  // Función para manejar la salida con animación
  const handleExitWithAnimation = () => {
    if (isExiting) return;
    
    setIsExiting(true);
    
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0,
        tension: 80,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -150,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(rotateEntrance, {
        toValue: 2,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  // Iniciar animaciones tipo AR
  useEffect(() => {
    Animated.sequence([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(rotateEntrance, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      startFloating();
    });

    const startFloating = () => {
      const floatLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      );

      floatLoop.start();
      return () => floatLoop.stop();
    };
  }, []);

  // Interpolaciones para animaciones
  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -12],
  });

  const slideY = slideAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 100],
  });

  const entranceRotate = rotateEntrance.interpolate({
    inputRange: [0, 0.5, 1, 1.5, 2],
    outputRange: ['0deg', '-5deg', '0deg', '10deg', '15deg'],
  });

  return (
    <View style={styles.arContainer}>
      {/* Overlay AR personalizado */}
      <View style={styles.arOverlay}>
        {/* Cuadro de información flotante estilo AR - CENTRADO */}
        <Animated.View
          style={[
            styles.floatingCard,
            {
              opacity: opacityAnim,
              transform: [
                { scale: scaleAnim },
                { translateY: Animated.add(translateY, slideY) },
                { rotate: entranceRotate },
              ],
            },
          ]}
        >
          {/* Título del cuadro */}
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>🥚 INFORMACIÓN DEL HUEVO</Text>
          </View>

          {/* Línea separadora */}
          <View style={styles.separator} />

          {/* Información principal */}
          <View style={styles.infoSection}>
            <InfoRow icon="🏠" label="Granja" value={eggData.granja} />
            <InfoRow icon="🥚" label="Tipo" value={eggData.tipoHuevo} />
            <InfoRow icon="📏" label="Tamaño" value={eggData.tamano} />
            <InfoRow icon="📦" label="Lote" value={eggData.numeroLote} />
            <InfoRow icon="🏪" label="Punto de venta" value={eggData.puntoVenta} />
            <InfoRow icon="🏭" label="Lugar empaque" value={eggData.lugarEmpaque} />
          </View>

          {/* Fechas */}
          <View style={styles.dateSection}>
            <Text style={styles.sectionTitle}>📅 FECHAS</Text>
            <Text style={styles.dateText}>
              Recolección: {formatDate(eggData.fechaRecoleccion)}
            </Text>
            <Text style={styles.dateText}>
              Empaque: {formatDate(eggData.fechaEmpaque)}
            </Text>
            <Text style={styles.dateText}>
              Salida: {formatDate(eggData.fechaSalida)}
            </Text>
          </View>

          {/* Cantidad */}
          <View style={styles.quantitySection}>
            <Text style={styles.quantityText}>
              📊 {eggData.cantidadPorCaja} huevos por caja
            </Text>
          </View>

          {/* Vacunaciones */}
          <View style={styles.vaccineSection}>
            <Text style={styles.sectionTitle}>💉 VACUNACIONES</Text>
            <View style={styles.vaccineGrid}>
              <VaccineStatus 
                name="Bronquitis" 
                status={eggData.vacunaciones.bronquitis} 
              />
              <VaccineStatus 
                name="Newcastle" 
                status={eggData.vacunaciones.newcastle} 
              />
              <VaccineStatus 
                name="Viruela" 
                status={eggData.vacunaciones.viruelaAviar} 
              />
              <VaccineStatus 
                name="Refuerzo" 
                status={eggData.vacunaciones.refuerzo} 
              />
            </View>
          </View>
        </Animated.View>

        {/* Botón de regreso - POSICIÓN MEJORADA */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.backButton, isExiting && styles.backButtonDisabled]} 
            onPress={handleExitWithAnimation}
            disabled={isExiting}
          >
            <Text style={styles.backButtonText}>
              {isExiting ? '✨ Saliendo...' : '← Continuar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// Componente para mostrar información
const InfoRow: React.FC<{ icon: string; label: string; value: string }> = ({ 
  icon, 
  label, 
  value 
}) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoIcon}>{icon}</Text>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

// Componente para estado de vacunación
const VaccineStatus: React.FC<{ name: string; status: boolean }> = ({ 
  name, 
  status 
}) => (
  <View style={styles.vaccineItem}>
    <Text style={[styles.vaccineIcon, { color: status ? '#27ae60' : '#e74c3c' }]}>
      {status ? '✅' : '❌'}
    </Text>
    <Text style={styles.vaccineName}>{name}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  text: {
    textAlign: "center",
    fontWeight: "bold",
    color: "#FFA94D",
    fontSize: 16,
  },
  dataContainer: {
    height: 150,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "transparent",
  },
  // Estilos AR
  arContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  arOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: 'transparent',
    paddingHorizontal: 15,
    paddingTop: height * 0.08, // Menos espacio arriba
    paddingBottom: height * 0.12, // Espacio para el botón
  },
  floatingCard: {
    width: width * 0.9,
    backgroundColor: 'rgba(40, 40, 40, 0.94)', // Más opaco para mejor contraste
    borderRadius: 20,
    padding: 16,
    elevation: 15,
    shadowColor: '#FF8C00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 169, 77, 0.3)',
    maxHeight: height * 0.8, // Más largo para que quepa toda la info
    alignSelf: 'center',
  },
  cardHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    color: '#FFA94D',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(255, 140, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  separator: {
    height: 2,
    backgroundColor: 'rgba(255, 169, 77, 0.5)',
    marginVertical: 6,
    borderRadius: 2,
    width: '40%',
    alignSelf: 'center',
  },
  infoSection: {
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  infoIcon: {
    fontSize: 16,
    marginRight: 8,
    color: '#FFD27F',
    marginTop: 1,
    width: 20, // Ancho fijo para alineación
  },
  infoContent: {
    flex: 1,
    minWidth: 0, // Permite que el texto se ajuste
  },
  infoLabel: {
    color: 'rgba(255, 232, 204, 0.8)',
    fontSize: 11,
    marginBottom: 1,
    letterSpacing: 0.2,
  },
  infoValue: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.1,
    flexShrink: 1, // Permite que el texto se encoja si es necesario
  },
  dateSection: {
    backgroundColor: 'rgba(255, 165, 0, 0.15)',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 169, 77, 0.2)',
  },
  sectionTitle: {
    color: '#FFA94D',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 5,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  dateText: {
    color: '#fff',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  quantitySection: {
    backgroundColor: 'rgba(255, 165, 0, 0.25)',
    padding: 8,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 169, 77, 0.3)',
  },
  quantityText: {
    color: '#FFD27F',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    textShadowColor: 'rgba(255, 140, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  vaccineSection: {
    backgroundColor: 'rgba(255, 165, 0, 0.15)',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 169, 77, 0.2)',
  },
  vaccineGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  vaccineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: 4,
    padding: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  vaccineIcon: {
    fontSize: 14,
    marginRight: 4,
    color: '#FFD27F',
    width: 18, // Ancho fijo para alineación
  },
  vaccineName: {
    color: '#fff',
    fontSize: 11,
    flex: 1,
    fontWeight: '500',
    flexShrink: 1, // Permite que el texto se encoja
  },
  buttonContainer: {
    position: 'absolute',
    bottom: height * 0.03, // Más abajo para no estorbar
    left: 30,
    right: 30,
    pointerEvents: 'auto',
  },
  backButton: {
    backgroundColor: 'rgba(255, 140, 0, 0.9)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    elevation: 10,
    shadowColor: '#FF8C00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 169, 77, 0.5)',
  },
  backButtonDisabled: {
    backgroundColor: 'rgba(127, 140, 141, 0.7)',
    opacity: 0.7,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});