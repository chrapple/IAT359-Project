// following these tutorials:
// https://medium.com/@ayushsinhahaha/implementing-system-based-dark-mode-in-react-native-0cc07947f35f
// http://dev.to/ambasseugene/the-dark-arts-of-react-native-a-practical-guide-to-dark-mode-44ff

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";

const lightTheme = {
  background: "#fff",
  createCardColour: "#D9D9D9",
  textColour: "#000",
  folderColour: "#D9D9D9",
};
const darkTheme = {
  background: "#212121",
  createCardColour: "#454545",
  textColour: "#fff",
  folderColour: "#454545",
};

export const ThemeContext = createContext({
  darkMode: false,
  setDarkMode: () => {},
  colors: lightTheme,
});

export const ThemeProvider = ({ children }) => {
  const colorScheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(null);
  const themeColours = darkMode ? darkTheme : lightTheme;

  // code from lab activity 5
  const loadSettings = async () => {
    try {
      const storedDarkMode = await AsyncStorage.getItem("darkMode");
      if (storedDarkMode !== null) setDarkMode(JSON.parse(storedDarkMode));
    } catch (error) {
      console.error("Issue loading settings: ", error);
    }
  };

  // code from lab activity 5 for persistent data
  useEffect(() => {
    loadSettings();
  }, []);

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

  return (
    <ThemeContext.Provider
      value={{ darkMode, setDarkMode, theme: themeColours }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
