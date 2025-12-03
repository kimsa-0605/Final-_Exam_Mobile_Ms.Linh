import { NavigationProp, useNavigation } from "@react-navigation/native";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import FontAwesome6 from "react-native-vector-icons/FontAwesome6";
import { RootStackParamList } from "../../App";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState, useEffect } from "react";
import EventBus from "../utils/EventBus";

const NavigationBar = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [email, setEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const fetchUser = async () => {
    try {
      const storedEmail = await AsyncStorage.getItem("userEmail");
      setEmail(storedEmail);

      const id = await AsyncStorage.getItem("userId");
      setUserId(id);
    } catch (error) {
      console.log("AsyncStorage error:", error);
    }
  };

  useEffect(() => {
    fetchUser();
    EventBus.on("login_success", fetchUser);
    EventBus.on("logout_success", fetchUser);

    return () => {
      EventBus.off("login_success", fetchUser);
      EventBus.off("logout_success", fetchUser);
    };
  }, []);


  return (
    <View style={styles.container}>
      {email === "admin@example.com" ? (
        <>
          <TouchableOpacity onPress={() => navigation.navigate("Admin")}>
            <FontAwesome6 name="gear" size={26} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("Home")}>
            <FontAwesome6 name="house" size={26} />
          </TouchableOpacity>
        </>
      ) : (
        <>
          {
            userId ? (
            <>
              <TouchableOpacity onPress={() => navigation.navigate("Home")}>
                <FontAwesome6 name="house" size={26} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate("Category")}>
                <FontAwesome6 name="shirt" size={26} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate("Cart")}>
                <FontAwesome6 name="cart-shopping" size={26} />
              </TouchableOpacity>
            </>
            ) : (
              <>
                <TouchableOpacity onPress={() => navigation.navigate("Home")}>
                <FontAwesome6 name="house" size={26} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate("Category")}>
                  <FontAwesome6 name="shirt" size={26} />
                </TouchableOpacity>
            </>
            )
          }
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flexDirection: "row", 
    justifyContent: "space-around", 
    alignItems: "center", 
    width: "100%", 
    paddingVertical: 12, 
    backgroundColor: "#fff", 
    position: "absolute", 
    bottom: 0, 
    left: 0, 
    zIndex: 999, 
    borderTopColor: "#ccc", 
    borderTopWidth: 1 
  },
});

export default NavigationBar;

