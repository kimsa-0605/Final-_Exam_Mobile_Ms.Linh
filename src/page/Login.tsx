import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loginUser } from "../service/UserService";
import EventBus from "../utils/EventBus";

const Login = ({ navigation }: any) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ Email và Password!");
      return;
    }

    try {
      const user = await loginUser(email, password);

      if (user) {
        await AsyncStorage.setItem("userId", String(user.id));
        await AsyncStorage.setItem("userEmail", user.email);

        EventBus.emit("login_success");

        Alert.alert("Thành công", "Đăng nhập thành công!");

        if (user.email.toLowerCase() === "admin@example.com") {
          navigation.navigate("Admin");
        } else {
          navigation.navigate("Home");
        }
      } else {
        Alert.alert("Sai thông tin", "Email hoặc mật khẩu không đúng!");
      }
    } catch (error) {
      console.log("Login error:", error);
      Alert.alert("Lỗi", "Đăng nhập thất bại. Vui lòng thử lại.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vintage Login</Text>

      <TextInput
        placeholder="Email"
        value={email}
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

      <TouchableOpacity
        style={[styles.button, !(email && password) && styles.disabled]}
        onPress={handleLogin}
        disabled={!(email && password)}
      >
        <Text style={styles.buttonText}>Đăng nhập</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Register")}>
        <Text style={styles.link}>Chưa có tài khoản? Đăng ký ngay</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7e7dc",
    padding: 25,
    justifyContent: "center",
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    color: "#5b3a29",
    marginBottom: 30,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#c9b2a6",
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 15,
    color: "#5b3a29",
  },
  button: {
    backgroundColor: "#c68255",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  disabled: {
    backgroundColor: "#d1b7a0",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  link: {
    fontSize: 14,
    color: "#874c3c",
    textAlign: "center",
    marginTop: 12,
  },
});
