// following these tutorials:
// https://medium.com/@ayushsinhahaha/implementing-system-based-dark-mode-in-react-native-0cc07947f35f
// http://dev.to/ambasseugene/the-dark-arts-of-react-native-a-practical-guide-to-dark-mode-44ff

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";

// light theme
const lightTheme = {
  navigatorBackground: "#F0F7FF",
  navigatorActive: "#2C4C62",
  background: "#fff",
  createCardColour: "#DDF0FF",
  textColour: "#2C4C62",
  folderColour: "#bfdcf2",
  folderLayerColour: "#DDF0FF",
  journalCard: "#DDF0FF",
  modalBoxColour: "white",
  buttonColour: "#DDF0FF",
  date: "#4e7594",
  dateTransparent: "#4e74948f",
  inputTextColour: "#2C4C62",
  testingButton: "white",
};

// dark theme
const darkTheme = {
  navigatorBackground: "#283038",
  navigatorActive: "#edf7ff",
  background: "#212121",
  createCardColour: "#454545",
  textColour: "#edf7ff",
  folderColour: "#4e7594",
  folderLayerColour: "#5f8cb2",
  journalCard: "#4e7594",
  modalBoxColour: "#454545",
  buttonColour: "#4e7594",
  date: "#4e7594",
  dateTransparent: "#4e74948f",
  inputTextColour: "#2C4C62",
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
