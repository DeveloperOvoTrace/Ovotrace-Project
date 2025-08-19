import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  createPolicy,
  fetchPolicies,
  updatePolicy,
  Policy,
} from "../services/policy";

export default function Politicas() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [form, setForm] = useState<Policy>({
    title: "",
    version: "",
    effectiveDate: "",
    content: "",
    type: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [titleFocused, setTitleFocused] = useState(false);
  const [versionFocused, setVersionFocused] = useState(false);
  const [dateFocused, setDateFocused] = useState(false);
  const [contentFocused, setContentFocused] = useState(false);
  const [typeFocused, setTypeFocused] = useState(false);

  const loadPolicies = async () => {
    try {
      const data = await fetchPolicies();
      setPolicies(data);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudieron cargar las políticas");
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);

  const handleSubmit = async () => {
    try {
      if (editingId) {
        await updatePolicy(editingId, form);
        Alert.alert("Éxito", "Política actualizada correctamente");
      } else {
        await createPolicy(form);
        Alert.alert("Éxito", "Política creada correctamente");
      }
      resetForm();
      loadPolicies();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudo guardar la política");
    }
  };

  const resetForm = () => {
    setForm({
      title: "",
      version: "",
      effectiveDate: "",
      content: "",
      type: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (policy: Policy) => {
    setForm({
      title: policy.title,
      version: policy.version,
      effectiveDate: policy.effectiveDate?.slice(0, 10) || "",
      content: policy.content,
      type: policy.type,
      _id: policy._id,
    });
    setEditingId(policy._id || null);
    setShowForm(true);
  };

  const handleNewPolicy = () => {
    resetForm();
    setShowForm(true);
  };

  const renderPolicyItem = ({ item }: { item: Policy }) => (
    <TouchableOpacity
      style={styles.policyCard}
      onPress={() => handleEdit(item)}
      activeOpacity={0.8}
    >
      <View style={styles.policyHeader}>
        <View style={styles.policyIconContainer}>
          <Ionicons name="document-text" size={24} color="#D68D3B" />
        </View>
        <View style={styles.policyInfo}>
          <Text style={styles.policyTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.policyMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="layers-outline" size={14} color="#666" />
              <Text style={styles.metaText}>{item.version}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="pricetag-outline" size={14} color="#666" />
              <Text style={styles.metaText}>{item.type}</Text>
            </View>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#D68D3B" />
      </View>

      <View style={styles.policyFooter}>
        <View style={styles.dateContainer}>
          <Ionicons name="calendar-outline" size={14} color="#888" />
          <Text style={styles.dateText}>
            Vigente desde:{" "}
            {new Date(item.effectiveDate).toLocaleDateString("es-ES")}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFormInput = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    placeholder: string,
    iconName: string,
    focused: boolean,
    setFocused: (focused: boolean) => void,
    multiline = false
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View
        style={[
          styles.inputContainer,
          multiline && styles.textAreaContainer,
          { borderColor: focused ? "#b1762d" : "#ccc" },
        ]}
      >
        <Ionicons
          name={iconName as any}
          size={20}
          color={focused ? "#D68D3B" : "#888"}
          style={[styles.inputIcon, multiline && styles.textAreaIcon]}
        />
        <TextInput
          style={[styles.input, multiline && styles.textArea]}
          placeholder={placeholder}
          placeholderTextColor="#d3a679"
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Ionicons name="shield-checkmark" size={28} color="#D68D3B" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Políticas</Text>
            <Text style={styles.headerSubtitle}>
              Gestiona las políticas del sistema
            </Text>
          </View>
        </View>
      </View>

      {/* Policies List */}
      <View style={styles.content}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Políticas Registradas</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleNewPolicy}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addButtonText}>Nueva</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={policies}
          keyExtractor={(item) => item._id || Math.random().toString()}
          renderItem={renderPolicyItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No hay políticas registradas</Text>
              <Text style={styles.emptySubtext}>
                Toca "Nueva" para crear tu primera política
              </Text>
            </View>
          }
        />
      </View>

      {/* Form Modal */}
      <Modal
        visible={showForm}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={resetForm}>
              <Text style={styles.cancelButton}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingId ? "Editar Política" : "Nueva Política"}
            </Text>
            <TouchableOpacity onPress={handleSubmit}>
              <Text style={styles.saveButton}>Guardar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.formContainer}
            showsVerticalScrollIndicator={false}
          >
            {renderFormInput(
              "Título",
              form.title,
              (text) => setForm({ ...form, title: text }),
              "Ingresa el título de la política",
              "document-text-outline",
              titleFocused,
              setTitleFocused
            )}

            {renderFormInput(
              "Versión",
              form.version,
              (text) => setForm({ ...form, version: text }),
              "Ej: v1.0, v2.1",
              "layers-outline",
              versionFocused,
              setVersionFocused
            )}

            {renderFormInput(
              "Tipo",
              form.type,
              (text) => setForm({ ...form, type: text }),
              "Ej: Privacidad, Términos, Uso",
              "pricetag-outline",
              typeFocused,
              setTypeFocused
            )}

            {renderFormInput(
              "Fecha de Vigencia",
              form.effectiveDate,
              (text) => setForm({ ...form, effectiveDate: text }),
              "YYYY-MM-DD",
              "calendar-outline",
              dateFocused,
              setDateFocused
            )}

            {renderFormInput(
              "Contenido",
              form.content,
              (text) => setForm({ ...form, content: text }),
              "Describe el contenido de la política...",
              "text-outline",
              contentFocused,
              setContentFocused,
              true
            )}

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <Ionicons
                name={editingId ? "save" : "add-circle"}
                size={20}
                color="#fff"
                style={{ marginRight: 8 }}
              />
              <Text style={styles.submitButtonText}>
                {editingId ? "Actualizar Política" : "Crear Política"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FFF5E6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#F4D5A7",
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D68D3B",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#D68D3B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 4,
  },
  listContainer: {
    paddingBottom: 20,
  },
  policyCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  policyHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  policyIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF5E6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#F4D5A7",
  },
  policyInfo: {
    flex: 1,
  },
  policyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 6,
  },
  policyMeta: {
    flexDirection: "row",
    gap: 16,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: "#666",
  },
  policyFooter: {
    borderTopWidth: 1,
    borderTopColor: "#f5f5f5",
    paddingTop: 12,
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: "#888",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#666",
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  cancelButton: {
    fontSize: 16,
    color: "#666",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  saveButton: {
    fontSize: 16,
    fontWeight: "600",
    color: "#D68D3B",
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: "500",
    color: "#333",
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
  },
  textAreaContainer: {
    alignItems: "flex-start",
    paddingVertical: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  textAreaIcon: {
    marginTop: 2,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
    color: "#333",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  submitButton: {
    flexDirection: "row",
    backgroundColor: "#D68D3B",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 40,
    shadowColor: "#D68D3B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
