
import React, { ReactNode, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Home from './src/page/Home';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Category from './src/page/Category';
import UserLayout from './src/layout/UserLayout';
import ProductDetail from './src/component/ProductDetail';
import Login from './src/page/Login';
import User from './src/page/User';
import Register from './src/page/Register';
import Admin from './src/page/Admin';
import ManageUsers from './src/page/ManageUsers';
import ManageProducts from './src/page/ManageProducts';
import Cart from './src/page/Cart';
import { createTables, getDbConnection, insertSampleDb } from './src/database/dbService';
import Checkout from './src/page/Checkout';
import ManageCategories from './src/page/ManageCategories';
import ManageOrders from './src/page/ManageOrders';

export type RootStackParamList = {
  Home: undefined;
  Category: undefined;
  ProductDetail: undefined;
  Register: undefined;
  Login: undefined;
  User: undefined;
  Admin: undefined;
  ManageUsers: undefined;
  ManageProducts: undefined;
  ManageCategories: undefined;
  Cart: undefined;
  Checkout: undefined;
  ManageOrders: undefined;
}

const UserProvider = ({ children }: { children: ReactNode }) => {
  return <>{children}</>;
};

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const Stack = createNativeStackNavigator<RootStackParamList>();

  useEffect(() => {
    const setup = async () => {
      const db = await getDbConnection();
      await createTables(db);
      await insertSampleDb(db);
      console.log("Database setup complete");
    };

    setup();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <UserProvider>
        <NavigationContainer> 
          <UserLayout>
            <Stack.Navigator initialRouteName='Home'>
              <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
              <Stack.Screen name="Category" component={Category} options={{ headerShown: false }} />
              <Stack.Screen name="ProductDetail" component={ProductDetail} options={{ headerShown: false }} />
              <Stack.Screen name="Register" component={Register} options={{ headerShown: false }} />
              <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
              <Stack.Screen name="User" component={User} options={{ headerShown: false }} />
              <Stack.Screen name="Admin" component={Admin} options={{ headerShown: false }} />
              <Stack.Screen name="ManageUsers" component={ManageUsers} options={{ headerShown: false }} />
              <Stack.Screen name="ManageProducts" component={ManageProducts} options={{ headerShown: false }} />
              <Stack.Screen name="ManageCategories" component={ManageCategories} options={{ headerShown: false }} />
              <Stack.Screen name="ManageOrders" component={ManageOrders} options={{ headerShown: false }} />
              <Stack.Screen name="Cart" component={Cart} options={{ headerShown: false }} />
              <Stack.Screen name="Checkout" component={Checkout} options={{ headerShown: false }} />
            </Stack.Navigator>
          </UserLayout>
        </NavigationContainer>
      </UserProvider>
    </GestureHandlerRootView>
  );
}

export default App;
