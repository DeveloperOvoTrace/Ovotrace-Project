import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { getProfile } from "../services/auth";
import { crearLoteRequest } from "../services/lote";
import { useRouter } from "expo-router";

interface RadioButtonProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

const RadioButton: React.FC<RadioButtonProps> = ({
  label,
  selected,
  onPress,
}) => (
  <TouchableOpacity
    style={[styles.radioContainer, selected && styles.selectedRadioContainer]}
    onPress={onPress}
  >
    <View style={[styles.radioCircle, selected && styles.selectedRadio]}>
      {selected && <View style={styles.radioInner} />}
    </View>
    <Text style={styles.radioLabel}>{label}</Text>
  </TouchableOpacity>
);

const ProgressIndicator: React.FC<{
  currentStep: number;
  totalSteps: number;
}> = ({ currentStep, totalSteps }) => (
  <View style={styles.progressContainer}>
    {Array.from({ length: totalSteps }, (_, i) => (
      <View
        key={i}
        style={[
          styles.progressDot,
          i < currentStep
            ? styles.progressDotActive
            : styles.progressDotInactive,
        ]}
      />
    ))}
    <Text style={styles.progressText}>
      Paso {currentStep} de {totalSteps}
    </Text>
  </View>
);

const ErrorMessage: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}> {message}</Text>
    </View>
  );
};

const CustomDatePicker: React.FC<{
  label: string;
  value: string;
  onDateChange: (date: string) => void;
  error?: string;
  minDate?: Date;
  maxDate?: Date;
}> = ({ label, value, onDateChange, error, minDate, maxDate }) => {
  const [showPicker, setShowPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    if (value) {
      const [day, month, year] = value.split("/");
      setSelectedDate(
        new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
      );
    }
  }, [value]);

  const handleDateChange = (event: any, date?: Date) => {
    if (Platform.OS === "android") setShowPicker(false);
    if (date) {
      setSelectedDate(date);
      const formattedDate = `${date.getDate().toString().padStart(2, "0")}/${(
        date.getMonth() + 1
      )
        .toString()
        .padStart(2, "0")}/${date.getFullYear()}`;
      onDateChange(formattedDate);
    }
  };

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.dateInput, error && styles.inputError]}
        onPress={() => setShowPicker(true)}
      >
        <Text style={[styles.dateText, !value && styles.placeholderText]}>
          {value || "Seleccionar fecha"}
        </Text>
        <Text style={styles.calendarIcon}>📅</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleDateChange}
          minimumDate={minDate}
          maximumDate={maxDate}
        />
      )}

      <ErrorMessage message={error} />
    </View>
  );
};

