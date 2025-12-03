import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  FlatList,
  StyleSheet,
  Dimensions,
  TextInput,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback
} from "react-native";
import ProductCard from "../component/ProductCard";
import Banner from "../component/Banner";
import { Product } from "../type/ProductType";
import { createTables, getDbConnection, insertSampleDb } from "../database/dbService";
import { SQLiteDatabase } from "react-native-sqlite-storage";

const screenWidth = Dimensions.get("window").width;
export const numberOfColumns = 2;
export const CARD_MARGIN = 10;
export const CARD_WIDTH =
  (screenWidth - CARD_MARGIN * (numberOfColumns + 1)) / numberOfColumns;

interface Category {
  id: number;
  name: string;
}

const Home = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [searchName, setSearchName] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);

  const [dropdownVisible, setDropdownVisible] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const db: SQLiteDatabase = await getDbConnection();
      const catResults = await db.executeSql("SELECT * FROM categories;");
      const cats: Category[] = [];
      for (let i = 0; i < catResults[0].rows.length; i++) {
        cats.push(catResults[0].rows.item(i));
      }
      setCategories(cats);

      const prodResults = await db.executeSql("SELECT * FROM products;");
      const prods: Product[] = [];
      for (let i = 0; i < prodResults[0].rows.length; i++) {
        prods.push(prodResults[0].rows.item(i));
      }
      setProducts(prods);
      setFiltered(prods);
    };

    loadData();
  }, []);

  useEffect(() => {
    let list = products;

    if (searchName.trim() !== "") {
      list = list.filter(p =>
        p.name.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    if (minPrice.trim() !== "") {
      list = list.filter(p => p.price >= Number(minPrice));
    }
    if (maxPrice.trim() !== "") {
      list = list.filter(p => p.price <= Number(maxPrice));
    }

    if (categoryId) {
      list = list.filter(p => p.category_id === categoryId);
    }

    setFiltered(list);
  }, [searchName, minPrice, maxPrice, categoryId, products]);

  return (
    <View style={{ flex: 1 }}>
      <Banner />
      <View style={styles.container}>
        <Text style={styles.header}>Thời trang cuối năm</Text>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.input}
            placeholder="Tìm theo tên..."
            value={searchName}
            onChangeText={setSearchName}
          />

          <View style={styles.priceRow}>
            <TextInput
              style={[styles.input, styles.priceInput]}
              placeholder="Giá từ"
              keyboardType="numeric"
              value={minPrice}
              onChangeText={setMinPrice}
            />
            <TextInput
              style={[styles.input, styles.priceInput]}
              placeholder="Đến"
              keyboardType="numeric"
              value={maxPrice}
              onChangeText={setMaxPrice}
            />
          </View>

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setDropdownVisible(true)}
          >
            <Text style={styles.dropdownText}>
              {categoryId
                ? categories.find(c => c.id === categoryId)?.name
                : "Tất cả loại"}
            </Text>
          </TouchableOpacity>

          <Modal
            visible={dropdownVisible}
            transparent
            animationType="fade"
          >
            <TouchableWithoutFeedback
              onPress={() => setDropdownVisible(false)}
            >
              <View style={styles.modalOverlay} />
            </TouchableWithoutFeedback>

            <View style={styles.modalContent}>
              <View>
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setCategoryId(null);
                    setDropdownVisible(false);
                  }}
                >
                  <Text>Tất cả loại</Text>
                </TouchableOpacity>

                {categories.map(c => (
                  <TouchableOpacity
                    key={c.id}
                    style={styles.modalItem}
                    onPress={() => {
                      setCategoryId(c.id);
                      setDropdownVisible(false);
                    }}
                  >
                    <Text>{c.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Modal>
        </View>

        <FlatList
          data={filtered}
          numColumns={numberOfColumns}
          renderItem={({ item }) => (
            <ProductCard
              item={item}
              cardMargin={CARD_MARGIN}
              cardWidth={CARD_WIDTH}
            />
          )}
          keyExtractor={(_, index) => index.toString()}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
        />
      </View>
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F1E6",
    paddingTop: 10,
  },
  header: {
    fontSize: 22,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 10,
    color: "#4B3F32",
    letterSpacing: 0.5,
  },
  list: {
    paddingHorizontal: CARD_MARGIN,
    paddingBottom: 20,
  },
  row: {
    justifyContent: "space-between",
  },
  searchBox: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    margin: 10,
    borderRadius: 10,
    elevation: 2,
  },
  input: {
    backgroundColor: "#f2f2f2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  priceInput: {
    width: "48%",
  },
  dropdown: {
    backgroundColor: "#f2f2f2",
    padding: 10,
    borderRadius: 8,
  },
  dropdownText: {
    color: "#4B3F32",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  modalContent: {
    position: "absolute",
    top: 150,
    left: 20,
    right: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    maxHeight: 300,
    elevation: 5,
  },
  modalItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
});
