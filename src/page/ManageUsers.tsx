import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import {
  getAllUsers,
  updateUser,
  getUserById,
} from "../service/UserService";
import { getDbConnection } from "../database/dbService";

type UserItem = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
  role?: string;
};

const roles = ["admin", "user"];

const ManagementUser = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserItem[]>([]);
  const [search, setSearch] = useState("");

  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [role, setRole] = useState("");

  const loadUsers = async () => {
    const data = await getAllUsers();
    setUsers(data);
    setFilteredUsers(data);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSearch = (text: string) => {
    setSearch(text);

    const keyword = text.toLowerCase();

    const filter = users.filter(
      (u) =>
        u.name.toLowerCase().includes(keyword) ||
        u.email.toLowerCase().includes(keyword) ||
        (u.phone || "").toLowerCase().includes(keyword)
    );

    setFilteredUsers(filter);
  };

  const handleEditRole = async (id: number) => {
    const user = await getUserById(id);
    if (user) {
      setSelectedUser(user);
      setRole(user.role || "user");
      setModalVisible(true);
    }
  };

  const handleUpdateRole = async () => {
    if (!selectedUser) return;

    await updateUser(selectedUser.id, {
      name: selectedUser.name,
      phone: selectedUser.phone || "",
      address: selectedUser.address || "",
      avatar: selectedUser.avatar || "",
      role: role,
    });

    Alert.alert("✔️ Thành công", "Đã cập nhật vai trò user");
    setModalVisible(false);
    loadUsers();
  };

  const deleteUser = async (id: number) => {
    Alert.alert("Xóa user", "Bạn có chắc muốn xóa?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          const db = await getDbConnection();
          await db.executeSql("DELETE FROM users WHERE id = ?;", [id]);
          Alert.alert("🗑️ Đã xóa user");
          loadUsers();
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: UserItem }) => (
    <View style={styles.card}>
      <Image
        source={{ uri: item.avatar || "https://i.pravatar.cc/100" }}
        style={styles.avatar}
      />

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>#{item.id} — {item.name}</Text>
        <Text style={styles.text}>Email: {item.email}</Text>
        <Text style={styles.text}>Phone: {item.phone}</Text>
        <Text style={styles.text}>Address: {item.address}</Text>
        <Text style={[styles.role, item.role === "admin" ? styles.admin : styles.user]}>
          {item.role}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.btnEdit}
          onPress={() => handleEditRole(item.id)}
        >
          <Text style={styles.btnText}>Role</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnDelete}
          onPress={() => deleteUser(item.id)}
        >
          <Text style={styles.btnText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>

      {/* =============================
          SEARCH
      ============================== */}
      <TextInput
        style={styles.search}
        placeholder="🔍 Tìm kiếm theo tên, email, SDT..."
        value={search}
        onChangeText={handleSearch}
      />

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />

      {/* ==========================
          MODAL EDIT ROLE
      =========================== */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Cập nhật vai trò</Text>

            <Text style={{ marginVertical: 6, fontWeight: "600" }}>
              Chọn vai trò:
            </Text>

            {roles.map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.roleOption,
                  role === r && styles.roleSelected,
                ]}
                onPress={() => setRole(r)}
              >
                <Text style={styles.roleOptionText}>{r}</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalBtnCancel}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalBtnSave}
                onPress={handleUpdateRole}
              >
                <Text style={styles.btnText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
};

export default ManagementUser;


/** =============================
 * style
 * ============================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 12,
  },
  search: {
    backgroundColor: "#f1f2f6",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    fontSize: 16,
  },
  card: {
    flexDirection: "row",
    padding: 12,
    marginBottom: 12,
    borderRadius: 10,
    backgroundColor: "#f2f2f2",
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 60,
    marginRight: 10,
  },
  name: { fontSize: 18, fontWeight: "700" },
  text: { fontSize: 14, marginTop: 1 },
  role: {
    marginTop: 4,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    fontSize: 12,
    alignSelf: "flex-start",
    textTransform: "uppercase",
    fontWeight: "700",
  },
  admin: {
    backgroundColor: "#ff7675",
    color: "white",
  },
  user: {
    backgroundColor: "#74b9ff",
    color: "white",
  },
  actions: {
    justifyContent: "space-around",
  },
  btnEdit: {
    backgroundColor: "#0984e3",
    padding: 8,
    borderRadius: 6,
  },
  btnDelete: {
    backgroundColor: "#d63031",
    padding: 8,
    borderRadius: 6,
  },
  btnText: {
    fontWeight: "600",
    color: "white",
  },

  /* MODAL */
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "85%",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  modalBtnCancel: {
    backgroundColor: "#636e72",
    padding: 10,
    borderRadius: 6,
    width: "45%",
  },
  modalBtnSave: {
    backgroundColor: "#00b894",
    padding: 10,
    borderRadius: 6,
    width: "45%",
  },
  roleOption: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: "#dfe6e9",
    borderRadius: 6,
    marginVertical: 4,
  },
  roleOptionText: { fontSize: 16 },
  roleSelected: {
    backgroundColor: "#00b894",
  },
});
