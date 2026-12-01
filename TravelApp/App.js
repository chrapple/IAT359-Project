// firebase
import { firebase_auth } from "./src/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
// nav
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// uses
import { useEffect, useState, useContext } from "react";
// screens
import SignIn from "./src/screens/SignIn";
import HomeScreen from "./src/screens/HomeScreen";
import Create from "./src/screens/Create";
import Journals from "./src/screens/Journals";
import Settings from "./src/screens/Settings";
import Entry from "./src/screens/Entry";
import AddLocationScreen from "./src/screens/AddLocationScreen";
import CategoryLocationScreen from "./src/screens/CategoryLocationScreen";
import LocationScreen from "./src/screens/LocationScreen";
import { Feather } from "@react-native-vector-icons/feather";

import { ThemeProvider, ThemeContext } from "./src/ThemeContext";

export default function App() {
  // create navigators
  const Stack = createNativeStackNavigator();
  const BottomTab = createBottomTabNavigator();

  // useState for the user, starts empty because no user is signed in
  const [user, setUser] = useState(null);

  // function for whole bottom tab after sign in
  // protected navs: https://docs.expo.dev/router/advanced/protected/
  function MainRootNav() {
    // code for dark mode implementation
    // calls for colour theme in ThemeContext for UI change
    const { theme } = useContext(ThemeContext);

    return (
      <BottomTab.Navigator
        initialRouteName="Home"
        screenOptions={{
          // https://reactnavigation.org/docs/8.x/customizing-tabbar/
          tabBarActiveTintColor: theme.navigatorActive,
          headerTintColor: theme.navigatorActive,
          tabBarInactiveTintColor: "#8e8e93",
          tabBarStyle: { backgroundColor: theme.navigatorBackground },
          headerStyle: { backgroundColor: theme.navigatorBackground },
        }}
      >
        <BottomTab.Screen
          name="Home"
          component={HomeScreen}
          options={{ 
            headerShown: false,
            tabBarIcon: ({color, size}) => (
              <Feather name="home" size={size} color={color} />
            )
          }}
          // adding icons to the tab: https://stackoverflow.com/questions/71308319/react-native-how-to-add-icons-on-createbottomnavigator
        />
        {/* tutorial to hide nav bar when on create page: https://www.youtube.com/watch?v=oqPrCiZyUEs */}
        <BottomTab.Screen
          name="Create"
          component={Create}
          options={{
            tabBarStyle: { display: "none" },
            headerShown: false,
            tabBarIcon: ({color, size}) => (
              <Feather name="folder-plus" size={size} color={color} />
            )
          }}
        />

        {/* changed component to use the journal route stack */}
        <BottomTab.Screen
          name="Journals"
          component={JournalStackNav}
          options={{ 
            headerShown: false,
            tabBarIcon: ({color, size}) => (
              <Feather name="globe" size={size} color={color} />
            )
          }}
        />
        <BottomTab.Screen
          name="Settings"
          component={Settings}
          options={{ 
            headerShown: false,
            tabBarIcon: ({color, size}) => (
              <Feather name="settings" size={size} color={color} />
            ) 
          }}
        />
      </BottomTab.Navigator>
    );
  }

  // additional stack is needed for the journal route, create it below this comment
  function JournalStackNav() {
    return (
      <Stack.Navigator>
        <Stack.Screen
          name="Journals"
          component={Journals}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Entry"
          component={Entry}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddLocationScreen"
          component={AddLocationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CategoryLocationScreen"
          component={CategoryLocationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="LocationScreen"
          component={LocationScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    );
  }

  useEffect(() => {
    // onAuthStateChanged from firebase sets up a listener
    onAuthStateChanged(firebase_auth, (user) => {
      // if a user is found, set the user to the signed in user, otherwise it will stay empty
      setUser(user);
    });
  }, []); // fires exactly once

  return (
    <ThemeProvider>
      <NavigationContainer>
        {/* initial route name has to match the screen name */}
        <Stack.Navigator initialRouteName={user ? "Home" : "Sign In"}>
          {/* if a user exists, go to home from the main root navigation, 
        if user is null, be on sign in screen*/}
          {user ? (
            <Stack.Screen
              name="Home"
              component={MainRootNav}
              options={{ headerShown: false }}
            />
          ) : (
            <Stack.Screen
              name="Sign In"
              component={SignIn}
              options={{ headerShown: false }}
            />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}

// reference for how i hid the header: https://docs.expo.dev/router/advanced/stack/
