import { NavigationProp, useNavigation } from "@react-navigation/native";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import FontAwesome6 from "react-native-vector-icons/FontAwesome6";
import { RootStackParamList } from "../../App";

const NavigationBar = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.navigate("Home")}>
        <FontAwesome6 name="house" size={26} />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Category")}>
        <FontAwesome6 name="shirt" size={26} />
      </TouchableOpacity>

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
  }
});

export default NavigationBar;
