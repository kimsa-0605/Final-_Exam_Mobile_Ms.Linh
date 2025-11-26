import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from "react-native";
import { createUser, getUserByEmail } from "../service/UserService"; // import service

const Register = ({ navigation }: any) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPass) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    if (password !== confirmPass) {
      Alert.alert("Lỗi", "Mật khẩu không khớp!");
      return;
    }

    try {
      const existingUser = await getUserByEmail(email);
      if (existingUser) {
        Alert.alert("Lỗi", "Email đã được sử dụng!");
        return;
      }

      await createUser({ name, email, password });
      Alert.alert("Thành công", "Đăng ký thành công!");
      navigation.navigate("Login");
    } catch (error) {
      console.log("Register error:", error);
      Alert.alert("Lỗi", "Đăng ký thất bại. Vui lòng thử lại.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vintage Register</Text>

      <TextInput
        placeholder="Họ và tên"
        value={name}
        onChangeText={setName}
        style={styles.input}
        placeholderTextColor="#674d47"
      />
      <TextInput
        placeholder="Email"
        value={email}
        keyboardType="email-address"
        onChangeText={setEmail}
        style={styles.input}
        placeholderTextColor="#674d47"
      />
      <TextInput
        placeholder="Mật khẩu"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        placeholderTextColor="#674d47"
      />
      <TextInput
        placeholder="Nhập lại mật khẩu"
        secureTextEntry
        value={confirmPass}
        onChangeText={setConfirmPass}
        style={styles.input}
        placeholderTextColor="#674d47"
      />

      <TouchableOpacity
        style={[styles.button, !(name && email && password && confirmPass) && styles.disabled]}
        onPress={handleRegister}
        disabled={!(name && email && password && confirmPass)}
      >
        <Text style={styles.buttonText}>Đăng ký</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>Đã có tài khoản? Đăng nhập</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Register;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7e7dc",
    padding: 25,
    justifyContent: "center"
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    color: "#5b3a29",
    marginBottom: 30
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#c9b2a6",
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 12,
    color: "#5b3a29"
  },
  button: {
    backgroundColor: "#c68255",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10
  },
  disabled: {
    backgroundColor: "#d1b7a0"
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  },
  link: {
    fontSize: 14,
    color: "#874c3c",
    textAlign: "center",
    marginTop: 12
  }
});
