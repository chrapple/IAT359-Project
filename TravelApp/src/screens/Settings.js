import {
  Text,
  View,
  Pressable,
  Alert,
  Switch,
  useColorScheme,
} from "react-native";
import { useState, useEffect, useMemo, useContext } from "react";
import stylesheet from "../styles";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { signOut } from "firebase/auth";
import { firebase_auth } from "../firebaseConfig";
import { ThemeContext } from "../ThemeContext";

export default function Settings() {
  // state managers for dark mode
  const [darkMode, setDarkMode] = useState(null);

  // calls for colour theme and state setters in ThemeContext to update UI across all screens
  const { theme, setDarkMode: setContextDarkMode } = useContext(ThemeContext);

  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  // saving settings
  // code from lab activity 5
  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem("darkMode", JSON.stringify(darkMode));
    } catch (error) {
      console.error("Issue saving settings: ", error);
    }
  };

  // code from lab activity 5
  useEffect(() => {
    saveSettings();
  }, [darkMode]);

  // code from lab activity 5
  const loadSettings = async () => {
    try {
      const storedDarkMode = await AsyncStorage.getItem("darkMode");
      if (storedDarkMode !== null) setDarkMode(JSON.parse(storedDarkMode));
      if (setContextDarkMode) {
        setContextDarkMode(JSON.parse(storedDarkMode));
      }
    } catch (error) {
      console.error("Issue loading settings: ", error);
    }
  };

  // code from lab activity 5 for persistent data
  useEffect(() => {
    loadSettings();
  }, []);

  // handler for switch in ui
  const handleToggleDarkMode = (value) => {
    setDarkMode(value);
    if (setContextDarkMode) {
      setContextDarkMode(value);
    }
  };

  // Sign out uses firebase native signOut() function
  async function signOutHandler() {
    try {
      await signOut(firebase_auth);
      alert("Signed out successfully");
    } catch (e) {
      // Alerts if sign-out fails
      Alert.alert("Sign Out Error", e.message);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      {/* dark mode toggle */}
      <View style={styles.darkModeContainer}>
        <Text style={styles.settingsText}>Dark mode</Text>
        <Switch value={darkMode} onValueChange={handleToggleDarkMode} />
      </View>

      {/* Sign Out Button */}
      <Pressable style={styles.signOutButton} onPress={signOutHandler}>
        <Text style={{ color: "white", fontWeight: "bold" }}>Sign Out</Text>
      </Pressable>
    </View>
  );
}
