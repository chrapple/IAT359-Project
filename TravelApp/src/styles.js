import { StyleSheet } from "react-native";

const stylesheet = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      width: "100%",
      backgroundColor: theme.background,
      alignItems: "center",
      paddingTop: 100,
      paddingHorizontal: 30,
    },
    scrollContainer: {
      flexGrow: 1,
      backgroundColor: theme.background,
      alignItems: "center",
      paddingTop: 90,
      paddingBottom: 40,
      position: "relative",
    },
    pageHeader: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      width: "100%",
      marginBottom: 20,
    },
    title: {
      color: theme.textColour,
      fontSize: 24,
      marginBottom: 50,
      fontWeight: "bold",
    },
    bodyText: {
      color: theme.textColour,
    },
    // authentication screens styles
    authContainer: {
      flex: 1,
      width: "100%",
      backgroundColor: theme.background,
      alignItems: "center",
      // justifyContent: "center",
      paddingTop: 200,
      paddingHorizontal: 30,
    },
    input: {
      height: 40,
      width: "70%",
      borderColor: "#ccc",
      borderWidth: 1,
      marginBottom: 12,
      paddingHorizontal: 8,
      borderRadius: 4,
      backgroundColor: "white",
    },
    signinContainer: {
      display: "flex",
      flexDirection: "column",
      width: "100%",
      padding: 10,
      marginTop: 50,
      justifyContent: "center",
      alignItems: "center",
    },
    signinTitle: {
      color: theme.textColour,
      fontSize: 40,
    },
    signinSubtitle: {
      color: theme.textColour,
      fontSize: 15,
      maxWidth: 200,
      textAlign: "center",
      fontStyle: "italic",
      marginTop: 15,
      marginBottom: 50,
    },
    signinText: {
      color: theme.textColour,
      fontSize: 20,
      maxWidth: 200,
      textAlign: "center",
      marginTop: 15,
      marginBottom: -40,
    },
    signinButtonsContainer: {
      display: "flex",
      marginTop: 25,
      gap: 20,
      flexDirection: "row",
      flex: 1,
      alignItems: "flex-start",
    },
    signinButton: {
      padding: 15,
      paddingLeft: 30,
      paddingRight: 30,
      borderRadius: 20,
      backgroundColor: theme.buttonColour,
    },
    // home screen unique styles
    homeScrollContainer: {
      flexGrow: 1,
      backgroundColor: theme.background,
      alignItems: "center",
      paddingTop: 30,
      paddingBottom: 150,
    },
    homeScreenTitle: {
      color: theme.textColour,
      marginTop: 70,
      fontSize: 28,
      fontWeight: "bold",
      textAlign: "center",
    },
    homeScreenSubtitle: {
      color: theme.textColour,
      marginTop: 30,
      fontSize: 24,
      fontWeight: "regular",
      textAlign: "center",
    },
    // create journal styles
    createInputContainer: {
      width: "80%",
      backgroundColor: theme.createCardColour,
      padding: 20,
      borderRadius: 25,
      gap: 10,
      marginBottom: 25,
    },
    createBackButton: {
      backgroundColor: "#D9D9D9",
      padding: 10,
      paddingHorizontal: 20,
      borderRadius: 20,
      alignSelf: "flex-start",
      marginLeft: 40,
      marginBottom: 50,
    },
    subheader: {
      color: theme.textColour,
      fontSize: 20,
      fontWeight: "bold",
    },
    subheader2: {
      color: theme.textColour,
      fontSize: 16,
      fontWeight: "bold",
    },
    createInput: {
      flex: 1,
      backgroundColor: "white",
      borderRadius: 10,
      paddingLeft: 12,
      paddingVertical: 15,
    },
    locationOptions: {
      color: theme.textColour,
      margin: 5,
    },
    dateText: {
      color: theme.textColour,
    },
    dateIcon: {
      tintColor: theme.textColour,
    },
    datePickerToday: {
      backgroundColor: theme.dateTransparent,
      borderRadius: 10,
    },
    datePickerSelected: {
      backgroundColor: theme.date,
      borderRadius: 10,
    },
    datePickerSelectedLabel: {
      color: "white",
    },
    datePickerRangeFill: {
      backgroundColor: theme.dateTransparent,
    },
    datePickerRangeFillStart: {
      borderTopLeftRadius: 10,
      borderBottomLeftRadius: 10,
      backgroundColor: theme.dateTransparent,
    },
    datePickerRangeFillEnd: {
      borderTopRightRadius: 10,
      borderBottomRightRadius: 10,
      backgroundColor: theme.dateTransparent,
    },
    selectedDate: {
      color: theme.textColour,
    },
    createUploadImageContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    testingButton: {
      backgroundColor: "white",
      padding: 10,
      paddingLeft: 15,
      paddingRight: 15,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    createUploadButtons: {
      flexDirection: "column",
      justifyContent: "center",
      gap: 15,
    },
    createUploadPreviewImage: {
      backgroundColor: "white",
      justifyContent: "center",
      alignItems: "center",
      height: 150,
      width: 130,
      borderRadius: 10,
    },
    previewImage: {
      height: "100%",
      width: "100%",
      borderRadius: 10
    },
    createCategoriesInput: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 15,
    },
    createCategoriesDisplay: {
      flexDirection: "row",
      backgroundColor: "#EFEFEF",
      padding: 10,
      borderRadius: 10,
      // will fix spacing later
      justifyContent: "space-between",
    },
    createJournalButton: {
      backgroundColor: theme.buttonColour,
      paddingHorizontal: "20%",
      paddingVertical: 20,
      borderRadius: 35,
      alignSelf: "center",
      marginTop: 20,
      marginBottom: 50,
    },
    // journals display page
    journalList: {
      backgroundColor: theme.journalCard,
      paddingVertical: 50,
      paddingHorizontal: 100,
      alignItems: "center",
      borderRadius: 20,
      marginTop: 30,
      boxShadow: "0px 5px 5px rgba(0, 0, 0, 0.04)",
    },
    journalListTitles: {
      color: theme.textColour,
      fontSize: 15,
      textTransform: "uppercase",
      fontWeight: "bold",
      backgroundColor: theme.journalCard,
      padding: 10,
      borderRadius: 10,
    },
    // Journal Entry pages
    journalContainer: {
      flex: 1,
      width: "100%",
      backgroundColor: theme.background,
      alignItems: "center",
      paddingTop: 25,
      padding: 10,
    },
    journalBackButton: {
      position: "absolute",
      left: 20,
    },
    journalTitle: {
      color: theme.textColour,
      fontSize: 33,
      fontWeight: "bold",
      textTransform: "uppercase",
    },
    journalSubtitle: {
      color: theme.textColour,
      fontSize: 24,
      marginBottom: 0,
    },
    journalSubtitle2: {
      color: theme.textColour,
      fontSize: 18,
      marginBottom: 0,
    },
    journalCategories: {
      marginBottom: 25,
      fontStyle: "italic",
    },
    journalMap: {
      width: "85%",
      height: 300,
      marginVertical: 40,
      borderRadius: 25,
      // making the map have rounded edges need to use overflow: https://stackoverflow.com/questions/42778612/how-to-give-border-radius-to-map-in-react-native
      overflow: "hidden",
    },
    entryButtons: {
      flexDirection: "row",
      gap: 40,
      marginTop: 25,
    },
    entryButton: {
      alignItems: "center",
    },
    addCategoryInputContainer: {
      width: "80%",
      backgroundColor: theme.createCardColour,
      padding: 20,
      borderRadius: 25,
      alignSelf: "center",
      gap: 10,
      marginBottom: 20,
      marginTop: 20
    },  
    addCategoryInput: {
      backgroundColor: "white",
      borderRadius: 10,
      padding: 10
    },
    deleteButton: {
      marginTop: 50,
      padding: 15,
      paddingHorizontal: 30,
      borderRadius: 50,
      backgroundColor: "#ff0800",
    },
    deleteButtonFont: {
      color: "white",
      fontWeight: "bold",
    },
    categoryGrid: {
      justifyContent: "space-between",
      flexDirection: "row",
      flexWrap: "wrap",
      rowGap: 15,
    },
    categoryView: {
      width: "85%",
      gap: 10,
    },
    categoryFolder: {
      width: "48%",
      backgroundColor: theme.folderColour,
      paddingTop: 70,
      paddingBottom: 10,
      paddingLeft: 10,
      borderRadius: 10,
      alignItems: "flex-start",
      position: "relative",
    },
    categoryFolderText: {
      color: theme.textColour,
    },
    flagImage: {
      width: 55,
      height: 30,
      marginTop: 30,
      marginBottom: 15,
    },
    locationCard: {
      width: "80%",
      backgroundColor: theme.journalCard,
      borderRadius: 25,
      padding: 20,
      marginBottom: 25,
    },
    locationCardImage: {
      width: 150,
      height: 160,
      borderRadius: 10
    },
    locationCardNoImage: {
      width: 150,
      height: 160,
      borderRadius: 10,
      backgroundColor: "white",
      alignItems: "center",
      justifyContent: "center"
    },
    locationCardInfo: {
      width: 155,
      rowGap: 10
    },
    locationCardContainer: {
      flexDirection: "row",
      gap: 15,
      alignItems: "stretch"
    },
    locationCardRight: {
      flexDirection: "column",
      justifyContent:"space-between"
    },
    // settings screen styles
    darkModeContainer: {
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: 80,
    },
    settingsText: {
      color: theme.textColour,
      fontSize: 18,
      textAlign: "left",
    },
    signOutButton: {
      position: "absolute",
      bottom: 100,
      padding: 15,
      paddingHorizontal: 30,
      borderRadius: 50,
      backgroundColor: "#ff0800",
    },
    locationsPhotoUploadButtons: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    locationsPhotoUploadGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      justifyContent: "space-between",
    },
    locationsPhotoPreview: {
      width: 135,
      height: 165,
      borderRadius: 10,
    },
    modalContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(0, 0, 0, 0.3)",
    },
    modalView: {
      backgroundColor: theme.modalBoxColour,
      width: "85%",
      height: "50%",
      borderRadius: 25,
      paddingTop: 25,
    },
    modalViewLarge: {
      backgroundColor: theme.modalBoxColour,
      width: "85%",
      height: "70%",
      borderRadius: 25,
      paddingTop: 25,
    },

    // LOCATION SCREEN STYLES
    locationScreenInfoContainer: {
      backgroundColor: theme.createCardColour,
      borderRadius: 25,
      padding: 20,
      gap: 15,
      width: "80%",
      marginBottom: 25,
    },
    locationScreenInfoEdit: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    locationScreenInfoSave: {
      flexDirection: "column",
      justifyContent: "space-between",
      alignItems: "center",
    },
    locationScreenNotes: {
      backgroundColor: "white",
      borderRadius: 10,
      paddingLeft: 12,
      paddingRight: 12,
      paddingVertical: 15,
    },
    selectedPhotoModal: {
      width: "85%",
      height: "70%",
      borderRadius: 15,
      marginTop: 20,
    },
    selectedPhotoModalView: {
      width: "85%",
      height: "60%",
      borderRadius: 25,
      paddingTop: 25,
      backgroundColor: "white",
      alignItems: "center",
      justifyContent: "center",
    },
    selectedPhotoBack: {
      position: "absolute",
      top: 15,
      left: 15,
    },
    deletePhotoButton: {
      marginTop: 25,
      padding: 15,
      paddingHorizontal: 30,
      borderRadius: 50,
      backgroundColor: "#ff0800",
    },
    locationAddPhotosGrid: {
      width: "85%",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      justifyContent: "space-between",
    },
    locationAddPhotoButtons: {
      position: "absolute",
      flexDirection: "row",
      top: 75,
      gap: 20,
    },
    text: {
      color: theme.inputTextColour,
    },
    photoModalButtons: {
      backgroundColor: theme.buttonColour,
      padding: 10,
      paddingHorizontal: 15,
      borderRadius: 20,
    },
    // ENTRY PAGE
    journalOverviewContainer: {
      backgroundColor: theme.journalCard,
      borderRadius: 25,
      padding: 25,
      width: "85%",
    },
    entryButtonsIcon: {
      width: "70",
      height: "60",
    },
    //
    selectCategory: {
      color: theme.textColour,
      margin: 5,
      fontWeight: "600",
    },
    imageBackground: {
      position: "absolute",
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
      borderRadius: 10,
      objectFit: "cover",
    },
    editDate: {
      width: "80%",
      alignSelf: "center",
      backgroundColor: theme.createCardColour,
      borderRadius: 25,
      padding: 20
    },
    previewCoverImage: {
      backgroundColor: "white",
      alignSelf: "center",
      height: 170,
      width: 150,
      borderRadius: 10
    },

    // createUploadPreviewImage: {
    //   backgroundColor: "white",
    //   justifyContent: "center",
    //   alignItems: "center",
    //   height: 150,
    //   width: 130,
    //   borderRadius: 10,
    // },
  });

export default stylesheet;
