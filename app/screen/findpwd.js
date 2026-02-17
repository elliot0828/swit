// import {
//   Gaegu_400Regular,
//   Gaegu_700Bold,
//   useFonts,
// } from "@expo-google-fonts/gaegu";
// import { MaterialIcons } from "@expo/vector-icons";
// import { useState } from "react";
// import {
//   ActivityIndicator,
//   Alert, // alert 대신 Alert 사용 추천
//   Dimensions,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   useColorScheme,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// // 🔥 Firebase 관련
// import { sendPasswordResetEmail } from "firebase/auth";
// import { collection, getDocs, query, where } from "firebase/firestore";
// import { auth, db } from "../firebaseConfig";

// const { width } = Dimensions.get("window");

// export default function FindPwd({ navigation }) {
//   const [id, setId] = useState(""); // 닉네임
//   const [email, setEmail] = useState(""); // 이메일
//   const [loading, setLoading] = useState(false);
//   const [errorMsgs, setErrorMsgs] = useState({ id: "", email: "" });

//   const colorScheme = useColorScheme();
//   const isDark = colorScheme === "dark";

//   const T = {
//     bg: isDark ? "#121212" : "#fdfdfb",
//     ink: isDark ? "#ffffff" : "#1a1a1a",
//     primary: "#fdfd3e",
//     line: isDark ? "#34495e" : "#e5e7eb",
//     sticky: "#fff9c4",
//     error: "#ff4d4d",
//   };

//   // 🔥 비밀번호 재설정 로직
//   const handleResetPassword = async () => {
//     let newErrors = { id: "", email: "" };
//     let isValid = true;

//     if (!id.trim()) {
//       newErrors.id = "← 누구셔?";
//       isValid = false;
//     }
//     if (!email.trim()) {
//       newErrors.email = "← 주소 써야지!";
//       isValid = false;
//     }

//     setErrorMsgs(newErrors);
//     if (!isValid) return;

//     setLoading(true);

//     try {
//       // 1. Firestore에서 닉네임(nickname)과 이메일(email)이 매칭되는 사용자가 있는지 확인
//       const usersRef = collection(db, "users");
//       const q = query(
//         usersRef,
//         where("nickname", "==", id.trim()),
//         where("email", "==", email.trim()),
//       );

//       const querySnapshot = await getDocs(q);

//       if (querySnapshot.empty) {
//         Alert.alert(
//           "찾을 수 없음",
//           "아이디나 이메일이 틀린 것 같은데? 다시 확인해봐!",
//         );
//         setLoading(false);
//         return;
//       }

//       // 2. Firebase Authentication 비밀번호 재설정 이메일 전송
//       await sendPasswordResetEmail(auth, email.trim());

//       Alert.alert(
//         "전송 완료!",
//         "이메일 보냈어! 받은 편지함 확인해보고 비밀번호 바꿔봐.",
//         [{ text: "확인", onPress: () => navigation.goBack() }],
//       );
//     } catch (error) {
//       console.error("❌ 비밀번호 재설정 에러:", error.code);

//       let message = "문제가 생겼어. 다시 시도해줘.";
//       if (error.code === "auth/invalid-email")
//         message = "이메일 형식이 이상해!";
//       if (error.code === "auth/user-not-found")
//         message = "가입되지 않은 이메일이야.";

//       Alert.alert("오류", message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });
//   if (!fontsLoaded) return null;

//   return (
//     <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
//       <View style={styles.lineOverlay}>
//         {[...Array(30)].map((_, i) => (
//           <View
//             key={i}
//             style={[styles.horizontalLine, { backgroundColor: T.line }]}
//           />
//         ))}
//       </View>

//       <View style={styles.content}>
//         <TouchableOpacity
//           style={styles.backIconButton}
//           onPress={() => navigation.goBack()}
//         >
//           <MaterialIcons name="arrow-back" size={32} color={T.ink} />
//         </TouchableOpacity>

//         <View style={styles.centerWrapper}>
//           <View style={styles.titleContainer}>
//             <View
//               style={[styles.highlighter, { backgroundColor: T.primary }]}
//             />
//             <Text style={[styles.titleText, { color: T.ink }]}>
//               비밀번호 찾기
//             </Text>
//           </View>

