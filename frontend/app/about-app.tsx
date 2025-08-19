import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { fetchPolicies, Policy } from "./services/policy";

export default function Politicas() {
  const [policies, setPolicies] = useState<Policy[]>([]);

  useEffect(() => {
    fetchPolicies().then(setPolicies).catch(console.error);
  }, []);

  const renderItem = ({ item }: { item: Policy }) => (
    <View style={styles.policyItem}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>
        {item.version} - {item.type}
      </Text>
      <Text style={styles.date}>
        Vigente desde: {new Date(item.effectiveDate).toLocaleDateString()}
      </Text>
      <Text style={styles.content}>{item.content}</Text>
    </View>
  );

  return (
    <FlatList
      data={policies}
      keyExtractor={(item) => item._id as string}
      renderItem={renderItem}
      contentContainerStyle={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  policyItem: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
  },
  meta: {
    fontSize: 14,
  },
  date: {
    fontSize: 12,
    color: "gray",
  },
  content: {
    marginTop: 8,
    fontSize: 14,
  },
});
