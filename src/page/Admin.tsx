import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ImageBackground } from "react-native";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { RootStackParamList } from "../../App";

const Admin = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <ImageBackground
      source={{ uri: "https://i.pinimg.com/originals/cc/7d/68/cc7d68f70f36e3bcce8b1d38a7e9e7f6.jpg" }}
      style={styles.background}
      blurRadius={2}
    >
      <View style={styles.overlay} />

      <View style={styles.container}>
        <Text style={styles.title}>Admin Dashboard</Text>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#8b5e3c" }]}
          onPress={() => navigation.navigate("ManageUsers")}
        >
          <Text style={styles.buttonText}>👤 Quản lý User</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#a67853" }]}
          onPress={() => navigation.navigate("ManageProducts")}
        >
          <Text style={styles.buttonText}>🛍 Quản lý Sản phẩm</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#b58e61" }]}
          onPress={() => navigation.navigate("ManageCategories")}
        >
          <Text style={styles.buttonText}>📂 Quản lý Loại sản phẩm</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#b58e61" }]}
          onPress={() => navigation.navigate("ManageCategories")}
        >
          <Text style={styles.buttonText}>📂 Quản lý Loại sản phẩm</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#b58e61" }]}
          onPress={() => navigation.navigate("ManageOrders")}
        >
          <Text style={styles.buttonText}>🧾 Quản lý Đơn hàng</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

export default Admin;

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: "cover",
    justifyContent: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(247, 231, 220, 0.6)",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 50,
    color: "#5b3a29",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
    letterSpacing: 1.2,
  },
  button: {
    width: "80%",
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
    elevation: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
