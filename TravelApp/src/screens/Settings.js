import { Text, View, Pressable, Alert, Switch, Button } from "react-native";
import { useMemo, useContext, useEffect } from "react";
import stylesheet from "../styles";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { signOut } from "firebase/auth";
import { firebase_auth } from "../firebaseConfig";
import { ThemeContext } from "../ThemeContext";

export default function Settings() {
  // state managers for dark mode are in ThemeContext.js, use that file for loading dark mode
  // calls for colour theme and state setters in ThemeContext to update UI across all screens
  const { theme, darkMode, setDarkMode } = useContext(ThemeContext);

  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  // handler for switch in ui
  const handleToggleDarkMode = (value) => {
    setDarkMode(value);
    saveSettings(); // settings only save when the switch toggle is interacted with
  };

  // saving settings
  // code from lab activity 5
  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem("darkMode", JSON.stringify(darkMode));
    } catch (error) {
      console.error("Issue saving settings: ", error);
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

  // clearing the history
  const clearHistory = async () => {
    try {
      // clear the data
      await AsyncStorage.removeItem("journal");
      Alert.alert("History has been cleared.");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      {/* dark mode toggle */}
      <View style={styles.darkModeContainer}>
        <Text style={styles.settingsText}>Dark mode</Text>
        <Switch
          value={darkMode}
          onValueChange={handleToggleDarkMode}
          trackColor={{ false: "#767577", true: "#4e7594" }}
        />
      </View>

      {/* clear history button */}
      <Pressable style={styles.clearButton} onPress={clearHistory}>
        <Text style={styles.settingsText}>Clear History</Text>
      </Pressable>

      {/* Sign Out Button */}
      <Pressable style={styles.signOutButton} onPress={signOutHandler}>
        <Text style={{ color: "white", fontWeight: "bold" }}>Sign Out</Text>
      </Pressable>
    </View>
  );
}
