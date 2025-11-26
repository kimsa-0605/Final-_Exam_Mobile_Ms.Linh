import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Product } from "../type/ProductType";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

type RootStackParamList = {
    Home: undefined;
    ProductDetail: { item: Product };
};

type ProductCardProps = {
    item: Product;
    cardMargin: number;
    cardWidth: number;
}

const ProductCard = ({ item, cardMargin, cardWidth }: ProductCardProps) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const handlePress = () => {
        navigation.navigate("ProductDetail", { item });
    };

    return (
        <TouchableOpacity
            style={[styles.card, { width: cardWidth, marginBottom: cardMargin }]}
            activeOpacity={0.8}
            onPress={handlePress}
        >
            <Image source={{ uri: item.image }} style={[styles.image, { height: cardWidth }]} />
            <View style={styles.infoContainer}>
                <Text style={styles.name} numberOfLines={1}>
                    {item.name}
                </Text>
                <Text style={styles.price}>${item.price}</Text>
            </View>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FAF4E9",
        borderRadius: 12,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#E8DCC4",
        shadowColor: "#6E5845",
        shadowOpacity: 0.15,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 6,
        elevation: 3,
    },
    image: {
        width: "100%",
        resizeMode: "cover",
    },
    infoContainer: {
        padding: 10,
    },
    name: {
        fontSize: 15,
        fontWeight: "600",
        color: "#4B3F32",
    },
    price: {
        fontSize: 14,
        color: "#A9744F",
        fontWeight: "600",
        marginTop: 4,
    },
});

export default ProductCard;
