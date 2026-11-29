import { Text, View, TextInput, Image, Pressable, ScrollView } from "react-native";
import { useMemo, useContext } from "react";
import stylesheet from "../styles";
import { Feather } from "@react-native-vector-icons/feather";
import { ThemeContext } from "../ThemeContext";

export default function LocationScreen({ navigation, route }) {
  // route params
  const { location } = route.params;
  // console.log(location);

  // code for dark mode implementation
  // calls for colour theme in ThemeContext for UI change
  const { theme } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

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

      <View>
        <Text>Address</Text>
        <Text>{location.location}</Text>
        <Text>My Rating</Text>
        <Text>{location.rating}</Text>
      </View>

      <View>
        <Text>My Notes</Text>
        <Text>{location.notes}</Text>
      </View>

      <View>
        <Text>My Photos</Text>

        {/* checking whether there are photos, if so display, if not show text */}
        {location.photos.length > 0 ? (
          <View style = {styles.locationsPhotoUploadGrid}>
            {location.photos.map((photo, index) => (
              <Image
                key = {index}
                // imgbb function from AddLocationScreen (uploadPhoto) returns a url you can access on the web hence why you don't need to retrieve it from the api, can just retrieve straight from the database
                source = {{uri: photo}}
                style = {styles.locationsPhotoPreview}
              />
            ))}
          </View>
        ) : (
          <Text>No photos have been added.</Text>
        )}
      </View>
    </ScrollView>
  );
}