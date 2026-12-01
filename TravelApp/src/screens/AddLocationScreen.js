import {
  Text,
  View,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useState, useMemo, useContext } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../firebaseConfig";
import StarRating from "react-native-star-rating-widget";
import DatePicker from "react-native-ui-datepicker";
import stylesheet from "../styles";
import { Feather } from "@react-native-vector-icons/feather";
import { ThemeContext } from "../ThemeContext";
import * as ImagePicker from "expo-image-picker";

export default function AddLocationScreen({ navigation, route }) {
  // route params
  const { journalID, categories } = route.params;

  // code for dark mode implementation
  // calls for colour theme in ThemeContext for UI change
  const { theme } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  // variables to hold user input
  const [location, setLocation] = useState("");
  const [locationName, setLocationName] = useState("");
  const [suggestedLocation, setSuggestedLocation] = useState([]);

  // would've set to null but that caused an error, resolved by following the last comment saying to set to undefined: https://github.com/farhoudshapouran/react-native-ui-datepicker/issues/60?
  const [date, setDate] = useState(undefined);
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState([]);

  // variables to control the categories dropdown: https://builtin.com/articles/react-native-dropdown
  const [isDropdownVisible, setDropDownVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  // callback function to change the visibility of the dropdown
  const toggleDropdown = () => setDropDownVisible(!isDropdownVisible);

  // function that handles the user selecting the category of the location, sets the category and "closes" the dropdown by setting the visibility to false
  function handleSelect(item) {
    setSelectedCategory(item);
    setDropDownVisible(false);
  }

  // function that allows for autocomplete search of users locations to ensure that their location is valid: https://www.geoapify.com/address-autocomplete/
  async function searchLocation(address) {
    try {
      // fetching the information
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${address}&limit=5&format=json&apiKey=0575ebf5a0774802b8811d98b59a84d2`,
      );

      const data = await response.json();
      // settings the data as the suggested locations the api returns back to then show users later
      setSuggestedLocation(data.results || []);
    } catch (e) {
      console.log("An error occured searching for locations: ", e);
      setSuggestedLocation([]);
    }
  }

  // function to clear the fields after user creates the location
  function clearFields() {
    setLocation("");
    setLocationName("");
    setSelectedCategory(null);
    setDate(undefined);
    setRating(0);
    setNotes("");
    setPhotos([]);
  }

  // using imgbb api to upload photos since firestore has a limit (used imgbb api in a previous project for cmpt 272 with large image storage, hence why i am using it here :P - tiffany)
  // https://api.imgbb.com/
  // this function will upload the photo to imgbb which will turn it into a url accessible on the web, this way we can store more images without quality restrictions from firebase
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
    // this is the online url of the uploaded image
    return data.data.url;
  }

  // pickImage and uploadImage are the same from Create.js page, but instead of setting one image, it sets the image into an array (since users can upload multiple) by using spread operator to add new imgs (base64) into the photos array

  // DOCUMENTATION: (do the same to takePhoto function)
  // https://docs.expo.dev/versions/latest/sdk/imagepicker/
  async function pickImage() {
    // getting the image the user picked
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      mediaTypes: ["images"],
      // firestore has a limit of 1 MB so reduce quality and allow editing
      // try lowering quality even more if not working
      base64: true,
    });

    // setting the image picked as the one that will be used
    if (!result.canceled) {
      // image data needs to be a base64 string so replaced uri with base64
      // need the data:image/jpeg;base64 so that it can be read by Image element
      setPhotos((imgs) => [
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

    // sets the image taken as the image they will use
    if (!result.canceled) {
      setPhotos((imgs) => [
        ...imgs,
        `data:image/jpeg;base64,${result.assets[0].base64}`,
      ]);
    }
  }

  // creating a subcollection within the journals collection (only creates if it's the first location added)
  // adds new locations into the subcollection with category id to reference back to when displaying locations of a specific category (since we are using a filtering system it's important to keep the category id to match)
  async function addLocation() {
    try {
      // followed this to map an async function as i didn't know how: https://stackoverflow.com/questions/40140149/use-async-await-with-array-map
      // turning all the photos into urls by putting them through the uploadPhoto function
      const allPhotos = await Promise.all(
        photos.map(async (photo) => {
          return await uploadPhoto(photo);
        }),
      );

      // adding a new location doc in the locations subcollection within the specific journal a user is on
      const docRef = await addDoc(
        collection(db, "journals", journalID, "locations"),
        {
          location: location,
          locationName: locationName,
          categoryID: selectedCategory.id,
          categoryName: selectedCategory.name,
          dateVisited: date,
          rating: rating,
          notes: notes,
          photos: allPhotos,
        },
      );
      clearFields();
      Alert.alert(`${location} has been added!`);
    } catch (e) {
      console.error("Error adding location: ", e);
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
        <Text style={styles.subheader}>Add a Location</Text>
      </View>
      
      <View style={styles.createInputContainer}>
        <Text style={styles.subheader}>Location*</Text>
        <TextInput
          style={[styles.createInput, styles.text]}
          value={location}
          onChangeText={(text) => {
            setLocation(text);
            searchLocation(text);
          }}
          placeholder="e.x. 123 Main Street"
        />
        {/* displaying the suggested locations from the api call */}
        {suggestedLocation.map((location, index) => (
          // creating pressable elements for user to select their location from the suggested ones, once selected it clears the suggested array and sets the location as the selected location
          <Pressable
            key={index}
            onPress={() => {
              // .address_line2 is part of api response and returns the address (i.e., 123 Main Street)
              // .name is part of the api response and returns the name of the location (i.e., Superstore)
              setLocation(location.address_line2);
              setLocationName(location.name);
              setSuggestedLocation([]);
            }}
          >
            {/* .formatted is part of the api response and returns the formatted version of the location selected rather than the full object */}
            <Text style={styles.bodyText}>{location.formatted}</Text>
          </Pressable>
        ))}
      </View>

      {/* followed this to create the dropdown selection: https://builtin.com/articles/react-native-dropdown */}
      <View style={styles.createInputContainer}>
        <Text style={styles.subheader}>Select a Category*</Text>
        <TouchableOpacity onPress={toggleDropdown}>
          <Text style={styles.selectCategory}>
            {selectedCategory ? selectedCategory.name : "Category"}
          </Text>
        </TouchableOpacity>
        {isDropdownVisible && (
          <View>
            {categories.map((item) => (
              <TouchableOpacity
                onPress={() => handleSelect(item)}
                key={item.id}
              >
                <Text style={styles.selectCategory}>{item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* using react-native-ui-datepicker to allow user to pick their date visited on a calendar: https://github.com/farhoudshapouran/react-native-ui-datepicker? */}
      <View style={styles.createInputContainer}>
        <Text style={styles.subheader}>Date Visited*</Text>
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
            selected: styles.datePickerSelected,
            selected_label: styles.datePickerSelectedLabel,
          }}
        />
      </View>

      {/* Using react-native-star-rating-widget to allow for user input in rating: https://www.npmjs.com/package/react-native-star-rating-widget */}
      <View style={styles.createInputContainer}>
        <Text style={styles.subheader}>Your Rating</Text>
        <StarRating
          rating={rating}
          onChange={setRating}
          step={"full"}
          animationConfig={{ scale: 1 }}
          starSize={32}
        />
      </View>

      <View style={styles.createInputContainer}>
        <Text style={styles.subheader}>Notes</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="e.g., The food was delicious!"
          style={[styles.createInput, styles.text]}
        />
      </View>

      <View style={styles.createInputContainer}>
        <Text style={styles.subheader}>Photo Gallery*</Text>

        <View style={styles.locationsPhotoUploadButtons}>
          <Pressable onPress={pickImage} style={styles.testingButton}>
            <Text style={styles.text}>Select Photo</Text>
          </Pressable>
          <Pressable onPress={takePhoto} style={styles.testingButton}>
            <Text style={styles.text}>Take Photo</Text>
          </Pressable>
        </View>

        {/* checks if there's an image, if not it will show text, otherwise it will display the image */}
        <View style={styles.locationsPhotoUploadGrid}>
          {photos.map((photo, index) => (
            <Image
              key={index}
              source={{ uri: photo }}
              style={styles.locationsPhotoPreview}
            />
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => {
          // checking to ensure all required fields have a value before creating the journal
          if (
            location !== "" &&
            date !== "" &&
            photos !== "" &&
            categories !== ""
          ) {
            addLocation();
          } else {
            alert("One or more required fields is empty");
          }
        }}
        style={styles.createJournalButton}
      >
        <Text style={styles.subheader2}>Add Location</Text>
      </Pressable>
    </ScrollView>
  );
}