//           <View style={styles.formContainer}>
//             <View style={styles.inputGroup}>
//               <Text style={[styles.label, { color: T.ink }]}>
//                 아이디(닉네임)
//               </Text>
//               <View
//                 style={[
//                   styles.inputWrapper,
//                   { borderColor: errorMsgs.id ? T.error : T.ink },
//                 ]}
//               >
//                 <TextInput
//                   style={[styles.input, { color: T.ink }]}
//                   placeholder="가입할 때 닉네임!"
//                   placeholderTextColor={isDark ? "#666" : "#999"}
//                   value={id}
//                   onChangeText={(val) => {
//                     setId(val);
//                     if (errorMsgs.id) setErrorMsgs({ ...errorMsgs, id: "" });
//                   }}
//                   autoCapitalize="none"
//                 />
//               </View>
//               {errorMsgs.id && (
//                 <Text style={[styles.errorDoodle, { color: T.error }]}>
//                   {errorMsgs.id}
//                 </Text>
//               )}
//             </View>

//             <View style={styles.inputGroup}>
//               <Text style={[styles.label, { color: T.ink }]}>이메일 주소</Text>
//               <View
//                 style={[
//                   styles.inputWrapper,
//                   { borderColor: errorMsgs.email ? T.error : T.ink },
//                 ]}
//               >
//                 <TextInput
//                   style={[styles.input, { color: T.ink }]}
//                   placeholder="wimpy@kid.com"
//                   placeholderTextColor={isDark ? "#666" : "#999"}
//                   keyboardType="email-address"
//                   value={email}
//                   onChangeText={(val) => {
//                     setEmail(val);
//                     if (errorMsgs.email)
//                       setErrorMsgs({ ...errorMsgs, email: "" });
//                   }}
//                   autoCapitalize="none"
//                 />
//               </View>
//               {errorMsgs.email && (
//                 <Text style={[styles.errorDoodle, { color: T.error }]}>
//                   {errorMsgs.email}
//                 </Text>
//               )}
//             </View>

//             <Text style={[styles.infoText, { color: T.ink }]}>
//               아이디랑 이메일 맞으면{"\n"}거기로 비밀번호 바꿀 수 있는 링크
//               보내줄게!
//             </Text>

//             <TouchableOpacity
//               style={styles.actionButton}
//               activeOpacity={0.8}
//               onPress={handleResetPassword}
//               disabled={loading}
//             >
//               <View
//                 style={[
//                   styles.buttonBg,
//                   { backgroundColor: T.primary, borderColor: T.ink },
//                 ]}
//               />
//               {loading ? (
//                 <ActivityIndicator color={T.ink} />
//               ) : (
//                 <Text style={[styles.buttonText, { color: T.ink }]}>
//                   비밀번호 보내줘!
//                 </Text>
//               )}
//             </TouchableOpacity>
//           </View>

//           <View style={styles.footerStickyRow}>
//             <View
//               style={[
//                 styles.stickyNote,
//                 { backgroundColor: T.sticky, borderColor: T.ink },
//               ]}
//             >
//               <Text style={[styles.stickyText, { color: T.ink }]}>
//                 앞으론 좀{"\n"}적어놔라...
//               </Text>
//               <View style={styles.tape} />
//             </View>
//           </View>
//         </View>
//       </View>
//     </SafeAreaView>
//   );
// }

// // ... styles는 제공해주신 것과 동일하게 유지 ...
// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
//   horizontalLine: { height: 1, marginBottom: 40, width: "100%" },
//   content: { flex: 1, paddingHorizontal: 35 },
//   backIconButton: { marginTop: 10, alignSelf: "flex-start" },
//   centerWrapper: { flex: 1, justifyContent: "center", width: "100%" },
//   titleContainer: { alignSelf: "flex-start", marginBottom: 40, marginLeft: 5 },
//   titleText: {
//     fontSize: 38,
//     fontFamily: "Gaegu_700Bold",
//     transform: [{ rotate: "-1deg" }],
//   },
//   highlighter: {
//     position: "absolute",
//     bottom: 5,
//     left: -5,
//     right: -5,
//     height: 25,
//     opacity: 0.8,
//     transform: [{ rotate: "-1deg" }],
//   },
//   formContainer: { gap: 20, width: "100%" },
//   inputGroup: { gap: 8, position: "relative" },
//   label: { fontSize: 22, fontFamily: "Gaegu_700Bold", marginLeft: 5 },
//   inputWrapper: {
//     borderWidth: 2.5,
//     borderRadius: 10,
//     paddingHorizontal: 15,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//   },
//   input: { fontSize: 20, fontFamily: "Gaegu_400Regular" },
//   errorDoodle: {
//     position: "absolute",
//     right: 5,
//     top: 45,
//     fontFamily: "Gaegu_700Bold",
//     fontSize: 16,
//     transform: [{ rotate: "8deg" }],
//     zIndex: 20,
//   },
//   infoText: {
//     fontFamily: "Gaegu_400Regular",
//     fontSize: 18,
//     fontStyle: "italic",
//     lineHeight: 24,
//     marginVertical: 10,
//   },
//   actionButton: {
//     height: 65,
//     marginTop: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   buttonBg: {
//     ...StyleSheet.absoluteFillObject,
//     borderWidth: 3,
//     borderRadius: 8,
//     shadowColor: "#000",
//     shadowOffset: { width: 3, height: 3 },
//     shadowOpacity: 1,
//     shadowRadius: 0,
//     elevation: 5,
//     borderBottomRightRadius: 20,
//     borderTopLeftRadius: 15,
//   },
//   buttonText: { fontSize: 26, fontFamily: "Gaegu_700Bold" },
//   footerStickyRow: { alignItems: "flex-end", marginTop: 50 },
//   stickyNote: {
//     width: 140,
//     height: 100,
//     borderWidth: 2,
//     padding: 10,
//     justifyContent: "center",
//     alignItems: "center",
//     transform: [{ rotate: "4deg" }],
//     borderRadius: 2,
//   },
//   stickyText: {
//     fontSize: 20,
//     fontFamily: "Gaegu_700Bold",
//     textAlign: "center",
//   },
//   tape: {
//     position: "absolute",
//     top: -8,
//     width: 40,
//     height: 15,
//     backgroundColor: "rgba(255,255,255,0.6)",
//     transform: [{ rotate: "-2deg" }],
//   },
// });
import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme, // 🔥 추가
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// 🔥 Firebase 관련
import { sendPasswordResetEmail } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

