import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, TextInput } from 'react-native';
import React, { useEffect, useState } from 'react';
import { SQLiteDatabase, openDatabase } from 'react-native-sqlite-storage';
import { CartItem } from '../service/CartItemService';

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
  const [searchText, setSearchText] = useState('');
  const [db, setDb] = useState<SQLiteDatabase | null>(null);

  useEffect(() => {
    const init = async () => {
      const database = await openDatabase({ name: 'clothing_app.db' });
      setDb(database);
      const allOrders = await getAllOrders(database);
      setOrders(allOrders);
      setFilteredOrders(allOrders);
    };
    init();
  }, []);

  const getAllOrders = async (database: SQLiteDatabase) => {
    const result = await database.executeSql(`SELECT * FROM payments ORDER BY id DESC`);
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

  const updateStatus = async (paymentId: number, itemId: number, newStatus: string) => {
    if (!db) return;
    await db.executeSql(`UPDATE cart_items SET status = ? WHERE id = ?`, [newStatus, itemId]);
    const updatedOrders = await getAllOrders(db);
    setOrders(updatedOrders);
    setFilteredOrders(updatedOrders.filter(order => order.fullName.toLowerCase().includes(searchText.toLowerCase())));
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    const filtered = orders.filter(order =>
      order.fullName.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredOrders(filtered);
  };

  const renderItem = ({ item }: { item: CartItem & any }) => (
    <View style={styles.itemContainer}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text>Quantity: {item.quantity}</Text>
        <Text>Price: ${item.price}</Text>
        <Text>Status: {item.status}</Text>
        <View style={styles.buttons}>
          {item.status !== 'done' && (
            <TouchableOpacity
              style={styles.button}
              onPress={() => updateStatus(item.payment_id, item.id, 'done')}
            >
              <Text style={styles.buttonText}>Mark Done</Text>
            </TouchableOpacity>
          )}
          {item.status !== 'shipping' && (
            <TouchableOpacity
              style={styles.button}
              onPress={() => updateStatus(item.payment_id, item.id, 'shipping')}
            >
              <Text style={styles.buttonText}>Mark Shipping</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  const renderOrderHeader = (order: Order) => (
    <View style={styles.orderHeader}>
      <Text style={{ fontWeight: 'bold', fontSize: 16 }}>{order.fullName}</Text>
      <Text>Phone: {order.phone}</Text>
      <Text>Address: {order.address}</Text>
      {order.note ? <Text>Note: {order.note}</Text> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <TextInput
        placeholder="Search by user name"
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
    borderColor: '#ccc',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 10,
  },
  orderHeader: {
    backgroundColor: '#f2f2f2',
    padding: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    marginBottom: 5,
    borderRadius: 8,
    elevation: 2,
  },
  image: { width: 60, height: 60, borderRadius: 5 },
  name: { fontWeight: 'bold', fontSize: 16 },
  buttons: { flexDirection: 'row', marginTop: 5 },
  button: {
    backgroundColor: '#007bff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 5,
    borderRadius: 4,
  },
  buttonText: { color: '#fff', fontSize: 12 },
});
