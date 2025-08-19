import React from "react";
import { View, Text, StyleSheet } from "react-native";

export type StepIndicatorProps = {
  currentStep: number;
  totalSteps: number;
};

const StepIndicator = ({ currentStep, totalSteps }: StepIndicatorProps) => (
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

const styles = StyleSheet.create({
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
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  progressDotActive: {
    backgroundColor: "#D68D3B",
  },
  progressDotInactive: {
    backgroundColor: "#E0E0E0",
  },
  progressText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 10,
  },
});

export default StepIndicator;