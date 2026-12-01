// following these tutorials:
// https://medium.com/@ayushsinhahaha/implementing-system-based-dark-mode-in-react-native-0cc07947f35f
// http://dev.to/ambasseugene/the-dark-arts-of-react-native-a-practical-guide-to-dark-mode-44ff

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";

// light theme
const lightTheme = {
  background: "#fff",
  createCardColour: "#D9D9D9",
  textColour: "#2C4C62",
  folderColour: "#D9D9D9",
  journalOverviewCard: "#DDF0FF",
};

// dark theme
const darkTheme = {
  background: "#212121",
  createCardColour: "#454545",
  textColour: "#fff",
  folderColour: "#454545",
  journalOverviewCard: "#39546a",
};

export const ThemeContext = createContext();

// taken from sites above
// provider manages the colour themes across the entire app
export const ThemeProvider = ({ children }) => {
  const colorScheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(false);
  const themeColours = darkMode ? darkTheme : lightTheme;

  // code from lab activity 5 for persistent data
  // load the settings in theme context so that they apply to all screens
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

  // returned
  return (
    <ThemeContext.Provider
      value={{ darkMode, setDarkMode, theme: themeColours }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
