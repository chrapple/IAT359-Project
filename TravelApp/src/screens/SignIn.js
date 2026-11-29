import { Text, TextInput, View, Pressable, useColorScheme } from "react-native";
import { useState, useContext, useMemo } from "react";
import { firebase_auth } from "../firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import stylesheet from "../styles";
import { ThemeContext } from "../ThemeContext";

export default function SignIn() {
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
      console.log(response);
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
      console.log(response);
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
  const { theme } = useContext(ThemeContext);
  // passing colour theme determined in ThemeContext to the style sheet
  const styles = useMemo(() => stylesheet(theme), [theme]);

  // ui
  return (
    <View style={styles.authContainer}>
      <Text style={styles.signinTitle}>coddiwomple</Text>
      <Text style={styles.signinSubtitle}>
        [noun] to travel with purpose to an unknown destination
      </Text>
      <Text style={styles.signinText}>Sign In/Log In</Text>

      <View style={styles.signinContainer}>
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
        <Pressable style={styles.signinButton} onPress={signUpHandler}>
          <Text>Sign Up</Text>
        </Pressable>
        <Pressable style={styles.signinButton} onPress={logInHandler}>
          <Text>Log In</Text>
        </Pressable>
      </View>
    </View>
  );
}
