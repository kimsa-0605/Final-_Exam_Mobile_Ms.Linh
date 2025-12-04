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
} from "react-native";
import { getDbConnection } from "../database/dbService";
import { SQLiteDatabase } from "react-native-sqlite-storage";
import { useNavigation } from "@react-navigation/native";

interface Category {
  id: number;
  name: string;
}

const ManageCategories = () => {
  const navigation: any = useNavigation();

  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [nameInput, setNameInput] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const db: SQLiteDatabase = await getDbConnection();
    const result = await db.executeSql("SELECT * FROM categories;");
    const list: Category[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      list.push(result[0].rows.item(i));
    }
    setCategories(list);
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingCategory(null);
    setNameInput("");
    setModalVisible(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setNameInput(category.name);
    setModalVisible(true);
  };

  const saveCategory = async () => {
    if (!nameInput.trim()) {
      Alert.alert("Lỗi", "Tên danh mục không được để trống");
      return;
    }

    const db: SQLiteDatabase = await getDbConnection();

    if (editingCategory) {
      await db.executeSql("UPDATE categories SET name=? WHERE id=?", [
        nameInput,
        editingCategory.id,
      ]);
    } else {
      await db.executeSql("INSERT INTO categories (name) VALUES (?)", [
        nameInput,
      ]);
    }

    setModalVisible(false);
    loadCategories();
  };

  const deleteCategory = async (id: number) => {
    Alert.alert("Xóa danh mục", "Bạn có chắc muốn xóa?", [
      { text: "Hủy" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          const db: SQLiteDatabase = await getDbConnection();
          await db.executeSql("DELETE FROM categories WHERE id=?", [id]);
          loadCategories();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quản lý danh mục</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Tìm kiếm..."
        value={search}
        onChangeText={setSearch}
      />

      <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
        <Text style={styles.addBtnText}>+ Thêm danh mục</Text>
      </TouchableOpacity>

      <FlatList
        data={filteredCategories}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.categoryCard}>
            <Text style={styles.categoryName}>{item.name}</Text>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.smallBtn}
                onPress={() =>
                  navigation.navigate("ManageProducts", {
                    defaultCategory: item.id, // ⭐ TRUYỀN CATEGORY
                  })
                }
              >
                <Text style={{ color: "#fff" }}>+ Sản phẩm</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => openEditModal(item)}>
                <Text style={styles.editText}>Sửa</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteCategory(item.id)}>
                <Text style={styles.deleteText}>Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* MODAL ADD / EDIT */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editingCategory ? "Sửa danh mục" : "Thêm danh mục"}
              </Text>

              <TextInput
                style={styles.modalInput}
                placeholder="Tên danh mục"
                value={nameInput}
                onChangeText={setNameInput}
              />

              <View style={styles.modalBtns}>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={saveCategory}>
                  <Text style={{ color: "#fff" }}>Lưu</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default ManageCategories;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#FFF8E7" },
  title: { fontSize: 22, fontWeight: "700", textAlign: "center", marginBottom: 10 },
  searchInput: {
    backgroundColor: "#eee",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  addBtn: {
    backgroundColor: "#6A4E23",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 15,
  },
  addBtnText: { color: "#fff", fontWeight: "600" },
  categoryCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  categoryName: { fontSize: 16, fontWeight: "600" },
  actionRow: { flexDirection: "row", alignItems: "center" },
  smallBtn: {
    backgroundColor: "#6A4E23",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 10,
  },
  editText: { color: "#2a81ea", marginRight: 10 },
  deleteText: { color: "red" },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 15 },
  modalInput: {
    backgroundColor: "#eee",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  modalBtns: { flexDirection: "row", justifyContent: "space-between" },
  saveBtn: {
    backgroundColor: "#6A4E23",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
});
