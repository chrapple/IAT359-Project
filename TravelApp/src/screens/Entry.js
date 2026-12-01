import {
  Text,
  TextInput,
  View,
  Pressable,
  Button,
  ScrollView,
  Image,
  Modal,
} from "react-native";
import stylesheet from "../styles";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState, useEffect, useMemo, useContext } from "react";
import {
  doc,
  deleteDoc,
  updateDoc,
  arrayUnion,
  onSnapshot,
  collection,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import { Feather } from "@react-native-vector-icons/feather";
import { ThemeContext } from "../ThemeContext";
import DatePicker from "react-native-ui-datepicker";
// import icons to use from icons folder in assets
import AddLocationIcon from "../../assets/icons/addLocationIcon.png";
import AddLocationIconWhite from "../../assets/icons/addLocationIconWhite.png";
import AddCategoryIcon from "../../assets/icons/addCategoryIcon.png";
import AddCategoryIconWhite from "../../assets/icons/addCategoryIconWhite.png";
import EditIcon from "../../assets/icons/editIcon.png";
import EditIconWhite from "../../assets/icons/editIconWhite.png";
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

export default function Entry({ navigation, route }) {
  const { item } = route.params;

  // code for dark mode implementation
  // calls for colour theme in ThemeContext for UI change
  const { theme, darkMode } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  // documentation: https://react-native-async-storage.github.io/2.0/Usage/
  const saveRecentlyViewed = async (item) => {
    try {
      // get whatever is already in the existing storage
      const existingHistory = await AsyncStorage.getItem("journal");

      let recentHistory = [];

      // if there is existing history,
      // go through and parse what already exists back to a usable format (because it is stored as a string in async storage)
      // assigned the new parsed items into the current history array
      if (existingHistory) {
        const parsed = JSON.parse(existingHistory);
        recentHistory = parsed;
      }

      // filter the history to only contain items that are not this item's id
      recentHistory = recentHistory.filter(
        (historyItem) => historyItem.id !== item.id,
      );

      // add new item to the front of the list
      // stringify it to save into async storage
      if (recentHistory.length >= 3) {
        // takes out the last item in the array so it doesn't exceed this length
        recentHistory.pop();
      }
      recentHistory.unshift(item);
      await AsyncStorage.setItem("journal", JSON.stringify(recentHistory));
    } catch (error) {
      console.log(error);
    }
  };

  const [journalLoc, setJournalLoc] = useState(null);
  const [countryFlag, setCountryFlag] = useState(null);

  async function getInitLocation() {
    try {
      // source documentation: https://docs.expo.dev/versions/latest/sdk/location/#locationgeocodeasyncaddress
      // attempts to find most suitable coordinates for location field in the item
      const locationToFind = await Location.geocodeAsync(item.location);
      // if the coordinates have been found and exist,
      // format the coordinates for longitude and latitude of the first index (best fit) find
      if (locationToFind.length > 0) {
        const foundLocation = {
          latitude: locationToFind[0].latitude,
          longitude: locationToFind[0].longitude,
          latitudeDelta: 0.2,
          longitudeDelta: 0.2,
        };
        // set the location of this journal entry to the coordinates above
        setJournalLoc(foundLocation);

        // returning the foundLocation to use in the getFlag function
        return foundLocation;
      }
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    if (item) {
      saveRecentlyViewed(item);
    }
  }, []);

  async function deleteJournal(id) {
    // deleting a document from the collection in firebase: https://firebase.google.com/docs/firestore/manage-data/delete-data
    try {
      // code almost same as adding to history
      const existingHistory = await AsyncStorage.getItem("journal");
      let recentHistory = [];
      if (existingHistory) {
        const parsed = JSON.parse(existingHistory);
        recentHistory = parsed;
      }
      recentHistory.shift(item); // remove first item, the newest which is this item that got added
      await AsyncStorage.setItem("journal", JSON.stringify(recentHistory));

      await deleteDoc(doc(db, "journals", id));
      navigation.goBack("Journals");
    } catch (e) {
      console.error("Error deleting your journal: ", e);
    }
  }

  async function getLocationFlag() {
    try {
      // calling the getInitLocation to get location
      const location = await getInitLocation();

      // use revese geocoding to retrieve the information on the inital location from the locations long and lat
      const country = await Location.reverseGeocodeAsync({
        latitude: location.latitude,
        longitude: location.longitude,
      });

      // getting the country name to then pass into the api call
      const countryName = country[0].country;

      // calling https://restcountries.com/ api to get the journal location country flag to display
      const response = await fetch(
        `https://api.restcountries.com/countries/v5?q=${countryName}`,
        {
          headers: {
            Authorization: "Bearer rc_live_c2d46a4478814dba9e138e5f47049045",
          },
        },
      );
      const data = await response.json();

      // setting the country flag as the associated png from fetch
      // properties of the api fetch can be found here: https://restcountries.com/
      setCountryFlag(data.data.objects[0].flag.url_png);
    } catch (e) {
      console.log("Error in fetching the country flag: ", e);
    }
  }

  // get the location and country flag when this component mounts
  useEffect(() => {
    getInitLocation();
    getLocationFlag();
  }, []);

  // displaying categories -- creates new array with just names because allCategories includes id and some entries dont have categories at all.
  // const categories =
  //   item.allCategories.length > 0
  //     ? item.allCategories.map((entry) => ({
  //         id: entry.id,
  //         name: entry.name,
  //       }))
  //     : null;

  // visibility state of the add category modal
  const [modalVisible, setModalVisible] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [categories, setCategories] = useState(item.allCategories || []);

  async function addNewCategory() {
    try {
      // first create the new category object that we are adding to the existing categories in firebase (need id and name)
      const categoryInfo = {
        id: Date.now().toString(),
        name: newCategory,
      };

      // using updateDoc and arrayUnion to update the allCategories in the database to reflect the new one too: https://firebase.google.com/docs/firestore/manage-data/add-data
      // updateDoc will allow you to update specific fields in the doc without overwritting everything else
      // arrayUnion will add the new category into the allCategories array
      await updateDoc(doc(db, "journals", item.id), {
        allCategories: arrayUnion(categoryInfo),
      });

      setNewCategory("");
      setModalVisible(!modalVisible);
    } catch (e) {
      console.log("An error occurred updating your categories:", e);
    }
  }

  // similar to getJournals from Journals.js but instead of getting all the journals, it retrieves the specific journal document based on its item.id from the firebase collection
  async function getCategories() {
    try {
      const unsub = onSnapshot(doc(db, "journals", item.id), (docSnapshot) => {
        // using docSnapshot as it holds the data for one singular document (journal) within the collection (journals)
        const data = docSnapshot.data();
        // setting the categories as the newest version of allCategoires from the database to render in real time
        setCategories(data?.allCategories);
      });

      // return unsub to stop listening for changes when not on the page (saving phone resources)
      return unsub;
    } catch (e) {
      console.error("Error retrieveing journals: ", e);
    }
  }

  //using useEffect to call the getCategories to display the categories in real time (whenever a user adds a new one they won't need to leave and come back to the journal to see the changes)
  useEffect(() => {
    getCategories();
  }, []);

  // Map Markers
  const [pins, setPins] = useState([]);

  useEffect(() => {
    return onSnapshot(
      collection(db, "journals", item.id, "locations"),
      async (querySnapshot) => {
        // Need to geocode pins because theyre addresses in the database
        // Uses Promise.all() because .forEach() apparently doesnt work if there are awaits and the whole thing doesnt work
        // DOCUMENTATION: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
        const geocodedPins = await Promise.all(
          querySnapshot.docs.map(async (docSnapshot) => {
            const data = docSnapshot.data();
            const coords = await Location.geocodeAsync(data.location);

            if (coords.length > 0) {
              return {
                id: docSnapshot.id,
                ...data,
                latitude: coords[0].latitude,
                longitude: coords[0].longitude,
              };
            }
            return null;
          }),
        );

        setPins(geocodedPins);
      },
    );
  }, []);

  // for formatting the date for display when coming from two different sources
  // https://stackoverflow.com/questions/57066090/why-are-my-javascript-date-time-objects-stored-as-maps-as-opposed-to-timestamps
  // https://www.reddit.com/r/Firebase/comments/1dlc255/im_just_curious_how_this_firebase_timestamp_works/
  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date#the_epoch_timestamps_and_invalid_date
  const formatDate = (date) => {
    let newDate = null; // begin with no value

    // date begins as a js date object if grabbed from AsyncStorage
    // dates get turned into seconds when stored in AsyncStorage, therefore typeof number returns true
    // convert the seconds and nanoseconds into firebase timestamp
    // https://firebase.google.com/docs/test-lab/reference/toolresults/rest/v1beta3/Timestamp
    if (typeof date?.seconds === "number") {
      newDate = new Timestamp(date?.seconds, date?.nanoseconds);
    }
    // if the date comes from firebase, doesn't need changing
    else {
      newDate = date;
    }

    return newDate;
  };

  // holding condition whether the user pressed edit button to change general information about the journal
  const [editGenInfo, setEditGenInfo] = useState(false);
  const [journalName, setJournalName] = useState(item.journalName || "");
  // to edit the dates it needs to be a js date object hence why .toDate to change from firebase timestamp to js date object (same thing in LocationScreen): https://firebase.google.com/docs/reference/js/v8/firebase.firestore.Timestamp
  const [startDate, setStartDate] = useState(
    formatDate(item.startDate).toDate() || null,
  );
  const [endDate, setEndDate] = useState(
    formatDate(item.endDate).toDate() || null,
  );

  const [coverImage, setCoverImage] = useState(item.coverImage || null);

  async function pickImage() {
    // getting the image the user picked
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      mediaTypes: ["images"],
      // firestore has a limit of 1 MB so reduce quality and allow editing
      // try lowering quality even more if not working
      quality: 0.5,
      base64: true,
    });

    // setting the image picked as the one that will be used
    if (!result.canceled) {
      // image data needs to be a base64 string (probably the right answer on the midterm lol) so replaced uri with base64
      // need the data:image/jpeg;base64 so that it can be read by Image element
      setCoverImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  }

  // function for the user to take a photo with the phone
  async function takePhoto() {
    // first we need permission to use the phones camera
    const permResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permResult.granted) {
      Alert.alert("Permission to use the camera is required.");
      return;
    }

    // this opens the camera and allows the user to take a photo
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    // sets the image taken as the image they will use
    if (!result.canceled) {
      setCoverImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  }

  async function updateGenInfo() {
    try {
      await updateDoc(doc(db, "journals", item.id), {
        journalName: journalName,
        startDate: startDate,
        endDate: endDate,
        coverImage: coverImage,
      });

      // closes the modal
      setEditGenInfo(false);
    } catch (e) {
      console.log("Error updating the journals information:", e);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.pageHeader}>
        <Pressable
          style={styles.journalBackButton}
          onPress={() => navigation.goBack("Journals")}
        >
          {/* using feather icons: https://www.npmjs.com/package/@react-native-vector-icons/common#available-icon-sets, https://feathericons.com/*/}
          <Feather name="arrow-left" size={32} color={theme.textColour} />
        </Pressable>

        <Text style={styles.journalTitle}>{journalName}</Text>
      </View>

      {/* COVER IMAGE */}
      {/* display if coverImage property is available */}
      {item.coverImage && (
        <Image
          source={{ uri: item.coverImage }}
          style={{ width: 150, height: 150 }}
        />
      )}

      {/* TO DO styling */}
      <View style={styles.journalOverviewContainer}>
        <Image source={{ uri: countryFlag }} style={styles.flagImage} />
        <Text style={styles.journalSubtitle}>{item.location}</Text>
        <Text style={styles.journalSubtitle2}>
          {startDate?.toLocaleDateString()} to {endDate?.toLocaleDateString()}
        </Text>
      </View>

      {/* Buttons to add/edit journal */}
      <View style={styles.entryButtons}>
        <Pressable
          onPress={() =>
            navigation.navigate("AddLocationScreen", {
              journalID: item.id,
              categories: item.allCategories,
            })
          }
        >
          <View style={styles.entryButton}>
            <Image
              source={darkMode ? AddLocationIconWhite : AddLocationIcon}
              style={styles.entryButtonsIcon}
              // resizing the image so it fits into the container even though the width and height might not: https://reactnative.dev/docs/image
              resizeMode="contain"
            />
            <Text style={styles.bodyText}>Location</Text>
          </View>
        </Pressable>

        <Pressable onPress={() => setModalVisible(true)}>
          <View style={styles.entryButton}>
            <Image
              source={darkMode ? AddCategoryIconWhite : AddCategoryIcon}
              style={styles.entryButtonsIcon}
              resizeMode="contain"
            />
            <Text style={styles.bodyText}>Category</Text>
          </View>
        </Pressable>

        <Pressable onPress={() => setEditGenInfo(true)}>
          <View style={styles.entryButton}>
            <Image
              source={darkMode ? EditIconWhite : EditIcon}
              style={styles.entryButtonsIcon}
              resizeMode="contain"
            />
            <Text style={styles.bodyText}>Edit</Text>
          </View>
        </Pressable>
      </View>

      {/* creating the modal users see for adding categories */}
      {/* react native modal documentation: https://reactnative.dev/docs/modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(!modalVisible)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalView}>
            <View style={styles.pageHeader}>
              <Pressable
                onPress={() => setModalVisible(!modalVisible)}
                style={styles.journalBackButton}
              >
                <Feather name="x" size={32} color={theme.textColour} />
              </Pressable>
              <Text style={styles.subheader}>Add New Category</Text>
            </View>

            <View>
              <Text style={styles.bodyText}>Category Name</Text>
              <TextInput
                // style={styles.createInput}
                value={newCategory}
                onChangeText={setNewCategory}
                placeholder="Category Name"
              />
            </View>

            <Pressable onPress={() => addNewCategory()}>
              <Feather name="plus" size={24} color={theme.textColour} />
              <Text style={styles.bodyText}>Add Category</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* modal for editing general information */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={editGenInfo}
        onRequestClose={() => setEditGenInfo(false)}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.selectedPhotoModalView, styles.modalView]}>
            <Pressable
              onPress={() => setEditGenInfo(false)}
              style={styles.selectedPhotoBack}
            >
              <Feather name="x" size={32} color={theme.textColour} />
            </Pressable>
            <ScrollView
              style={{ width: "100%", marginBottom: 30, marginTop: 30 }}
            >
              <View>
                <Text style={styles.subheader}>Journal Name</Text>
                <TextInput
                  value={journalName}
                  onChangeText={setJournalName}
                  defaultValue={item.journalName}
                  style={styles.locationScreenNotes}
                />
              </View>
              <View>
                <Text style={styles.subheader}>Trip Dates</Text>
                <DatePicker
                  mode="range"
                  startDate={startDate}
                  endDate={endDate}
                  allowRangeReset={true}
                  onChange={({ startDate, endDate }) => {
                    setStartDate(startDate);
                    setEndDate(endDate);
                  }}
                  styles={{
                    day_label: styles.dateText,
                    month_label: styles.dateText,
                    weekday_label: styles.dateText,
                    today_label: styles.dateText,
                    time_label: styles.dateText,
                    year_label: styles.dateText,
                    month_selector_label: styles.dateText,
                    year_selector_label: styles.dateText,
                    button_prev_image: styles.dateIcon,
                    button_next_image: styles.dateIcon,
                    today: styles.datePickerToday,
                    selected: styles.datePickerSelected,
                    selected_label: styles.datePickerSelectedLabel,
                    range_fill: styles.datePickerRangeFill,
                    range_fill_weekstart: styles.datePickerRangeFillStart,
                    range_fill_weekend: styles.datePickerRangeFillEnd,
                  }}
                />
              </View>
              <Text style={styles.subheader}>Cover Image</Text>
              <View style={styles.createUploadButtons}>
                <Pressable onPress={pickImage} style={styles.testingButton}>
                  <Text style={styles.bodyText}>Select Photo</Text>
                </Pressable>
                <Pressable onPress={takePhoto} style={styles.testingButton}>
                  <Text style={styles.bodyText}>Take Photo</Text>
                </Pressable>
              </View>
              <View style={styles.createUploadPreviewImage}>
                {coverImage ? (
                  <Image
                    source={{ uri: coverImage }}
                    style={styles.previewImage}
                  />
                ) : (
                  <Text style={styles.bodyText}>Upload an Image!</Text>
                )}
              </View>
              <Pressable onPress={() => updateGenInfo()}>
                <Text style={styles.bodyText}>Save Changes</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/*create the map view, pass the location found in the async function into the initial region*/}
      <MapView style={styles.journalMap} initialRegion={journalLoc}>
        {pins.map(
          (pin) =>
            // Check if pin/marker/location exists
            pin &&
            // check if photos exist
            (pin.photos.length > 0 ? (
              <Marker
                key={pin.id}
                coordinate={{
                  latitude: pin.latitude,
                  longitude: pin.longitude,
                }}
                title={pin.locationName}
                // Link to location screen
                onPress={() =>
                  navigation.navigate("LocationScreen", {
                    journalID: item.id,
                    location: pin,
                  })
                }
              >
                <Image
                  source={{ uri: pin.photos[0] }}
                  style={{
                    width: 55,
                    height: 55,
                    borderWidth: 4,
                    borderRadius: 50,
                    borderColor: "#89B3F6",
                  }}
                />
              </Marker>
            ) : (
              // default pin if no photos
              <Marker
                key={pin.id}
                coordinate={{
                  latitude: pin.latitude,
                  longitude: pin.longitude,
                }}
                title={pin.locationName}
                // Link to location screen
                onPress={() =>
                  navigation.navigate("LocationScreen", {
                    journalID: item.id,
                    location: pin,
                  })
                }
              />
            )),
        )}
      </MapView>

      {/* Adding text between array string items: https://dev.to/ofthewildfire/javascript-string-manipulation-how-to-use-split-reverse-and-join-4ojf */}
      {/* {categories ? <Text style={styles.journalCategories}>{categories.join(", ")}</Text> : <Text style={styles.journalCategories}>No categories</Text>} */}

      <View style={styles.categoryView}>
        <Text style={styles.subheader}>Categories</Text>
        {categories?.length > 0 ? (
          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <Pressable
                key={category.id}
                style={styles.categoryFolder}
                onPress={() =>
                  navigation.navigate("CategoryLocationScreen", {
                    journalID: item.id,
                    category: category,
                  })
                }
              >
                <Text style={styles.categoryFolderText}>{category.name}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text>No categories</Text>
        )}
      </View>

      {/* journal delete button */}
      <Pressable
        onPress={() => deleteJournal(item.id)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteButtonFont}>Delete</Text>
      </Pressable>
    </ScrollView>
  );
}
