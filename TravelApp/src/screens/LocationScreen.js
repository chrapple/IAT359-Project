import { Text, View, TextInput, Pressable, ScrollView } from "react-native";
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

  // calling function once when the page loads
  // useEffect(() => {
  //     getLocations();
  // }, [])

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
      </View>
    </ScrollView>
  );
}
