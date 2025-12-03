import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from "react-native";
import { getDbConnection } from "../database/dbService";
import { SQLiteDatabase } from "react-native-sqlite-storage";

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category_id: number;
  description: string;
}

const ManageProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [search, setSearch] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [imageInput, setImageInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [descInput, setDescInput] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const db: SQLiteDatabase = await getDbConnection();
    const result = await db.executeSql("SELECT * FROM products;");

    const list: Product[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      list.push(result[0].rows.item(i));
    }
    setProducts(list);
    setFiltered(list);
  };

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(products);
    } else {
      setFiltered(
        products.filter((p) =>
          p.name.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  }, [search, products]);

  const openAddModal = () => {
    setEditingProduct(null);
    setNameInput("");
    setPriceInput("");
    setImageInput("");
    setCategoryInput("");
    setDescInput("");
    setModalVisible(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setNameInput(product.name);
    setPriceInput(product.price.toString());
    setImageInput(product.image);
    setCategoryInput(product.category_id.toString());
    setDescInput(product.description);
    setModalVisible(true);
  };

  const saveProduct = async () => {
    if (!nameInput.trim() || !priceInput.trim() || !imageInput.trim()) {
      Alert.alert("Lỗi", "Tên, giá và ảnh không được để trống");
      return;
    }

    const db: SQLiteDatabase = await getDbConnection();

    if (editingProduct) {
      await db.executeSql(
        `UPDATE products SET name=?, price=?, image=?, category_id=?, description=? WHERE id=?`,
        [
          nameInput,
          parseFloat(priceInput),
          imageInput,
          parseInt(categoryInput) || null,
          descInput,
          editingProduct.id,
        ]
      );
    } else {
      await db.executeSql(
        `INSERT INTO products (name, price, image, category_id, description) VALUES (?, ?, ?, ?, ?)`,
        [
          nameInput,
          parseFloat(priceInput),
          imageInput,
          parseInt(categoryInput) || null,
          descInput,
        ]
      );
    }

    setModalVisible(false);
    loadProducts();
  };

  const deleteProduct = async (id: number) => {
    Alert.alert(
      "Xóa sản phẩm",
      "Bạn có chắc muốn xóa sản phẩm này?",
      [
        { text: "Hủy" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            const db: SQLiteDatabase = await getDbConnection();
            await db.executeSql("DELETE FROM products WHERE id=?", [id]);
            loadProducts();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quản lý sản phẩm</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Tìm kiếm theo tên..."
        value={search}
        onChangeText={setSearch}
      />

      <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
        <Text style={styles.addBtnText}>+ Thêm sản phẩm</Text>
      </TouchableOpacity>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.productCard}>
            <Image source={{ uri: item.image }} style={styles.productImage} />
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productPrice}>${item.price}</Text>
              <Text numberOfLines={2} style={styles.productDesc}>
                {item.description}
              </Text>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => openEditModal(item)}
              >
                <Text style={styles.editText}>Sửa</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deleteProduct(item.id)}
              >
                <Text style={styles.deleteText}>Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modalVisible} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            <ScrollView contentContainerStyle={styles.modalBox}>
              <Text style={styles.modalTitle}>
                {editingProduct ? "Sửa sản phẩm" : "Thêm sản phẩm"}
              </Text>

              {imageInput.trim() !== "" && (
                <Image
                  source={{ uri: imageInput }}
                  style={styles.previewImage}
                />
              )}

              <TextInput
                style={styles.modalInput}
                placeholder="Tên sản phẩm"
                value={nameInput}
                onChangeText={setNameInput}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Giá"
                value={priceInput}
                onChangeText={setPriceInput}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="URL ảnh"
                value={imageInput}
                onChangeText={setImageInput}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Category ID"
                value={categoryInput}
                onChangeText={setCategoryInput}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Mô tả"
                value={descInput}
                onChangeText={setDescInput}
                multiline
              />

              <View style={styles.modalBtns}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text>Hủy</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveBtn} onPress={saveProduct}>
                  <Text style={{ color: "#fff", fontWeight: "600" }}>Lưu</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default ManageProducts;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#FFF8E7" },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 10,
    color: "#50341a",
    textAlign: "center",
  },
  searchInput: {
    backgroundColor: "#f2f2f2",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  addBtn: {
    backgroundColor: "#6A4E23",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: "center",
  },
  addBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  productCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    padding: 10,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  productImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 10,
  },
  productInfo: { marginBottom: 10 },
  productName: { fontSize: 18, fontWeight: "700", color: "#3a2b1f" },
  productPrice: { fontSize: 16, fontWeight: "600", color: "#6A4E23", marginBottom: 4 },
  productDesc: { fontSize: 14, color: "#555" },
  actionRow: { flexDirection: "row", justifyContent: "flex-end" },
  editBtn: { marginRight: 15 },
  editText: { color: "#2a81ea", fontWeight: "600" },
  deleteBtn: {},
  deleteText: { color: "red", fontWeight: "600" },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContainer: {
    width: "90%",
    maxHeight: "85%",
    borderRadius: 16,
    backgroundColor: "#fff",
    padding: 20,
  },
  modalBox: { paddingBottom: 10 },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
    textAlign: "center",
    color: "#4e3820",
  },
  previewImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 15,
    resizeMode: "cover",
  },
  modalInput: {
    backgroundColor: "#f2f2f2",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  modalBtns: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
  },
  cancelBtn: { marginRight: 15 },
  saveBtn: {
    backgroundColor: "#6A4E23",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
});
