import { Text, View, FlatList, Pressable, Button, Image } from "react-native";
import stylesheet from "../styles";
import { useState, useEffect, useMemo, useContext } from "react";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { ThemeContext } from "../ThemeContext";

export default function HomeScreen() {
  // code for dark mode implementation
  // calls for colour theme in ThemeContext for UI change
  const { theme } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const isFocused = useIsFocused();

  // navigating from home screen to the entry
  const navigation = useNavigation();

  const getRecentlyViewed = async () => {
    try {
      // get the items from async storage
      const viewedJournals = await AsyncStorage.getItem("journal");
      if (viewedJournals !== null) {
        // parse the items back into arrays
        const parsedResult = JSON.parse(viewedJournals);
        // set the recentlyViewed array
        setRecentlyViewed(parsedResult);
        // console.log(recentlyViewed);
      } else {
        // otherwise, use an empty array
        setRecentlyViewed([]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // clearing the history
  const clearHistory = async () => {
    // clear the UI first
    setRecentlyViewed([]);
    // then clear the actual storage data
    await AsyncStorage.removeItem("journal");
  };

  useEffect(() => {
    if (isFocused) {
      // if this screen is in focused view, run the function
      getRecentlyViewed();
    }
  }, [isFocused]);

  // getting journals from firebase
  //array to hold all of the journals we get from firebase
  const [allJournals, setAllJournals] = useState([]);

  async function getJournals() {
    try {
      // this only listens "once" so it gets the journals from the database when called
      // const querySnapshot = await getDocs(collection(db, "journals"));

      // instead we're going to use onSnapshot which allows for our real time updates to be reflected: https://firebase.google.com/docs/firestore/query-data/listen#web
      const unsub = onSnapshot(collection(db, "journals"), (querySnapshot) => {
        let journals = [];

        querySnapshot.forEach((doc) => {
          journals.push({
            id: doc.id,
            ...doc.data(),
          });
        });
        setAllJournals(journals);
      });

      // return unsub to stop listening for changes when not on the page (saving phone resources)
      return unsub;
    } catch (e) {
      console.error("Error retrieveing journals: ", e);
    }
  }

  //using useEffect to call the getJournals to display the journals when the page first loads (hence -> [])
  useEffect(() => {
    getJournals();
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={recentlyViewed}
        contentContainerStyle={styles.homeScrollContainer}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <>
            {/* tertiary statement that evaluates what text shows on the home screen */}
            {allJournals.length == 0 ? (
              <Text style={styles.homeScreenSubtitle}>
                No journals? Get started with the Create button below
              </Text>
            ) : (
              <Text style={styles.homeScreenSubtitle}>No recent history.{'\n'} View or create a new journal!</Text>
            )}
          </>
        }
        ListHeaderComponent={
          <>
            <Text style={styles.homeScreenSubtitle}>Welcome to</Text>
            <Text style={styles.homeScreenTitle}>coddiwomple</Text>
            <>
            {recentlyViewed.length > 0 ? (
              <>
                <Text style={styles.homeScreenSubtitle2}>Jump back in!</Text>
              </>
            ) : null}
          </>
          </>
        }
        ListFooterComponent={
          <>
            {recentlyViewed.length > 0 ? (
              <>
                <Button title="Clear History" onPress={clearHistory} />
              </>
            ) : null}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.journalListContainer}>
            {/* Encased list items onto pressable buttons */}
            <Pressable
              style={styles.journalList}
              onPress={() => {
                navigation.navigate("Journals", {
                  screen: "Entry",
                  params: { item: item },
                });
              }}
            >
              {item.coverImage && (
                <Image
                  source={{ uri: item.coverImage }}
                  resizeMode="stretch"
                  style={styles.imageBackground}
                />
              )}
            </Pressable>
            <Text style={styles.journalListTitles}>{item.journalName}</Text>
          </View>
        )}
      />
    </View>
  );
}
