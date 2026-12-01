import {
  Text,
  TextInput,
  View,
  Pressable,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useState, useContext, useMemo } from "react";
import { firebase_auth } from "../firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import stylesheet from "../styles";
import { ThemeContext } from "../ThemeContext";
import SignInBackground from "../../assets/signInBackground.png";
import SignInBackgroundDark from "../../assets/signInBackgroundDark.png";

export default function SignIn() {
  // useStates for button information
  const [returningUser, setreturningUser] = useState("Log In");
  // useStates are user information
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // manages the authentication
  const auth = firebase_auth;

  // adding user in firebase
  async function signUpHandler() {
    try {
      // tells firebase to create a user with these details
      const response = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      // pops up if success
      alert("Success." + email + " has been signed up.");
    } catch (error) {
      // in the case that an error occurs so that the system doesn't crash
      // pop up alert is email is invalid, password is too weak, etc
      console.log(error.message);
      alert(error.message);
    }
  }
  // signing into existing user in firebase
  async function logInHandler() {
    try {
      // tells firebase to log in a user with these details
      const response = await signInWithEmailAndPassword(auth, email, password);
      // pops up if success
      alert("Welcome back, " + email + ".");
    } catch (error) {
      // in the case that an error occurs so that the system doesn't crash
      // pop up if user doesn't exist, etc
      console.log(error.message);
      alert(error.message);
    }
  }
  // switching of pages from sign in to the home screen happens in App.js

  // code for dark mode implementation
  // calls for colour theme in ThemeContext for UI change
  const { theme, darkMode } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  // ui
  return (
    <View style={styles.authContainer}>
      <View style={styles.signinContainer}>
        <Text style={styles.signinTitle}>
          {returningUser == "Log In" ? "Log In" : "Sign Up"}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry={true}
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <View style={styles.signinButtonsContainer}>
        <Pressable
          style={styles.signinButton}
          onPress={returningUser == "Log In" ? logInHandler : signUpHandler}
        >
          <Text style={styles.signinText}>
            {returningUser == "Log In" ? "Log In" : "Sign Up"}
          </Text>
        </Pressable>
      </View>
      <Pressable
        onPress={() =>
          returningUser == "Log In"
            ? setreturningUser("Sign Up")
            : setreturningUser("Log In")
        }
      >
        <Text style={styles.signinReturning}>
          {returningUser == "Log In"
            ? "New User? Tap here to Sign Up"
            : "Returning User? Tap here to Log In"}
        </Text>
      </Pressable>

      <Image
        source={darkMode ? SignInBackgroundDark : SignInBackground}
        style={styles.signinBackground}
        // resizing the image so it fits into the container even though the width and height might not: https://reactnative.dev/docs/image
        resizeMode="contain"
      />
    </View>
  );
}
