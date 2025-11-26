import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { CategoryType } from "../type/CategoryType";
import { getCategories } from "../service/CategoryService";
import { Product } from "../type/ProductType";
import { getProductsByCategory } from "../service/ProductService";
import ProductCard from "../component/ProductCard";
import { CARD_MARGIN, CARD_WIDTH, numberOfColumns } from "./Home";

const Category = () => {
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<CategoryType | null>(null);
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            return await getCategories();
        };
        fetchCategories().then(data => setCategories(data));
    }, []);

    useEffect(() => {
        if (categories.length > 0) {
            setSelectedCategory(categories[0]);
        }
    }, [categories]);

    useEffect(() => {
        const fetchProductsByCategory = async (categoryId: number) => {
            const products = await getProductsByCategory(categoryId);
            return products;
        }
        if (selectedCategory) {
            fetchProductsByCategory(selectedCategory.id).then(data => setProducts(data));
        }
    }, [selectedCategory]);

    return (
        <View style={{ flex: 1, alignItems: 'center' }}>
            <View style={styles.categoryList}>
                {categories.map(category => {
                    const isSelected = selectedCategory?.id === category.id;
                    return (
                        <TouchableOpacity key={category.id} onPress={() => setSelectedCategory(category)}>
                            <Text style={[styles.categoryItem, { backgroundColor: isSelected ? "#ffe4e4ff" : "#FDF5E6" }]} >
                                {category.name}
                            </Text>
                        </TouchableOpacity>
                    )
                })}
            </View>

            <FlatList
                data={products}
                renderItem={({ item }) => (
                    <View style={styles.cardWrapper}>
                        <ProductCard item={item} cardMargin={0} cardWidth={CARD_WIDTH} />
                    </View>
                )}
                numColumns={numberOfColumns}
                keyExtractor={(_, index) => index.toString()}
                columnWrapperStyle={styles.row}
                contentContainerStyle={styles.list}
            />
        </View>
    )
}

export default Category;

const styles = StyleSheet.create({
    categoryList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 10,
        width: '90%',
    },
    categoryItem: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        margin: 5,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: "#E8DCC4",    
        color: "#4B3F32",           
        fontWeight: "500",
    },
    list: {
        paddingHorizontal: CARD_MARGIN,
        paddingBottom: 20,
    },
    row: {
        justifyContent: "flex-start",
        marginBottom: CARD_MARGIN, 
    },
    cardWrapper: {
        marginRight: CARD_MARGIN, 
        marginBottom: CARD_MARGIN, 
    },
});
