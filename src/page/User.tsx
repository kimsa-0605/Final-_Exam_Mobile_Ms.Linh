import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView } from "react-native";
import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserById } from "../service/UserService";

const User = ({ navigation }: any) => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const userId = await AsyncStorage.getItem("userId");
      if (userId) {
        const data = await getUserById(Number(userId));
        setUser(data);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem("userId");
    navigation.navigate("Login");
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileCard}>
        <Image source={{ uri: user.avatar }} style={styles.avatar} />
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.label}>Số điện thoại</Text>
        <Text style={styles.info}>{user.phone}</Text>

        <Text style={styles.label}>Địa chỉ</Text>
        <Text style={styles.info}>{user.address}</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default User;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7e7dc",
    padding: 20,
  },
  profileCard: {
    backgroundColor: "#fff4e6",
    alignItems: "center",
    paddingVertical: 30,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: "#6E5845",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#4B3F32",
    marginBottom: 5,
  },
  email: {
    fontSize: 16,
    color: "#A9744F",
  },
  infoCard: {
    backgroundColor: "#FAF4E9",
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    color: "#4B3F32",
    fontWeight: "600",
    marginTop: 10,
  },
  info: {
    fontSize: 16,
    color: "#5b3a29",
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: "#c68255",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
