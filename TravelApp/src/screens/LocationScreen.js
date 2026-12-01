import {
  Text,
  View,
  TextInput,
  Image,
  Pressable,
  ScrollView,
  Modal,
  Alert,
} from "react-native";
import { useMemo, useContext, useState } from "react";
import stylesheet from "../styles";
import { Feather } from "@react-native-vector-icons/feather";
import { ThemeContext } from "../ThemeContext";
import StarRating from "react-native-star-rating-widget";
import { db } from "../firebaseConfig";
import {
  doc,
  deleteDoc,
  updateDoc,
  arrayRemove,
  arrayUnion,
} from "firebase/firestore";
import DatePicker from "react-native-ui-datepicker";
import * as ImagePicker from "expo-image-picker";

export default function LocationScreen({ navigation, route }) {
  // route params
  const { location, journalID } = route.params;

  // code for dark mode implementation
  // calls for colour theme in ThemeContext for UI change
  const { theme } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  // variables for editing notes
  const [editNotes, setEditNotes] = useState(false);
  const [notes, setNotes] = useState(location.notes || "");

  // function that updates the users edited notes in the firebase database (similar to addNewCategory in Entry.js)
  async function updateNotes() {
    try {
      await updateDoc(
        doc(db, "journals", journalID, "locations", location.id),
        {
          notes: notes,
        },
      );

      setEditNotes(false);
    } catch (e) {
      console.log("Error updating your notes:", e);
    }
  }

  // variables for editing general info (rating and date visited)
  const [editGenInfo, setEditGenInfo] = useState(false);
  const [rating, setRating] = useState(location.rating || 0);
  {
    /* in order to use in the edit mode we first need to convert from a firebase timestamp into a js date object so DatePicker understands the date object: https://firebase.google.com/docs/reference/js/v8/firebase.firestore.Timestamp*/
  }
  const [date, setDate] = useState(location.dateVisited.toDate() || undefined);

  // function that updates the general information to firebase if a user makes edits
  async function updateGenInfo() {
    try {
      await updateDoc(
        doc(db, "journals", journalID, "locations", location.id),
        {
          rating: rating,
          date: date,
        },
      );

      // setting this to false so it closes the modal
      setEditGenInfo(false);
    } catch (e) {
      console.log("Error updating location general information:", e);
    }
  }

  // variable holding the photo object that the user clicked into (for enlarging image)
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  // variable holding the current photos from firebase
  const [photos, setPhotos] = useState(location.photos || []);

  // this function allows users to delete the photo that they clicked into, removing it from render and firebase storage
  async function deletePhoto() {
    try {
      await updateDoc(
        doc(db, "journals", journalID, "locations", location.id),
        {
          // using arrayRemove to remove the photo the user selected inside photos array in firebase storage: https://firebase.google.com/docs/firestore/manage-data/add-data
          photos: arrayRemove(selectedPhoto),
        },
      );

      // closes modal since we deleted the photo
      setSelectedPhoto(null);
      // remove the deleted photo and set the photos array to be the filtered array w/o the selected image we deleted
      const photosFiltered = photos.filter((photo) => photo !== selectedPhoto);
      setPhotos(photosFiltered);
    } catch (e) {
      console.log("Error occured while deleting photo:", e);
    }
  }

  // state holding whether the user has pressed the add photo button (will open modal)
  const [addPhoto, setAddPhoto] = useState(false);
  // array to hold all the new photos users upload/take
  const [newPhotos, setNewPhotos] = useState([]);

  // this function adds the users new photos to firebase
  // similar function as uploadPhoto in AddLocationScreen.js
  async function addPhotos() {
    try {
      // followed this to map an async function as i didn't know how: https://stackoverflow.com/questions/40140149/use-async-await-with-array-map
      // this passed all the new photos the user uploaded through the imgbb api function to get a url
      const allNewPhotos = await Promise.all(
        newPhotos.map(async (photo) => {
          return await uploadPhoto(photo);
        }),
      );

      // using updateDoc and arrayUnion to add the new photos into the photos array in locations: https://firebase.google.com/docs/firestore/manage-data/add-data
      const docRef = await updateDoc(
        doc(db, "journals", journalID, "locations", location.id),
        {
          photos: arrayUnion(...allNewPhotos),
        },
      );

      // adding the new photos into the array of exisitng photos so it can be rendered
      // need to use spread operator so it's added as an element of the existing array, not as a nested arary
      setPhotos((existingPhotos) => [...existingPhotos, ...allNewPhotos]);
    } catch (e) {
      console.log("error adding photos:", e);
    }
  }

  // using imgbb api to upload photos since firestore has a limit (used imgbb api in a previous project for cmpt 272, hence why i am using it here as i know how it works :P - tiffany)
  // https://api.imgbb.com/
  // this function will upload the photo to imgbb and return a online url of the image
  async function uploadPhoto(photo) {
    const photoData = new FormData();

    // need to split after the comma as that is the base64 information that imgbb api needs to properly upload
    photoData.append("image", photo.split(",")[1]);

    // uploading the photoData to imgbb to store
    const response = await fetch(
      "https://api.imgbb.com/1/upload?key=1c5dd4c7ebbfb81e8f12a42150fef11e",
      {
        method: "POST",
        body: photoData,
      },
    );

    const data = await response.json();
    return data.data.url;
  }

  // pickImage and uploadImage are the same from Create.js page, but instead of setting one image, it sets the image into an array (since users can upload multiple) by using a spread operator to add new imgs (base64) into the photos array

  // DOCUMENTATION: (do the same to takePhoto function)
  // https://docs.expo.dev/versions/latest/sdk/imagepicker/
  async function pickImage() {
    // getting the image the user picked
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      mediaTypes: ["images"],
      base64: true,
    });

    // adding the new images to the array
    if (!result.canceled) {
      // image data needs to be a base64 string so replaced uri with base64
      // need the data:image/jpeg;base64 so that it can be read by Image element
      setNewPhotos((imgs) => [
        ...imgs,
        `data:image/jpeg;base64,${result.assets[0].base64}`,
      ]);
    }
  }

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
      base64: true,
    });

    // adds the new images to the array
    if (!result.canceled) {
      setNewPhotos((imgs) => [
        ...imgs,
        `data:image/jpeg;base64,${result.assets[0].base64}`,
      ]);
    }
  }

  // similar function to deleteJournal in Entry.js but this function deletes the specific location from the locations subcollection
  async function deleteLocation() {
    try {
      await deleteDoc(doc(db, "journals", journalID, "locations", location.id));
      navigation.goBack();
    } catch (e) {
      console.log("Error occured while deleting location: ", e);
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
        <Text style={styles.subheader}>{location.locationName}</Text>
      </View>

      <View style={styles.locationScreenInfoContainer}>
        <View>
          <Text style={styles.subheader2}>Address</Text>
          <Text style={styles.bodyText}>{location.location}</Text>
        </View>
        <View>
          <Text style={styles.subheader2}>My Rating</Text>
          <StarRating
            rating={rating}
            starSize={26}
            // makes it so users can't change the rating (display purposes only)  unless they're in the edit screen hence the empty onchange function, otherwise there will be an error if the user clicks on it and editGenInfo (edit mode) is not true
            onChange={editGenInfo ? setRating : () => {}}
            animationConfig={{ scale: 1 }}
            step={"full"}
            color={editGenInfo ? "#79ADD0" : "#fdd835"}
          />
        </View>

        {/* changing the style depending on whether the user is in edit mode or not */}
        <View
          style={
            editGenInfo
              ? styles.locationScreenInfoSave
              : styles.locationScreenInfoEdit
          }
        >
          <View>
            <Text style={styles.subheader2}>Date Visited</Text>
            {editGenInfo ? (
              // if editGenInfo is true (edit mode) then a calendar will appear allowing users to change the day they visited, otherwise it will display text of the day they visited
              <DatePicker
                mode="single"
                date={date}
                onChange={({ date }) => setDate(date)}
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
                }}
              />
            ) : (
              // only need to change from js date object to a string since we made date a js date object already: https://www.freecodecamp.org/news/how-to-format-a-date-with-javascript-date-formatting-in-js/
              <Text style={styles.bodyText}>{date?.toLocaleDateString()}</Text>
            )}
          </View>
          <Pressable
            style={styles.testingButton}
            onPress={() => {
              if (editGenInfo) {
                updateGenInfo();
              } else {
                setEditGenInfo(true);
              }
            }}
          >
            {/* changing the buttons text depending on whether or not the user is actively editing */}
            {editGenInfo ? <Text style={styles.text}>Save</Text> : <Text style={styles.text}>Edit</Text>}
          </Pressable>
        </View>
      </View>

      <View style={styles.locationScreenInfoContainer}>
        <View style={styles.locationScreenInfoEdit}>
          <Text style={styles.subheader2}>My Notes</Text>
          <Pressable
            style={styles.testingButton}
            // if the value of editNotes is true (the user has pressed edit) then if they press the button it will call updateNotes and update the notes in firebase, if the value is false (they have not pressed the edit button) then it will set the edit notes value to true and allow users to edit their notes
            onPress={() => {
              if (editNotes) {
                updateNotes();
              } else {
                setEditNotes(true);
              }
            }}
          >
            {/* conditional render if edit notes it true then displays save button, otherwise edit button */}
            {editNotes ? <Text style={styles.text}>Save</Text> : <Text style={styles.text}>Edit</Text>}
          </Pressable>
        </View>
        {editNotes ? (
          <TextInput
            value={notes}
            onChangeText={setNotes}
            defaultValue={location.notes}
            style={styles.locationScreenNotes}
            // multiline: https://reactnative.dev/docs/textinput
            multiline
          />
        ) : (
          <Text style={styles.bodyText}>{notes}</Text>
        )}
      </View>

      <View style={styles.locationScreenInfoContainer}>
        <View style={styles.locationScreenInfoEdit}>
          <Text style={styles.subheader2}>My Photos</Text>
          <Pressable
            style={styles.testingButton}
            onPress={() => {
              setAddPhoto(true);
            }}
          >
            <Text style={styles.text}>Add</Text>
          </Pressable>
        </View>

        <Modal
          animationType="fade"
          transparent={true}
          visible={addPhoto}
          onRequestClose={() => setAddPhoto(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.selectedPhotoModalView}>
              <Pressable
                onPress={() => {
                  setAddPhoto(false);
                  setNewPhotos([]);
                }}
                style={styles.selectedPhotoBack}
              >
                <Feather name="x" size={32} color={theme.textColour} />
              </Pressable>
              <View style={styles.locationAddPhotoButtons}>
                <Pressable onPress={pickImage} style={styles.photoModalButtons}>
                  <Text style={styles.text}>Select Photo</Text>
                </Pressable>
                <Pressable onPress={takePhoto} style={styles.photoModalButtons}>
                  <Text style={styles.text}>Take Photo</Text>
                </Pressable>
              </View>

              {/* checks if there's an image, if not it will show text, otherwise it will display the image */}
              <View style={styles.locationAddPhotosGrid}>
                {newPhotos.map((photo, index) => (
                  <Image
                    key={index}
                    source={{ uri: photo }}
                    style={styles.locationsPhotoPreview}
                  />
                ))}
              </View>

              <Pressable
                onPress={() => {
                  addPhotos();
                  setAddPhoto(false);
                  setNewPhotos([]);
                }}
                style={styles.createJournalButton}
              >
                <Text>Add Photos</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* checking whether there are photos, if so display, if not show text */}
        {photos.length > 0 ? (
          <View style={styles.locationsPhotoUploadGrid}>
            {photos.map((photo, index) => (
              <Pressable key={index} onPress={() => setSelectedPhoto(photo)}>
                <Image
                  // imgbb function from AddLocationScreen (uploadPhoto) returns a url you can access on the web hence why you don't need to retrieve it from the api, can just retrieve straight from the database
                  source={{ uri: photo }}
                  style={styles.locationsPhotoPreview}
                />
              </Pressable>
            ))}
          </View>
        ) : (
          <Text>No photos have been added.</Text>
        )}

        {/* modal showing an enlarged image of the photo the user selected, only becomes visible once the selected photo has an object in it (changed when user clicks the smaller photo in the grid) and closes when the selected photo is set to null (when the user clicks X) */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={selectedPhoto !== null}
          onRequestClose={() => setSelectedPhoto(null)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.selectedPhotoModalView}>
              <Pressable
                onPress={() => setSelectedPhoto(null)}
                style={styles.selectedPhotoBack}
              >
                <Feather name="x" size={32} color={theme.textColour} />
              </Pressable>

              <Image
                source={{ uri: selectedPhoto }}
                style={styles.selectedPhotoModal}
              />

              <Pressable
                style={styles.deletePhotoButton}
                onPress={() => deletePhoto()}
              >
                <Text style={styles.deleteButtonFont}>Delete Photo</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>

      <Pressable
        style={styles.deleteButton}
        onPress={() => deleteLocation(location.id)}
      >
        <Text style={styles.deleteButtonFont}>Delete Location</Text>
      </Pressable>
    </ScrollView>
  );
}
