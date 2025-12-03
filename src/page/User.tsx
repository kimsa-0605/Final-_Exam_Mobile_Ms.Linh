import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserById, updateUser } from "../service/UserService";

const User = ({ navigation }: any) => {
  const [user, setUser] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [avatar, setAvatar] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      const userId = await AsyncStorage.getItem("userId");
      if (userId) {
        const data = await getUserById(Number(userId));
        if (data) {
          setUser(data);

          setName(data.name || "");
          setPhone(data.phone || "");
          setAddress(data.address || "");
          setAvatar(data.avatar || "");
          setPassword(data.password || "");
        }
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem("userId");
    await AsyncStorage.removeItem("userEmail");
    navigation.navigate("Login");
  };

  const handleSave = async () => {
    if (!name || !phone || !address || !password) {
      Alert.alert("Lỗi", "Tên, số điện thoại, địa chỉ và mật khẩu không được để trống!");
      return;
    }

    try {
      await updateUser(user.id, { name, phone, address, avatar, password });
      Alert.alert("Thành công", "Cập nhật thông tin thành công!");
      setUser({ ...user, name, phone, address, avatar, password });
      setEditMode(false);
    } catch (error: any) {
      Alert.alert("Lỗi", error.message || "Cập nhật thất bại");
    }
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileCard}>
        <Image source={{ uri: avatar }} style={styles.avatar} />

        {editMode ? (
          <>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Tên"
            />
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="Số điện thoại"
              keyboardType="phone-pad"
            />
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder="Địa chỉ"
            />
            <TextInput
              style={styles.input}
              value={avatar}
              onChangeText={setAvatar}
              placeholder="URL Avatar"
            />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Mật khẩu"
              secureTextEntry
            />
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>Lưu thay đổi</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>

            <Text style={styles.infoLabel}>Số điện thoại</Text>
            <Text style={styles.info}>{user.phone}</Text>

            <Text style={styles.infoLabel}>Địa chỉ</Text>
            <Text style={styles.info}>{user.address}</Text>

            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setEditMode(true)}
            >
              <Text style={styles.editText}>Chỉnh sửa thông tin</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default User;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7e7dc", padding: 20 },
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
  marginBottom: 15 },
  name: { 
    fontSize: 22, 
    fontWeight: "700", 
    color: "#4B3F32", 
    marginBottom: 5 
  },
  email: { 
    fontSize: 16, 
    color: "#A9744F", 
    marginBottom: 10 
  },
  infoLabel: { 
    fontSize: 14, 
    color: "#4B3F32", 
    fontWeight: "600", 
    marginTop: 10 
  },
  info: { 
    fontSize: 16, 
    color: "#5b3a29", 
    marginTop: 2, 
    marginBottom: 5 
  },
  editButton: {
    marginTop: 15,
    backgroundColor: "#a76c47",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  editText: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: "bold" 
  },
  input: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: "#4B3F32",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 15,
  },
  saveText: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: "bold" },
  logoutButton: {
    backgroundColor: "#c68255",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  logoutText: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: "bold" 
  },
});
