import { Text, View, FlatList, Pressable, Image } from "react-native";
import stylesheet from "../styles";
import { useEffect, useState, useMemo, useContext } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { useNavigation } from "@react-navigation/native";
import { db } from "../firebaseConfig";
import { ThemeContext } from "../ThemeContext";

export default function Journal() {
  // code for dark mode implementation
  // calls for colour theme in ThemeContext for UI change
  const { theme } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  //array to hold all of the journals we get from firebase
  const [allJournals, setAllJournals] = useState([]);
  const navigation = useNavigation();

  // function to get all the journals from the database and make sure changes (such as adding or deleting) are reflected in real time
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
        data={allJournals}
        contentContainerStyle={styles.journalScrollContainer}
        ListEmptyComponent={
          <>
            <Text style={styles.homeScreenSubtitle}>
              No journals? Get started with the Create button below
            </Text>
          </>
        }
        ListHeaderComponent={
          <Text style={styles.title}>My Travel Journals</Text>
        }
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.journalListContainer}>
            {/* Encased list items onto pressable buttons */}
            <Pressable
              style={styles.journalList}
              onPress={() => {
                navigation.navigate("Entry", { item: item });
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
            <View style={styles.journalBookmark}></View>
          </View>
        )}
      />
    </View>
  );
}
