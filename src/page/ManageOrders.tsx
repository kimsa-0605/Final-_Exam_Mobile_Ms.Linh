import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SQLiteDatabase, openDatabase } from "react-native-sqlite-storage";
import { CartItem } from "../service/CartItemService";

type Order = {
  payment_id: number;
  fullName: string;
  phone: string;
  address: string;
  note?: string;
  items: CartItem[];
};

const ManageOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [searchText, setSearchText] = useState("");
  const [db, setDb] = useState<SQLiteDatabase | null>(null);

  useEffect(() => {
    const init = async () => {
      const database = await openDatabase({ name: "clothing_app.db" });
      setDb(database);
      const allOrders = await getAllOrders(database);
      setOrders(allOrders);
      setFilteredOrders(allOrders);
    };
    init();
  }, []);

  const getAllOrders = async (database: SQLiteDatabase) => {
    const result = await database.executeSql(
      `SELECT * FROM payments ORDER BY id DESC`
    );
    const rows = result[0].rows;
    const allOrders: Order[] = [];

    for (let i = 0; i < rows.length; i++) {
      const payment = rows.item(i);
      const itemsResult = await database.executeSql(
        `SELECT cart_items.*, products.name, products.image, products.price
         FROM cart_items 
         JOIN products ON cart_items.product_id = products.id
         WHERE cart_items.payment_id = ?`,
        [payment.id]
      );

      const itemRows = itemsResult[0].rows;
      const orderItems: CartItem[] = [];
      for (let j = 0; j < itemRows.length; j++) orderItems.push(itemRows.item(j));

      allOrders.push({
        payment_id: payment.id,
        fullName: payment.fullName,
        phone: payment.phone,
        address: payment.address,
        note: payment.note,
        items: orderItems,
      });
    }

    return allOrders;
  };

  const updateStatus = async (
    paymentId: number,
    itemId: number,
    newStatus: string
  ) => {
    if (!db) return;
    await db.executeSql(`UPDATE cart_items SET status = ? WHERE id = ?`, [
      newStatus,
      itemId,
    ]);

    const updatedOrders = await getAllOrders(db);
    setOrders(updatedOrders);
    setFilteredOrders(
      updatedOrders.filter((order) =>
        order.fullName.toLowerCase().includes(searchText.toLowerCase())
      )
    );
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    const filtered = orders.filter((order) =>
      order.fullName.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredOrders(filtered);
  };

  const renderItem = ({ item }: { item: CartItem & any }) => {
    let statusStyle = styles.statusPending;
    if (item.status === "done") statusStyle = styles.statusDone;
    if (item.status === "shipping") statusStyle = styles.statusShipping;

    return (
      <View style={styles.itemContainer}>
        <Image source={{ uri: item.image }} style={styles.image} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text>Quantity: {item.quantity}</Text>
          <Text>Price: ${item.price}</Text>

          <View style={[styles.statusBadge, statusStyle]}>
            <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
          </View>

          <View style={styles.buttons}>
            {item.status !== "done" && (
              <TouchableOpacity
                style={[styles.button, styles.buttonDone]}
                onPress={() => updateStatus(item.payment_id, item.id, "done")}
              >
                <Text style={styles.buttonText}>Mark Done</Text>
              </TouchableOpacity>
            )}

            {item.status !== "shipping" && (
              <TouchableOpacity
                style={[styles.button, styles.buttonShipping]}
                onPress={() => updateStatus(item.payment_id, item.id, "shipping")}
              >
                <Text style={styles.buttonText}>Mark Shipping</Text>
              </TouchableOpacity>
            )}

            {item.status !== "pending" && (
              <TouchableOpacity
                style={[styles.button, styles.buttonPending]}
                onPress={() => updateStatus(item.payment_id, item.id, "pending")}
              >
                <Text style={styles.buttonText}>Mark Pending</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderOrderHeader = (order: Order) => (
    <View style={styles.orderHeader}>
      <Text style={{ fontWeight: "bold", fontSize: 16 }}>
        👤 {order.fullName}
      </Text>
      <Text>📞 {order.phone}</Text>
      <Text>📍 {order.address}</Text>
      {order.note ? <Text>📝 Note: {order.note}</Text> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <TextInput
        placeholder="🔍 Search by user name..."
        value={searchText}
        onChangeText={handleSearch}
        style={styles.searchInput}
      />

      <FlatList
        data={filteredOrders}
        keyExtractor={(order) => order.payment_id.toString()}
        renderItem={({ item }) => (
          <View style={{ marginBottom: 15 }}>
            {renderOrderHeader(item)}
            <FlatList
              data={item.items}
              keyExtractor={(i) => i.id.toString()}
              renderItem={renderItem}
            />
          </View>
        )}
      />
    </View>
  );
};

export default ManageOrders;

const styles = StyleSheet.create({
  searchInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: "#fff",
  },

  orderHeader: {
    backgroundColor: "#f5efe6",
    borderWidth: 1,
    borderColor: "#d2c5b0",
    padding: 10,
    borderRadius: 10,
    marginBottom: 6,
  },

  itemContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 10,
    marginBottom: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },

  image: { width: 60, height: 60, borderRadius: 6 },
  name: { fontWeight: "bold", fontSize: 15 },

  statusBadge: {
    marginTop: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#fff",
    letterSpacing: 1,
  },

  statusDone: { backgroundColor: "#3b7f52" },
  statusShipping: { backgroundColor: "#c27c37" },
  statusPending: { backgroundColor: "#8b2f2f" },

  buttons: { flexDirection: "row", marginTop: 6 },
  button: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    borderRadius: 8,
  },
  buttonDone: { backgroundColor: "#4a9a6b" },
  buttonShipping: { backgroundColor: "#d88a3a" },
  buttonPending: { backgroundColor: "#b33a3a" },

  buttonText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
});
