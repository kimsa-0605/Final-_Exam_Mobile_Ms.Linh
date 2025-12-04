import { Text, View, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import NavigationBar from "../component/NavigationBar";
import React, { useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  useNavigation,
  NavigationProp,
  useFocusEffect,
} from "@react-navigation/native";
import FontAwesome6 from "react-native-vector-icons/FontAwesome6";
import { RootStackParamList } from "../../App";
import { getUserById } from "../service/UserService";
import EventBus from "../utils/EventBus";

const UserLayout = ({ children }: { children: React.ReactNode }) => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [userId, setUserId] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);

  const fetchUser = async () => {
    const id = await AsyncStorage.getItem("userId");
    setUserId(id);

    if (id) {
      const user = await getUserById(Number(id));
      setAvatar(user?.avatar || null);
    } else {
      setAvatar(null);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchUser();

      EventBus.on("login_success", fetchUser);
      EventBus.on("logout_success", fetchUser);

      return () => {
        EventBus.off("login_success", fetchUser);
        EventBus.off("logout_success", fetchUser);
      };
    }, [])
  );

  const handleLogout = async () => {
    await AsyncStorage.removeItem("userId");
    await AsyncStorage.removeItem("userEmail");
    setUserId(null);
    setAvatar(null);

    EventBus.emit("logout_success");
    navigation.navigate("Login");
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View
        style={{
          height: 50,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#fff",
          paddingHorizontal: 15,
          borderBottomWidth: 1,
          borderBottomColor: "#ccc",
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome6 name="arrow-left" size={26} color="#5b3a29" />
        </TouchableOpacity>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          {!userId ? (
            <>
              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={{ fontWeight: "bold", fontSize: 14 }}>Đăng Ký</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={{ fontWeight: "bold", fontSize: 14 }}>Đăng Nhập</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity onPress={() => navigation.navigate("User")}>
                {avatar ? (
                  <Image
                    source={{ uri: avatar }}
                    style={{ width: 30, height: 30, borderRadius: 15 }}
                  />
                ) : (
                  <FontAwesome6 name="circle-user" size={26} color="#5b3a29" />
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={handleLogout}>
                <Text style={{ fontWeight: "bold", fontSize: 14, color: "#c44" }}>
                  Đăng Xuất
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {children}

      <NavigationBar />
    </SafeAreaView>
  );
};

export default UserLayout;