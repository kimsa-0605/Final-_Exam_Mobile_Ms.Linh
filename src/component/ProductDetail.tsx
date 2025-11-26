import React from "react";
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Product } from "../type/ProductType";
import { RouteProp, useRoute } from "@react-navigation/native";

type ProductDetailRouteProp = RouteProp<
  { params: { item: Product } },
  "params"
>;

const ProductDetail = () => {
  const route = useRoute<ProductDetailRouteProp>();
  const { item } = route.params;

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: item.image }} style={styles.productImage} />

      <Text style={styles.productName}>{item.name}</Text>

      <Text style={styles.productPrice}>${item.price}</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.descriptionText}>{(item as any).description ?? ""}</Text>
      </View>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Add to cart</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
};

export default ProductDetail;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F1E6", 
    paddingHorizontal: 16,
  },
  productImage: {
    width: "100%",
    height: 350,
    borderRadius: 15,
    marginTop: 20,
  },
  productName: {
    fontSize: 22,
    fontWeight: "600",
    marginTop: 15,
    color: "#4B3F32", 
    letterSpacing: 0.5,
  },
  productPrice: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 8,
    color: "#A85D3C", 
  },
  section: {
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    color: "#4B3F32",
  },
  descriptionText: {
    fontSize: 15,
    color: "#4B3F32",
    lineHeight: 22,
  },
  button: {
    backgroundColor: "#A85D3C",
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 25,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