export default function FindPwd({ navigation }) {
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsgs, setErrorMsgs] = useState({ id: "", email: "" });

  const colorScheme = useColorScheme(); // 🔥 시스템 테마 감지
  const isDark = colorScheme === "dark";

  // 🔥 다른 화면들과 통일된 테마 객체
  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a", // 스윗 옐로우
    line: isDark ? "#34495e" : "#d1e5f0",
    sticky: isDark ? "#fff9c4" : "#fff9c4",
    error: isDark ? "#ff6b6b" : "#ff4d4d",
    inputBg: isDark ? "#1e1e1e" : "#ffffff", // 입력창 배경색
  };

  const handleResetPassword = async () => {
    let newErrors = { id: "", email: "" };
    let isValid = true;

    if (!id.trim()) {
      newErrors.id = "← 누구셔?";
      isValid = false;
    }
    if (!email.trim()) {
      newErrors.email = "← 주소 써야지!";
      isValid = false;
    }

    setErrorMsgs(newErrors);
    if (!isValid) return;

    setLoading(true);

    try {
      const usersRef = collection(db, "users");
      const q = query(
        usersRef,
        where("nickname", "==", id.trim()),
        where("email", "==", email.trim()),
      );

      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        Alert.alert(
          "찾을 수 없음",
          "아이디나 이메일이 틀린 것 같은데? 다시 확인해봐!",
        );
        setLoading(false);
        return;
      }

      await sendPasswordResetEmail(auth, email.trim());

      Alert.alert(
        "전송 완료!",
        "이메일 보냈어! 받은 편지함 확인해보고 비밀번호 바꿔봐.",
        [{ text: "확인", onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      console.error("❌ 비밀번호 재설정 에러:", error.code);

      let message = "문제가 생겼어. 다시 시도해줘.";
      if (error.code === "auth/invalid-email")
        message = "이메일 형식이 이상해!";
      if (error.code === "auth/user-not-found")
        message = "가입되지 않은 이메일이야.";

      Alert.alert("오류", message);
    } finally {
      setLoading(false);
    }
  };

  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
      {/* 배경 노트 줄선 효과 */}
      <View style={styles.lineOverlay}>
        {[...Array(30)].map((_, i) => (
          <View
            key={i}
            style={[styles.horizontalLine, { backgroundColor: T.line }]}
          />
        ))}
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={styles.backIconButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={32} color={T.ink} />
        </TouchableOpacity>

        <View style={styles.centerWrapper}>
          <View style={styles.titleContainer}>
            <View
              style={[styles.highlighter, { backgroundColor: T.primary }]}
            />
            <Text style={[styles.titleText, { color: T.ink }]}>
              비밀번호 찾기
            </Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: T.ink }]}>
                아이디(닉네임)
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  {
                    borderColor: errorMsgs.id ? T.error : T.ink,
                    backgroundColor: T.inputBg,
                  },
                ]}
              >
                <TextInput
                  style={[styles.input, { color: T.ink }]}
                  placeholder="가입할 때 닉네임!"
                  placeholderTextColor={isDark ? "#666" : "#999"}
                  value={id}
                  onChangeText={(val) => {
                    setId(val);
                    if (errorMsgs.id) setErrorMsgs({ ...errorMsgs, id: "" });
                  }}
                  autoCapitalize="none"
                />
              </View>
              {errorMsgs.id && (
                <Text style={[styles.errorDoodle, { color: T.error }]}>
                  {errorMsgs.id}
                </Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: T.ink }]}>이메일 주소</Text>
              <View
                style={[
                  styles.inputWrapper,
                  {
                    borderColor: errorMsgs.email ? T.error : T.ink,
                    backgroundColor: T.inputBg,
                  },
                ]}
              >
                <TextInput
                  style={[styles.input, { color: T.ink }]}
                  placeholder="wimpy@kid.com"
                  placeholderTextColor={isDark ? "#666" : "#999"}
                  keyboardType="email-address"
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    if (errorMsgs.email)
                      setErrorMsgs({ ...errorMsgs, email: "" });
                  }}
                  autoCapitalize="none"
                />
              </View>
              {errorMsgs.email && (
                <Text style={[styles.errorDoodle, { color: T.error }]}>
                  {errorMsgs.email}
                </Text>
              )}
            </View>

            <Text style={[styles.infoText, { color: T.ink }]}>
              아이디랑 이메일 맞으면{"\n"}거기로 비밀번호 바꿀 수 있는 링크
              보내줄게!
            </Text>

            <TouchableOpacity
              style={styles.actionButton}
              activeOpacity={0.8}
              onPress={handleResetPassword}
              disabled={loading}
            >
              <View
                style={[
                  styles.buttonBg,
                  { backgroundColor: T.primary, borderColor: T.ink },
                ]}
              />
              {loading ? (
                <ActivityIndicator color="#1a1a1a" />
              ) : (
                <Text style={[styles.buttonText, { color: "#1a1a1a" }]}>
                  비밀번호 보내줘!
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footerStickyRow}>
            <View
              style={[
                styles.stickyNote,
                { backgroundColor: T.sticky, borderColor: T.ink },
              ]}
            >
              <Text style={[styles.stickyText, { color: "#1a1a1a" }]}>
                앞으론 좀{"\n"}적어놔라...
              </Text>
              <View style={styles.tape} />
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
  horizontalLine: { height: 1, marginBottom: 40, width: "100%" },
  content: { flex: 1, paddingHorizontal: 35 },
  backIconButton: { marginTop: 10, alignSelf: "flex-start", zIndex: 20 },
  centerWrapper: { flex: 1, justifyContent: "center", width: "100%" },
  titleContainer: { alignSelf: "flex-start", marginBottom: 40, marginLeft: 5 },
  titleText: {
    fontSize: 38,
    fontFamily: "Gaegu_700Bold",
    transform: [{ rotate: "-1deg" }],
  },
  highlighter: {
    position: "absolute",
    bottom: 5,
    left: -5,
    right: -5,
    height: 25,
    opacity: 0.8,
    transform: [{ rotate: "-1deg" }],
  },
  formContainer: { gap: 20, width: "100%" },
  inputGroup: { gap: 8, position: "relative" },
  label: { fontSize: 22, fontFamily: "Gaegu_700Bold", marginLeft: 5 },
  inputWrapper: {
    borderWidth: 2.5,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  input: { fontSize: 20, fontFamily: "Gaegu_400Regular" },
  errorDoodle: {
    position: "absolute",
    right: 5,
    top: 45,
    fontFamily: "Gaegu_700Bold",
    fontSize: 16,
    transform: [{ rotate: "8deg" }],
    zIndex: 20,
  },
  infoText: {
    fontFamily: "Gaegu_400Regular",
    fontSize: 18,
    fontStyle: "italic",
    lineHeight: 24,
    marginVertical: 10,
    opacity: 0.8,
  },
  actionButton: {
    height: 65,
    marginTop: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonBg: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 3,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.2,
    elevation: 5,
    borderBottomRightRadius: 20,
    borderTopLeftRadius: 15,
  },
  buttonText: { fontSize: 26, fontFamily: "Gaegu_700Bold" },
  footerStickyRow: { alignItems: "flex-end", marginTop: 50 },
  stickyNote: {
    width: 140,
    height: 100,
    borderWidth: 2,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "4deg" }],
    borderRadius: 2,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
  },
  stickyText: {
    fontSize: 20,
    fontFamily: "Gaegu_700Bold",
    textAlign: "center",
  },
  tape: {
    position: "absolute",
    top: -8,
    width: 40,
    height: 15,
    backgroundColor: "rgba(255,255,255,0.4)",
    transform: [{ rotate: "-2deg" }],
  },
});
