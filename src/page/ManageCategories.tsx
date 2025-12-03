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

interface Category {
  id: number;
  name: string;
}

const ManageCategories = () => {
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
      await db.executeSql("INSERT INTO categories (name) VALUES (?)", [nameInput]);
    }

    setModalVisible(false);
    loadCategories();
  };

  const deleteCategory = async (id: number) => {
    Alert.alert(
      "Xóa danh mục",
      "Bạn có chắc muốn xóa danh mục này?",
      [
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
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quản lý danh mục</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Tìm kiếm danh mục..."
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
                style={styles.editBtn}
                onPress={() => openEditModal(item)}
              >
                <Text style={styles.editText}>Sửa</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deleteCategory(item.id)}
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
                {editingCategory ? "Sửa danh mục" : "Thêm danh mục"}
              </Text>

              <TextInput
                style={styles.modalInput}
                placeholder="Tên danh mục"
                value={nameInput}
                onChangeText={setNameInput}
              />

              <View style={styles.modalBtns}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text>Hủy</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveBtn} onPress={saveCategory}>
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

export default ManageCategories;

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
  categoryCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    padding: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryName: { fontSize: 16, fontWeight: "600", color: "#3a2b1f" },
  actionRow: { flexDirection: "row" },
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
    maxHeight: "50%",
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
