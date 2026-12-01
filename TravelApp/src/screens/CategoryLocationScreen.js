import {
  Text,
  View,
  Image,
  Pressable,
  ScrollView,
} from "react-native";
import { useState, useEffect, useMemo, useContext } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  onSnapshot,
  updateDoc,
  arrayRemove,
  doc,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import stylesheet from "../styles";
import { Feather } from "@react-native-vector-icons/feather";
import { ThemeContext } from "../ThemeContext";

export default function AddLocationScreen({ navigation, route }) {
  // route params
  const { journalID, category } = route.params;

  // code for dark mode implementation
  // calls for colour theme in ThemeContext for UI change
  const { theme } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  const [locations, setLocations] = useState([]);

  // function to query the firebase database for locations that have the same category id as the selected category
  async function getLocations() {
    try {
      // searching the firebase database (journals collection -> locations subcollection) for locations whose category id is the same as the selected category
      const q = query(
        collection(db, "journals", journalID, "locations"),
        where("categoryID", "==", category.id),
      );
      const querySnapshot = await getDocs(q);

      let categoryLocations = [];

      // adding the filtered locations into the categoryLocations array to display
      querySnapshot.forEach((doc) => {
        categoryLocations.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      setLocations(categoryLocations);
    } catch (e) {
      console.log("Error fetching locations: ", e);
    }
  }

  // calling function once when the page loads
  useEffect(() => {
    getLocations();
  }, []);

  // this function listens for changes in locations subcollection of the journal so when users delete a journal it the CategoryLocationScreen (displaying all locations) will update automatically to reflect the changes
  // similar to the getJournals (from Journals.js) and getCategories (from Entry.js)
  async function updateLocations() {
    try {
      const unsub = onSnapshot(
        collection(db, "journals", journalID, "locations"),
        (querySnapshot) => {
          let updatedLocations = [];

          querySnapshot.forEach((doc) => {
            updatedLocations.push({
              id: doc.id,
              ...doc.data(),
            });
          });

          // calling the getLocations function with the array of updatedLocations
          getLocations(updatedLocations);
        },
      );

      // return unsub to stop listening for changes when not on the page (saving phone resources)
      return unsub;
    } catch (e) {
      console.error("Error updating changed locations: ", e);
    }
  }

  //using useEffect to call the updateLocations to display all the locations as they're changed/updated in real time (deleting)
  useEffect(() => {
    updateLocations();
  }, []);

  // this function deletes a category from the journal
  async function deleteCategory() {
    try {
      // using updateDoc and arrayRemove from firebase to remove the element from the array without rewritting all the categories
      await updateDoc(doc(db, "journals", journalID), {
        allCategories: arrayRemove(category),
      });
      navigation.goBack();
    } catch (e) {
      console.log("Error occured while deleting category: ", e);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.pageHeader}>
        <Pressable
          style={styles.journalBackButton}
          onPress={() => navigation.goBack()}
        >
          {/* using feather icons: https://www.npmjs.com/package/@react-native-vector-icons/common#available-icon-sets, https://feathericons.com/*/}
          <Feather name="arrow-left" size={32} color={theme.textColour} />
        </Pressable>

        <Text style={styles.subheader}>{category.name}</Text>
      </View>

      {/* checks if there are locations, if not then text will appear, if there are then it will display all of the associated locations */}
      {locations.length === 0 ? (
        <Text style={styles.bodyText}>No locations have been added.</Text>
      ) : (
        <View>
          {locations.map((item) => (
            <Pressable
              key={item.id}
              style={styles.locationCard}
              onPress={() => {
                navigation.navigate("LocationScreen", {
                  location: item,
                  journalID: journalID,
                });
              }}
            >
              <View style={styles.locationCardContainer}>
                {item.photos?.length > 0 ? (
                  <Image
                    source={{ uri: item.photos[0] }}
                    style={styles.locationCardImage}
                  />
                ) : (
                  <View style={styles.locationCardNoImage}>
                    <Text style={styles.text}>No Preview Image</Text>
                  </View>
                )}
                <View style={styles.locationCardRight}>
                  <View style={styles.locationCardInfo}>
                    <Text style={styles.subheader2}>{item.locationName}</Text>
                    <Text style={styles.bodyText}>{item.location}</Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      navigation.navigate("LocationScreen", {
                        location: item,
                        journalID: journalID,
                      });
                    }}
                    style={styles.testingButton}
                  >
                    <Text style={styles.text}>View Entry</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      <Pressable onPress={() => deleteCategory()} style={styles.deleteButton}>
        <Text style={styles.deleteButtonFont}>Delete</Text>
      </Pressable>
    </ScrollView>
  );
}
