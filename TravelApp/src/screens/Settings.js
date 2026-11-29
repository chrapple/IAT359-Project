import { Text, View, Pressable, Alert, Switch } from "react-native";
import { useState, useEffect } from "react";
import styles from "../styles";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { signOut } from "firebase/auth";
import { firebase_auth } from "../firebaseConfig";

export default function Settings() {
  // state managers for dark mode
  const [darkMode, setDarkMode] = useState("");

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
  const loadSettings = async () => {
    try {
      const storedDarkMode = await AsyncStorage.getItem("darkMode");
      if (storedDarkMode !== null) setDarkMode(JSON.parse(storedDarkMode));
    } catch (error) {
      console.error("Issue loading settings: ", error);
    }
  };

  // code from lab activity 5
  useEffect(() => {
    loadSettings();
  }, []);
  // code from lab activity 5
  useEffect(() => {
    saveSettings();
  }, [darkMode]);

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
        <Switch value={darkMode} onValueChange={setDarkMode} />
      </View>

      {/* Sign Out Button */}
      <Pressable style={styles.signOutButton} onPress={signOutHandler}>
        <Text style={{ color: "white", fontWeight: "bold" }}>Sign Out</Text>
      </Pressable>
    </View>
  );
}
