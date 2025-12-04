import React, { useCallback, useEffect, useState } from "react";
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
import { useRoute, RouteProp } from "@react-navigation/native";

import { getCategories } from "../service/CategoryService";

type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  category_id: number;
  description: string;
};

type Category = {
  id: number;
  name: string;
};

type RouteParams = {
  ManageProducts?: {
    defaultCategory?: number;
  };
};

const ManageProducts = () => {
  // ---------- state (top-level hooks only) ----------
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [search, setSearch] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [nameInput, setNameInput] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [imageInput, setImageInput] = useState("");
  const [descInput, setDescInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const route = useRoute<RouteProp<RouteParams, "ManageProducts">>();
  const defaultCategoryFromRoute = route?.params?.defaultCategory ?? null;

  // ---------- load categories & products ----------
  const loadCategories = useCallback(async () => {
    try {
      // getCategories is expected to be an async function returning Category[]
      const list = await getCategories();
      if (Array.isArray(list)) setCategories(list);
    } catch (err) {
      console.warn("loadCategories error:", err);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const db: SQLiteDatabase = await getDbConnection();
      const result = await db.executeSql("SELECT * FROM products;");
      const rows = result[0].rows;
      const list: Product[] = [];
      for (let i = 0; i < rows.length; i++) {
        list.push(rows.item(i));
      }
      setProducts(list);
      setFiltered(list);
    } catch (err) {
      console.warn("loadProducts error:", err);
    }
  }, []);

  // load once on mount
  useEffect(() => {
    loadCategories();
    loadProducts();
  }, [loadCategories, loadProducts]);

  // if route passed default category, set it (do this in effect, not conditionally)
  useEffect(() => {
    if (defaultCategoryFromRoute !== null && defaultCategoryFromRoute !== undefined) {
      setSelectedCategory(defaultCategoryFromRoute);
    }
  }, [defaultCategoryFromRoute]);

  // ---------- search filter ----------
  useEffect(() => {
    if (!search.trim()) setFiltered(products);
    else {
      const q = search.toLowerCase();
      setFiltered(products.filter((p) => p.name?.toLowerCase().includes(q)));
    }
  }, [search, products]);

  // ---------- modal handlers ----------
  const openAddModal = () => {
    setEditingProduct(null);
    setNameInput("");
    setPriceInput("");
    setImageInput("");
    setDescInput("");
    // if categories exist and no selectedCategory, optionally set first category
    // but leave selection to user; we keep whatever selectedCategory already is (could come from route)
    setModalVisible(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setNameInput(product.name ?? "");
    setPriceInput(product.price?.toString() ?? "");
    setImageInput(product.image ?? "");
    setDescInput(product.description ?? "");
    setSelectedCategory(product.category_id ?? null);
    setModalVisible(true);
  };

  // ---------- save / delete ----------
  const saveProduct = async () => {
    if (!nameInput.trim() || !priceInput.trim() || !imageInput.trim()) {
      Alert.alert("Lỗi", "Tên, giá và ảnh không được để trống");
      return;
    }

    if (selectedCategory === null) {
      Alert.alert("Lỗi", "Bạn phải chọn Category");
      return;
    }

    try {
      const db: SQLiteDatabase = await getDbConnection();

      if (editingProduct) {
        await db.executeSql(
          `UPDATE products SET name=?, price=?, image=?, category_id=?, description=? WHERE id=?`,
          [
            nameInput,
            parseFloat(priceInput),
            imageInput,
            selectedCategory,
            descInput,
            editingProduct.id,
          ]
        );
      } else {
        await db.executeSql(
          `INSERT INTO products (name, price, image, category_id, description) VALUES (?, ?, ?, ?, ?)`,
          [nameInput, parseFloat(priceInput), imageInput, selectedCategory, descInput]
        );
      }

      setModalVisible(false);
      // reload products after save
      await loadProducts();
    } catch (err) {
      console.warn("saveProduct error:", err);
      Alert.alert("Lỗi", "Không thể lưu sản phẩm");
    }
  };

  const deleteProduct = async (id: number) => {
    Alert.alert("Xóa sản phẩm", "Bạn có chắc muốn xóa sản phẩm này?", [
      { text: "Hủy" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            const db: SQLiteDatabase = await getDbConnection();
            await db.executeSql("DELETE FROM products WHERE id=?", [id]);
            await loadProducts();
          } catch (err) {
            console.warn("deleteProduct error:", err);
            Alert.alert("Lỗi", "Xóa không thành công");
          }
        },
      },
    ]);
  };

  // ---------- render ----------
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
          <View style={styles.card}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.img} />
            ) : null}
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>${item.price}</Text>

            <View style={styles.row}>
              <TouchableOpacity style={styles.edit} onPress={() => openEditModal(item)}>
                <Text style={styles.editText}>Sửa</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.delete} onPress={() => deleteProduct(item.id)}>
                <Text style={styles.deleteText}>Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.overlay}
        >
          <View style={styles.modal}>
            <ScrollView>
              <Text style={styles.modalTitle}>{editingProduct ? "Sửa sản phẩm" : "Thêm sản phẩm"}</Text>

              <TextInput
                style={styles.input}
                placeholder="Tên sản phẩm"
                value={nameInput}
                onChangeText={setNameInput}
              />
              <TextInput
                style={styles.input}
                placeholder="Giá"
                keyboardType="numeric"
                value={priceInput}
                onChangeText={setPriceInput}
              />
              <TextInput
                style={styles.input}
                placeholder="URL ảnh"
                value={imageInput}
                onChangeText={setImageInput}
              />
              <TextInput
                style={styles.input}
                placeholder="Mô tả"
                value={descInput}
                onChangeText={setDescInput}
                multiline
              />

              {/* --- CATEGORY --- */}
              <Text style={styles.catTitle}>Chọn Category:</Text>
              <View style={styles.catList}>
                {categories.map((c) => {
                  const isSelected = selectedCategory === c.id;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.catItem,
                        { backgroundColor: isSelected ? "#ffe4e4ff" : "#FDF5E6" },
                      ]}
                      onPress={() => setSelectedCategory(c.id)}
                    >
                      <Text style={styles.catText}>{c.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.btnRow}>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text style={{ marginRight: 20 }}>Hủy</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveBtn} onPress={saveProduct}>
                  <Text style={{ color: "white" }}>Lưu</Text>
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

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#FFF8E7" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 10, textAlign: "center" },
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
  addBtnText: { color: "white", fontWeight: "700" },

  card: { backgroundColor: "white", padding: 12, borderRadius: 10, marginBottom: 12 },
  img: { width: "100%", height: 180, borderRadius: 10, marginBottom: 10 },
  name: { fontSize: 18, fontWeight: "700" },
  price: { fontSize: 16, fontWeight: "600", color: "#6A4E23" },

  row: { flexDirection: "row", justifyContent: "flex-end", marginTop: 10 },
  edit: { marginRight: 20 },
  editText: { color: "#2a81ea" },
  delete: {},
  deleteText: { color: "red" },

  /* MODAL */
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center" },
  modal: { backgroundColor: "white", borderRadius: 14, padding: 20, margin: 20 },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 15 },

  input: {
    backgroundColor: "#f2f2f2",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },

  /* CATEGORY */
  catTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8, marginTop: 5 },
  catList: { flexDirection: "row", flexWrap: "wrap" },
  catItem: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#E8DCC4",
    marginRight: 8,
    marginBottom: 8,
  },
  catText: { color: "#4B3F32", fontWeight: "500" },

  btnRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 15 },
  saveBtn: { backgroundColor: "#6A4E23", padding: 12, borderRadius: 10 },
});
