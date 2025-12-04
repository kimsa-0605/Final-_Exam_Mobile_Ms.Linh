import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { PaymentService, OrderData } from "../service/PaymentService";
import { CartItemService, CartItem } from "../service/CartItemService";

const Checkout = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { items, total } = route.params as { items: CartItem[]; total: number };

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank" | "wallet">("cod");

  const handleConfirm = async () => {
    if (!fullName || !phone || !address) {
      Alert.alert("Vui lòng nhập đầy đủ thông tin nhận hàng");
      return;
    }

    const id = await AsyncStorage.getItem("userId");
    if (!id) {
      Alert.alert("Không xác định được người dùng");
      return;
    }
    const userId = Number(id);

    const orderData: OrderData = { fullName, phone, address, note, paymentMethod };

    const paymentId = await PaymentService.createOrder(items, total, orderData, userId);

    await CartItemService.createOrder(userId, paymentId);

    Alert.alert("Đặt hàng thành công!");
    navigation.navigate("Cart");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Xác nhận đơn hàng</Text>

      <FlatList
        style={{ maxHeight: 250 }}
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>{item.price.toLocaleString()}$</Text>
              <Text>Số lượng: {item.quantity}</Text>
            </View>
          </View>
        )}
      />

      <Text style={styles.section}>Thông tin nhận hàng</Text>
      <TextInput placeholder="Họ và tên" style={styles.input} value={fullName} onChangeText={setFullName} />
      <TextInput placeholder="Số điện thoại" keyboardType="phone-pad" style={styles.input} value={phone} onChangeText={setPhone} />
      <TextInput placeholder="Địa chỉ giao hàng" style={styles.input} value={address} onChangeText={setAddress} />
      <TextInput placeholder="Ghi chú (không bắt buộc)" style={styles.input} value={note} onChangeText={setNote} />

      <Text style={styles.section}>Phương thức thanh toán</Text>
      <View style={styles.methods}>
        <TouchableOpacity style={[styles.method, paymentMethod === "cod" && styles.methodActive]} onPress={() => setPaymentMethod("cod")}>
          <Text style={styles.methodText}>Thanh toán khi nhận hàng</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.method, paymentMethod === "bank" && styles.methodActive]} onPress={() => setPaymentMethod("bank")}>
          <Text style={styles.methodText}>Chuyển khoản ngân hàng</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.method, paymentMethod === "wallet" && styles.methodActive]} onPress={() => setPaymentMethod("wallet")}>
          <Text style={styles.methodText}>Ví MoMo / ZaloPay</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.box}>
        <Text style={styles.total}>Tổng tiền: {total.toLocaleString()}$</Text>
        <TouchableOpacity style={styles.btn} onPress={handleConfirm}>
          <Text style={{ fontSize: 18, color: "#fff", fontWeight: "bold" }}>Đặt hàng</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Checkout;

const styles = StyleSheet.create({
  container: { padding: 15, flex: 1, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  item: { flexDirection: "row", backgroundColor: "#f1f1f1", padding: 12, marginBottom: 10, borderRadius: 10 },
  image: { width: 60, height: 60, borderRadius: 8, marginRight: 12 },
  name: { fontSize: 16, fontWeight: "600" },
  price: { fontSize: 14, color: "green", marginBottom: 4 },
  section: { fontSize: 18, fontWeight: "bold", marginVertical: 10 },
  input: { borderWidth: 1, borderColor: "#ddd", padding: 10, borderRadius: 8, marginBottom: 10 },
  methods: { marginBottom: 15 },
  method: { backgroundColor: "#eee", padding: 12, borderRadius: 8, marginBottom: 8 },
  methodActive: { backgroundColor: "#ef620bff" },
  methodText: { color: "#0b0101ff", fontSize: 14 },
  box: { backgroundColor: "#222", padding: 15, borderRadius: 12 },
  total: { color: "#fff", fontSize: 18, marginBottom: 12 },
  btn: { backgroundColor: "crimson", padding: 12, borderRadius: 10, alignItems: "center" },
});