export default function LoteCreate() {
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const [productorId, setProductorId] = useState("");
  const [granja, setGranja] = useState("");
  const [vacunas, setVacunas] = useState<string[]>([]);
  const [tipoHuevo, setTipoHuevo] = useState("");
  const [numeroLote, setNumeroLote] = useState("");
  const [fechaRecoleccion, setFechaRecoleccion] = useState("");
  const [tamano, setTamano] = useState("");
  const [fechaEmpaque, setFechaEmpaque] = useState("");
  const [lugarEmpaque, setLugarEmpaque] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [fechaSalida, setFechaSalida] = useState("");
  const [puntoVenta, setPuntoVenta] = useState("");

  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setProductorId(data.id);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, []);

  const resetForm = () => {
    setStep(1);
    setErrors({});
    setGranja("");
    setVacunas([]);
    setTipoHuevo("");
    setNumeroLote("");
    setFechaRecoleccion("");
    setTamano("");
    setFechaEmpaque("");
    setLugarEmpaque("");
    setCantidad("");
    setFechaSalida("");
    setPuntoVenta("");
  };

  const getDateLimits = () => {
    let minDateEmpaque: Date | null = null;
    let maxDateEmpaque: Date | null = null;
    let minDateSalida: Date | null = null;
    let maxDateSalida: Date | null = null;

    if (fechaRecoleccion) {
      const [day, month, year] = fechaRecoleccion.split("/");
      const recoleccionDate = new Date(
        parseInt(year),
        parseInt(month) - 1,
        parseInt(day)
      );

      minDateEmpaque = recoleccionDate;
      maxDateEmpaque = new Date(recoleccionDate);
      maxDateEmpaque.setDate(maxDateEmpaque.getDate() + 30);
    }

    if (fechaEmpaque) {
      const [day, month, year] = fechaEmpaque.split("/");
      const empaqueDate = new Date(
        parseInt(year),
        parseInt(month) - 1,
        parseInt(day)
      );
      minDateSalida = empaqueDate;

      if (fechaRecoleccion) {
        const [dayR, monthR, yearR] = fechaRecoleccion.split("/");
        const recoleccionDate = new Date(
          parseInt(yearR),
          parseInt(monthR) - 1,
          parseInt(dayR)
        );
        maxDateSalida = new Date(recoleccionDate);
        maxDateSalida.setDate(maxDateSalida.getDate() + 30);
      }
    }

    return { minDateEmpaque, maxDateEmpaque, minDateSalida, maxDateSalida };
  };

  const toggleVacuna = (nombre: string) => {
    setVacunas((prev) =>
      prev.includes(nombre)
        ? prev.filter((v) => v !== nombre)
        : [...prev, nombre]
    );
    if (errors.vacunas) setErrors((prev) => ({ ...prev, vacunas: "" }));
  };

  const formatDate = (d: string) => {
    if (d.includes("/")) {
      const [day, month, year] = d.split("/");
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
    return d;
  };

  const validarLogicaFechas = (): boolean => {
    if (!fechaRecoleccion) return true;

    const [dayR, monthR, yearR] = fechaRecoleccion.split("/");
    const recoleccionDate = new Date(
      parseInt(yearR),
      parseInt(monthR) - 1,
      parseInt(dayR)
    );

    if (fechaEmpaque) {
      const [dayE, monthE, yearE] = fechaEmpaque.split("/");
      const empaqueDate = new Date(
        parseInt(yearE),
        parseInt(monthE) - 1,
        parseInt(dayE)
      );
      if (empaqueDate < recoleccionDate) return false;

      const maxDate = new Date(recoleccionDate);
      maxDate.setDate(maxDate.getDate() + 42);
      if (empaqueDate > maxDate) return false;
    }

    if (fechaSalida) {
      const [dayS, monthS, yearS] = fechaSalida.split("/");
      const salidaDate = new Date(
        parseInt(yearS),
        parseInt(monthS) - 1,
        parseInt(dayS)
      );
      if (salidaDate < recoleccionDate) return false;

      const maxDate = new Date(recoleccionDate);
      maxDate.setDate(maxDate.getDate() + 42);
      if (salidaDate > maxDate) return false;

      if (fechaEmpaque) {
        const [dayE, monthE, yearE] = fechaEmpaque.split("/");
        const empaqueDate = new Date(
          parseInt(yearE),
          parseInt(monthE) - 1,
          parseInt(dayE)
        );
        if (salidaDate < empaqueDate) return false;
      }
    }

    return true;
  };

  const validarPaso1 = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    const fechaRegex = /^\d{2}\/\d{2}\/\d{4}$/;

    if (!granja.trim())
      newErrors.granja = "El nombre de la granja es obligatorio.";
    if (vacunas.length === 0)
      newErrors.vacunas = "Debe seleccionar al menos una vacuna.";
    if (!tipoHuevo) newErrors.tipoHuevo = "Debe seleccionar un tipo de huevo.";
    if (!numeroLote.trim())
      newErrors.numeroLote = "Debe ingresar el número de lote.";

    if (!fechaRecoleccion.trim()) {
      newErrors.fechaRecoleccion = "La fecha de recolección es obligatoria.";
    } else if (!fechaRegex.test(fechaRecoleccion)) {
      newErrors.fechaRecoleccion =
        "Formato de fecha inválido (use DD/MM/AAAA).";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validarPaso2 = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    const fechaRegex = /^\d{2}\/\d{2}\/\d{4}$/;

    if (!tamano)
      newErrors.tamano = "Debe seleccionar una clasificación por tamaño.";

    if (!fechaEmpaque.trim()) {
      newErrors.fechaEmpaque = "La fecha de empaque es obligatoria.";
    } else if (!fechaRegex.test(fechaEmpaque)) {
      newErrors.fechaEmpaque = "Formato de fecha inválido (use DD/MM/AAAA).";
    }

    if (!lugarEmpaque.trim())
      newErrors.lugarEmpaque = "Debe ingresar el lugar de empaque.";

    if (!cantidad.trim()) {
      newErrors.cantidad = "Debe seleccionar una cantidad de huevos por caja.";
    } else if (isNaN(Number(cantidad))) {
      newErrors.cantidad = "La cantidad debe ser un número válido.";
    }

    if (!fechaSalida.trim()) {
      newErrors.fechaSalida = "La fecha de salida es obligatoria.";
    } else if (!fechaRegex.test(fechaSalida)) {
      newErrors.fechaSalida = "Formato de fecha inválido (use DD/MM/AAAA).";
    }

    if (!puntoVenta)
      newErrors.puntoVenta = "Debe seleccionar un punto de venta.";

    if (!validarLogicaFechas()) {
      if (fechaEmpaque) {
        newErrors.fechaEmpaque =
          "La fecha de empaque debe ser posterior a la recolección y no exceder 30 días hábiles.";
      }
      if (fechaSalida) {
        newErrors.fechaSalida =
          "La fecha de salida debe ser posterior al empaque y no exceder 30 días hábiles desde la recolección.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validarPaso1()) {
      setStep(2);
      setErrors({});
    }
  };

  const handleBack = () => {
    setStep(1);
    setErrors({});
  };

  const handleSubmit = async () => {
    if (!validarPaso2()) return;

    const vacunaciones = {
      bronquitis: vacunas.includes("Bronquitis infecciosa"),
      newcastle: vacunas.includes("Newcastle"),
      refuerzo: vacunas.includes("Refuerzo"),
      viruelaAviar: vacunas.includes("Viruela Aviar"),
      otra: vacunas.includes("Otra") ? "Otra" : "",
    };

    try {
      await crearLoteRequest({
        productorId,
        granja,
        vacunaciones,
        tipoHuevo,
        numeroLote,
        fechaRecoleccion: formatDate(fechaRecoleccion),
        tamano,
        fechaEmpaque: formatDate(fechaEmpaque),
        lugarEmpaque,
        cantidadPorCaja: parseInt(cantidad, 10),
        fechaSalida: formatDate(fechaSalida),
        puntoVenta,
      });

      // Limpia todo primero
      resetForm();

      // Muestra éxito y navega al confirmar
      Alert.alert("Éxito", "Lote registrado correctamente", [
        {
          text: "OK",
          onPress: () => {
            // Usa ruta absoluta con el grupo
            router.replace("/(Productor)/lote");
          },
        },
      ]);
    } catch (error: any) {
      console.error(error);
      const msg = error?.response?.data?.message || "Error al registrar lote";
      Alert.alert("Error", msg);
    }
  };

  const handleInputChange = (
    field: string,
    value: string,
    setter: (value: string) => void
  ) => {
    setter(value);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSelectionChange = (
    field: string,
    value: string,
    setter: (value: string) => void
  ) => {
    setter(value);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleDateChange = (field: string, value: string) => {
    if (field === "fechaRecoleccion") {
      setFechaRecoleccion(value);
      if (fechaEmpaque || fechaSalida) {
        setTimeout(() => {
          if (!validarLogicaFechas()) {
            setFechaEmpaque("");
            setFechaSalida("");
          }
        }, 100);
      }
    } else if (field === "fechaEmpaque") {
      setFechaEmpaque(value);
      if (fechaSalida) {
        setTimeout(() => {
          if (!validarLogicaFechas()) setFechaSalida("");
        }, 100);
      }
    } else if (field === "fechaSalida") {
      setFechaSalida(value);
    }

    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const { minDateEmpaque, maxDateEmpaque, minDateSalida, maxDateSalida } =
    getDateLimits();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#D68D3B" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Registro de Lote</Text>
      </View>
      <ProgressIndicator currentStep={step} totalSteps={2} />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 ? (
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Información General</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nombre de la Granja o Productor</Text>
              <TextInput
                style={[styles.input, errors.granja && styles.inputError]}
                placeholder="Ingrese nombre de la granja"
                placeholderTextColor="#999"
                value={granja}
                onChangeText={(value) =>
                  handleInputChange("granja", value, setGranja)
                }
              />
              <ErrorMessage message={errors.granja} />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Vacunaciones Aplicadas</Text>
              <Text style={styles.sublabel}>
                Seleccione todas las que apliquen
              </Text>
              <View style={styles.optionsGrid}>
                {[
                  "Bronquitis infecciosa",
                  "Newcastle",
                  "Refuerzo",
                  "Viruela Aviar",
                  "Otra",
                ].map((vacuna) => (
                  <RadioButton
                    key={vacuna}
                    label={vacuna}
                    selected={vacunas.includes(vacuna)}
                    onPress={() => toggleVacuna(vacuna)}
                  />
                ))}
              </View>
              <ErrorMessage message={errors.vacunas} />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Tipo de Huevo</Text>
              <View style={styles.optionsGrid}>
                {["Orgánico", "Granja convencional", "Libre pastoreo"].map(
                  (tipo) => (
                    <RadioButton
                      key={tipo}
                      label={tipo}
                      selected={tipoHuevo === tipo}
                      onPress={() =>
                        handleSelectionChange("tipoHuevo", tipo, setTipoHuevo)
                      }
                    />
                  )
                )}
              </View>
              <ErrorMessage message={errors.tipoHuevo} />
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.label}>Número de Lote</Text>
                <TextInput
                  style={[styles.input, errors.numeroLote && styles.inputError]}
                  placeholder="Ej. 001"
                  placeholderTextColor="#999"
                  value={numeroLote}
                  onChangeText={(value) =>
                    handleInputChange("numeroLote", value, setNumeroLote)
                  }
                />
                <ErrorMessage message={errors.numeroLote} />
              </View>
              <View style={styles.inputHalf}>
                <CustomDatePicker
                  label="Fecha de Recolección"
                  value={fechaRecoleccion}
                  onDateChange={(value) =>
                    handleDateChange("fechaRecoleccion", value)
                  }
                  error={errors.fechaRecoleccion}
                  maxDate={new Date()}
                />
              </View>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
              <Text style={styles.primaryButtonText}>Siguiente →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Empaque y Distribución</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Clasificación por Tamaño</Text>
              <View style={styles.sizeGrid}>
                {["S", "M", "L", "XL", "NE"].map((size) => (
                  <TouchableOpacity
                    key={size}
                    style={[
                      styles.sizeButton,
                      tamano === size && styles.sizeButtonSelected,
                    ]}
                    onPress={() =>
                      handleSelectionChange("tamano", size, setTamano)
                    }
                  >
                    <Text
                      style={[
                        styles.sizeButtonText,
                        tamano === size && styles.sizeButtonTextSelected,
                      ]}
                    >
                      {size}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <ErrorMessage message={errors.tamano} />
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <CustomDatePicker
                  label="Fecha de Empaque"
                  value={fechaEmpaque}
                  onDateChange={(value) =>
                    handleDateChange("fechaEmpaque", value)
                  }
                  error={errors.fechaEmpaque}
                  minDate={getDateLimits().minDateEmpaque || undefined}
                  maxDate={getDateLimits().maxDateEmpaque || undefined}
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.label}>Lugar de Empaque</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.lugarEmpaque && styles.inputError,
                  ]}
                  placeholder="Ej. Planta 1"
                  placeholderTextColor="#999"
                  value={lugarEmpaque}
                  onChangeText={(value) =>
                    handleInputChange("lugarEmpaque", value, setLugarEmpaque)
                  }
                />
                <ErrorMessage message={errors.lugarEmpaque} />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Cantidad de Huevos por Caja</Text>
              <View style={styles.optionsGrid}>
                {["360", "250", "180"].map((cant) => (
                  <RadioButton
                    key={cant}
                    label={`${cant} huevos`}
                    selected={cantidad === cant}
                    onPress={() =>
                      handleSelectionChange("cantidad", cant, setCantidad)
                    }
                  />
                ))}
                {/* Si quieres permitir “Otro”, aquí podrías abrir un input modal */}
                {/* <RadioButton label="Otro" selected={false} onPress={() => {}} /> */}
              </View>
              <ErrorMessage message={errors.cantidad} />
            </View>

            <View style={styles.inputContainer}>
              <CustomDatePicker
                label="Fecha de Salida del Almacén"
                value={fechaSalida}
                onDateChange={(value) => handleDateChange("fechaSalida", value)}
                error={errors.fechaSalida}
                minDate={getDateLimits().minDateSalida || undefined}
                maxDate={getDateLimits().maxDateSalida || undefined}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>🏪 Punto de Venta</Text>
              <View style={styles.optionsGrid}>
                {["Tienda", "Mercado", "Supermercado", "Otro"].map((punto) => (
                  <RadioButton
                    key={punto}
                    label={punto}
                    selected={puntoVenta === punto}
                    onPress={() =>
                      handleSelectionChange("puntoVenta", punto, setPuntoVenta)
                    }
                  />
                ))}
              </View>
              <ErrorMessage message={errors.puntoVenta} />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={handleBack}
              >
                <Text style={styles.secondaryButtonText}>← Anterior</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleSubmit}
              >
                <Text style={styles.primaryButtonText}>✓ Registrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
      {/* QRGenerado eliminado para que NO se muestre aquí */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8F9FA" },
  header: {
    backgroundColor: "#D68D3B",
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  progressContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 15,
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 15,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  progressDot: { width: 12, height: 12, borderRadius: 6, marginHorizontal: 4 },
  progressDotActive: { backgroundColor: "#D68D3B" },
  progressDotInactive: { backgroundColor: "#E0E0E0" },
  progressText: { fontSize: 12, color: "#666", marginLeft: 10 },
  container: { padding: 20 },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#b1762d",
    marginBottom: 20,
    textAlign: "center",
  },
  inputContainer: { marginBottom: 20 },
  inputRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  inputHalf: { flex: 1, marginHorizontal: 5 },
  label: { fontSize: 16, fontWeight: "600", color: "#333", marginBottom: 8 },
  sublabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 12,
    fontStyle: "italic",
  },
  input: {
    borderWidth: 1,
    borderColor: "#b1762d",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: "#F9F9F9",
  },
  inputError: { borderColor: "#FF6B6B", borderWidth: 2 },
  dateInput: {
    borderWidth: 1,
    borderColor: "#b1762d",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: "#F9F9F9",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: { fontSize: 14, color: "#333" },
  placeholderText: { color: "#999" },
  calendarIcon: { fontSize: 18 },
  errorContainer: { backgroundColor: "#FFE5E5", borderRadius: 6 },
  radioContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    marginBottom: 8,
    marginRight: 8,
  },
  selectedRadioContainer: {
    borderColor: "#D68D3B",
    backgroundColor: "#FFF8F0",
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#b1762d",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  selectedRadio: { backgroundColor: "#D68D3B" },
  radioInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#fff" },
  radioLabel: { fontSize: 14, color: "#333" },
  sizeGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  sizeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "#b1762d",
    justifyContent: "center",
    alignItems: "center",
    margin: 5,
  },
  sizeButtonSelected: { backgroundColor: "#D68D3B", borderColor: "#D68D3B" },
  sizeButtonText: { fontSize: 16, fontWeight: "bold", color: "#b1762d" },
  sizeButtonTextSelected: { color: "#fff" },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  primaryButton: {
    backgroundColor: "#D68D3B",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginTop: 10,
  },
  primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  secondaryButton: {
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#D68D3B",
  },
  secondaryButtonText: { color: "#D68D3B", fontSize: 16, fontWeight: "bold" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between" },
  errorText: { color: "#FF6B6B", fontSize: 12 },
});
