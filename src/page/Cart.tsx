import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { PaymentService } from "../service/PaymentService";
import { CartItemService, CartItem } from "../service/CartItemService";
import { useNavigation } from "@react-navigation/native";

type OrderItem = CartItem & { status: string };
type OrderGroup = {
  payment_id: number;
  items: OrderItem[];
};

const Cart = () => {
  const navigation = useNavigation<any>();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<OrderGroup[]>([]);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);

  const loadData = async () => {
    const id = await AsyncStorage.getItem("userId");
    if (!id) return;
    const uid = Number(id);

    const items = await CartItemService.getCart(uid);
    setCartItems(items || []);

    const orderList = await PaymentService.getOrders(uid);
    const formattedOrders: OrderGroup[] = orderList
      .map((order) => ({
        payment_id: order.payment_id,
        items: order.items.map((item: any) => ({
          ...item,
          status: item.status || "done",
        })),
      }))
      .filter((order) =>
        order.items.some((item: any) => item.status === "shipping" || item.status === "done")
      );
    setOrders(formattedOrders || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleSelect = (id: number) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const totalCheckout = cartItems
    .filter((x) => selectedItems.includes(x.id))
    .reduce((sum, x) => sum + x.price * x.quantity, 0);

  const handleCheckout = () => {
    const itemsToCheckout = cartItems.filter((x) =>
      selectedItems.includes(x.id)
    );
    if (itemsToCheckout.length === 0) {
      Alert.alert("Vui lòng chọn sản phẩm để thanh toán");
      return;
    }
    navigation.navigate("Checkout", {
      items: itemsToCheckout,
      total: totalCheckout,
    });
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
    const checked = selectedItems.includes(item.id);
    return (
      <View style={styles.cartItem}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => toggleSelect(item.id)}
        >
          <Text style={{ fontSize: 22 }}>{checked ? "✔️" : "◻️"}</Text>
        </TouchableOpacity>

        <Image source={{ uri: item.image }} style={styles.image} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>{item.price.toLocaleString("vi-VN")}$</Text>

          <View style={styles.qtyRow}>
            <TouchableOpacity
              onPress={() => CartItemService.decreaseQty(item.id).then(loadData)}
            >
              <Text style={styles.qtyBtn}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qty}>{item.quantity}</Text>
            <TouchableOpacity
              onPress={() => CartItemService.increaseQty(item.id).then(loadData)}
            >
              <Text style={styles.qtyBtn}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => CartItemService.deleteItem(item.id).then(loadData)}
        >
          <Text style={styles.delete}>🗑</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderOrderItem = ({ item }: { item: OrderGroup }) => {
    const status = item.items[0]?.status || "pending";
    const statusColor =
      status === "shipping" ? "blue" : status === "done" ? "green" : "orange";

    const totalQty = item.items.reduce((sum, x) => sum + (x.quantity ?? 0), 0);
    const totalPrice = item.items.reduce(
      (sum, x) => sum + (x.price ?? 0) * (x.quantity ?? 1),
      0
    );

    return (
      <View style={styles.orderItem}>
        <Text style={styles.orderTitle}>🧾 Đơn hàng #{item.payment_id}</Text>
        {item.items.map((i) => (
          <View key={i.id} style={styles.orderProduct}>
            <Image source={{ uri: i.image }} style={styles.orderImage} />
            <View style={{ flex: 1 }}>
              <Text>{i.name}</Text>
              <Text>
                {i.price.toLocaleString("vi-VN")}$ x {i.quantity}
              </Text>
            </View>
          </View>
        ))}
        <Text style={styles.totalOrder}>Tổng tiền: {totalPrice.toLocaleString("vi-VN")}$</Text>
        <Text style={[styles.status, { color: statusColor }]}>
          Trạng thái: {status === "done" ? "Hoàn thành" : "Đang giao"}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Giỏ hàng</Text>
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCartItem}
      />

      <View style={styles.checkoutBox}>
        <Text style={styles.checkoutTotal}>
          Tổng thanh toán: {totalCheckout.toLocaleString("vi-VN")}$
        </Text>
        <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 18 }}>
            Thanh toán
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Lịch sử đơn hàng</Text>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.payment_id?.toString()}
        renderItem={renderOrderItem}
      />
    </View>
  );
};

export default Cart;

const styles = StyleSheet.create({
  container: { padding: 15, backgroundColor: "#fff", flex: 1 },
  title: { fontSize: 22, fontWeight: "bold", marginVertical: 15 },

  cartItem: {
    flexDirection: "row",
    backgroundColor: "#f7f7f7",
    padding: 12,
    borderRadius: 12,
    marginVertical: 8,
    alignItems: "center",
  },
  checkbox: { marginRight: 10 },

  image: { width: 70, height: 70, borderRadius: 10, marginRight: 12 },

  name: { fontSize: 16, fontWeight: "600" },
  price: { fontSize: 14, color: "green", marginVertical: 6 },

  qtyRow: { flexDirection: "row", alignItems: "center" },
  qtyBtn: { fontSize: 22, paddingHorizontal: 12, backgroundColor: "#eee", borderRadius: 5 },
  qty: { fontSize: 16, marginHorizontal: 12 },

  delete: { fontSize: 24, color: "red", marginLeft: 10 },

  checkoutBox: {
    padding: 15,
    backgroundColor: "#222",
    borderRadius: 12,
    marginVertical: 20,
  },
  checkoutTotal: { color: "#fff", fontSize: 18, marginBottom: 12 },
  checkoutBtn: { backgroundColor: "crimson", padding: 12, borderRadius: 10, alignItems: "center" },

  orderItem: { backgroundColor: "#f1f1f1", padding: 15, borderRadius: 12, marginBottom: 12 },
  orderTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 6 },
  orderProduct: { flexDirection: "row", marginVertical: 5, alignItems: "center" },
  orderImage: { width: 50, height: 50, borderRadius: 8, marginRight: 10 },
  totalOrder: { fontWeight: "bold", marginTop: 6 },
  status: { fontWeight: "bold", marginTop: 6 },
});
