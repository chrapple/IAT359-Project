import { Text, View, TextInput, Image, Pressable, ScrollView, Modal } from "react-native";
import { useMemo, useContext, useState } from "react";
import stylesheet from "../styles";
import { Feather } from "@react-native-vector-icons/feather";
import { ThemeContext } from "../ThemeContext";
import StarRating from "react-native-star-rating-widget";
import { db } from "../firebaseConfig";
import { doc, deleteDoc, updateDoc, arrayRemove } from "firebase/firestore";
import DatePicker from "react-native-ui-datepicker";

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
      await updateDoc(doc(db, "journals", journalID, "locations", location.id), {
        notes: notes
      })

      setEditNotes(false);
    } catch (e) {
      console.log("Error updating your notes:", e)
    }
  }

  // variables for editing general info (rating and date visited)
  const [editGenInfo, setEditGenInfo] = useState(false);
  const [rating, setRating] = useState(location.rating || 0);
  {/* in order to use in the edit mode we first need to convert from a firebase timestamp into a js date object so DatePicker understands the date object: https://firebase.google.com/docs/reference/js/v8/firebase.firestore.Timestamp (similar to Entry.js where we had to change from firebase timestamp object to js date object*/}
  const [date, setDate] = useState(location.dateVisited.toDate() || undefined);

  async function updateGenInfo() {
    try {
      await updateDoc(doc(db, "journals", journalID, "locations", location.id), {
        rating: rating,
        date: date
      })

      setEditGenInfo(false);
    } catch (e) {
      console.log("Error updating location general information:", e)
    }
  }

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photos, setPhotos] = useState(location.photos || []);

  async function deletePhoto() {
    try {
      await updateDoc(doc(db, "journals", journalID, "locations", location.id), {
        // using arrayRemove to remove the photo the user selected inside photos array in firebase storage: https://firebase.google.com/docs/firestore/manage-data/add-data
        photos: arrayRemove(selectedPhoto)
      })

      // closes modal since we deleted the photo
      setSelectedPhoto(null)
      // remove the deleted photo and set the photos array to be the filtered array w/o the selected image we deleted
      const photosFiltered = photos.filter((photo) => photo !== selectedPhoto)
      setPhotos(photosFiltered)
    } catch (e) {
      console.log("Error occured while deleting photo:", e)
    }
  }

  // similar function to deleteJournal in Entry.js but this function deletes the specific location from the locations subcollection
  async function deleteLocation() {
    try {
      await deleteDoc(doc(db, "journals", journalID, "locations", location.id))
      navigation.goBack();
    } catch (e) {
      console.log ("Error occured while deleting location: ", e);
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
          <Feather name="arrow-left" size={32} color={"#000"} />
        </Pressable>
        <Text style={styles.subheader}>{location.locationName}</Text>
      </View>

      <View style = {styles.locationScreenInfoContainer}>
        <View>
          <Text style = {styles.subheader2}>Address</Text>
          <Text>{location.location}</Text>
        </View>
        <View>
          <Text style = {styles.subheader2}>My Rating</Text>
          <StarRating
            rating = {rating}
            starSize = {26}
            // makes it so users can't change the rating (display purposes only)  unless they're in the edit screen hence the empty onchange function, otherwise there will be an error if the user clicks on it and editGenInfo (edit mode) is not true
            onChange = {editGenInfo ? setRating : () => {}}
            animationConfig={{ scale: 1 }}
            step={"full"}
          />
        </View>

        {/* changing the style depending on whether the user is in edit mode or not */}
        <View style = {editGenInfo ? styles.locationScreenInfoSave : styles.locationScreenInfoEdit}>
          <View>
            <Text style = {styles.subheader2}>Date Visited</Text>
            {editGenInfo ? (
              // if editGenInfo is true (edit mode) then a calendar will appear allowing users to change the day they visited, otherwise it will display text of the day they visited
              <DatePicker
                mode="single"
                date={date}
                onChange={({ date }) => setDate(date)}
                styles={{
                  today: styles.datePickerToday,
                  selected: styles.datePickerSelected,
                  selected_label: styles.datePickerSelectedLabel,
                }}
              />
            ) : (
              // only need to change from js date object to a string since we made date a js date object already: https://www.freecodecamp.org/news/how-to-format-a-date-with-javascript-date-formatting-in-js/
              <Text>{date?.toLocaleDateString()}</Text>
            )}
          </View>
          <Pressable 
            style = {styles.testingButton}
            onPress = {() => {
              if (editGenInfo) {
                updateGenInfo();
              } else {
                setEditGenInfo(true);
              }
            }}
          >
            {editGenInfo ? (
              <Text>Save</Text>
            ) : (
              <Text>Edit</Text>
            )}
          </Pressable>
        </View>
      </View>

      <View style = {styles.locationScreenInfoContainer}>
        <View style = {styles.locationScreenInfoEdit}>
          <Text style = {styles.subheader2}>My Notes</Text>
          <Pressable 
            style = {styles.testingButton}
            // if the value of editNotes is true (the user has pressed edit) then if they press the button it will call updateNotes and update the notes in firebase, if the value is false (they have not pressed the edit button) then it will set the edit notes value to true and allow users to edit their notes
            onPress = {() => {
              if (editNotes) {
                updateNotes();
              } else {
                setEditNotes(true)
              }
            }}
          >
            {/* conditional render if edit notes it true then displays save button, otherwise edit button */}
            {editNotes ? (
              <Text>Save</Text>
            ) : (
              <Text>Edit</Text>
            )}
          </Pressable>
        </View>
        {editNotes ? (
          <TextInput
            value = {notes}
            onChangeText = {setNotes}
            defaultValue = {location.notes}
            // multiline: https://reactnative.dev/docs/textinput
            multiline
          />
        ) : (
          <Text style = {styles.locationScreenNotes}>{notes}</Text>
        )}
      </View>

      <View style = {styles.locationScreenInfoContainer}>
        <View style = {styles.locationScreenInfoEdit}>
          <Text style = {styles.subheader2}>My Photos</Text>
          <Pressable style = {styles.testingButton}>
            <Text>Add</Text>
          </Pressable>
        </View>

        {/* checking whether there are photos, if so display, if not show text */}
        {photos.length > 0 ? (
          <View style = {styles.locationsPhotoUploadGrid}>
            {photos.map((photo, index) => (
              <Pressable 
                key = {index}
                onPress = {() => setSelectedPhoto(photo)}
              >
                <Image
                  // imgbb function from AddLocationScreen (uploadPhoto) returns a url you can access on the web hence why you don't need to retrieve it from the api, can just retrieve straight from the database
                  source = {{uri: photo}}
                  style = {styles.locationsPhotoPreview}
                />
              </Pressable>
            ))}
          </View>
        ) : (
          <Text>No photos have been added.</Text>
        )}

        {/* modal showing an enlarged image of the photo the user selected, only becomes visible once the selected photo has an object in it (changed when user clicks the smaller photo in the grid) and closes when the selected photo is set to null (when the user clicks X) */}
        <Modal
          animationType = "fade"
          transparent = {true}
          visible = {selectedPhoto !== null}
          onRequestClose = {() => setSelectedPhoto(null)}
        >
          <View style = {styles.modalContainer}>
            <View style = {styles.selectedPhotoModalView}>
              <Pressable onPress = {() => setSelectedPhoto(null)} style={styles.selectedPhotoBack}>
                <Feather name="x" size={32} color={theme.textColour} />
              </Pressable>

              <Image 
                source = {{uri: selectedPhoto}}
                style = {styles.selectedPhotoModal}
              />

              <Pressable 
                style = {styles.deletePhotoButton}
                onPress = {() => deletePhoto()}
              >
                <Text style={styles.deleteButtonFont}>Delete Photo</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>

      <Pressable 
        style = {styles.deleteButton}
        onPress = {() => deleteLocation(location.id)}
      >
          <Text style = {styles.deleteButtonFont}>Delete Location</Text>
      </Pressable>
    </ScrollView>
  );
}