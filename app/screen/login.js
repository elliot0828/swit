// import {
//   Gaegu_400Regular,
//   Gaegu_700Bold,
//   useFonts,
// } from "@expo-google-fonts/gaegu";
// import { useState } from "react";
// import {
//   ActivityIndicator,
//   Dimensions,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   useColorScheme,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// // Firebase 도구들
// import { signInWithEmailAndPassword } from "firebase/auth";
// import { collection, getDocs, query, where } from "firebase/firestore";
// import { auth, db } from "../firebaseConfig";

// const { width } = Dimensions.get("window");

// export default function Login({ navigation }) {
//   const [id, setId] = useState(""); // 사용자는 닉네임을 입력함
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   const [errorMsgs, setErrorMsgs] = useState({
//     id: "",
//     password: "",
//   });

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

//   const handleLogin = async () => {
//     let newErrors = { id: "", password: "" };
//     let isValid = true;

//     if (!id.trim()) {
//       newErrors.id = "← 누구신지?";
//       isValid = false;
//     }
//     if (!password.trim()) {
//       newErrors.password = "← 비번 써야지!";
//       isValid = false;
//     }

//     setErrorMsgs(newErrors);
//     if (!isValid) return;

//     setLoading(true);

//     try {
//       // 1. 입력받은 아이디(닉네임)로 Firestore에서 이메일 찾기
//       console.log("🔍 사용자 정보를 찾는 중...");
//       const usersRef = collection(db, "users");
//       const q = query(usersRef, where("nickname", "==", id));
//       const querySnapshot = await getDocs(q);

//       if (querySnapshot.empty) {
//         setErrorMsgs((prev) => ({ ...prev, id: "← 그런 사람 없는데?" }));
//         setLoading(false);
//         return;
//       }

//       // 2. 검색된 문서에서 이메일 추출
//       const userData = querySnapshot.docs[0].data();
//       const userEmail = userData.email;

//       // 3. 실제 로그인 시도 (추출한 이메일 사용)
//       console.log("🔑 로그인 시도 중...");
//       await signInWithEmailAndPassword(auth, userEmail, password);

//       console.log("✅ 로그인 성공!");
//       // App.js의 auth 리스너가 감지하여 자동으로 MainTabs로 이동합니다.
//     } catch (error) {
//       console.log("❌ 로그인 에러:", error.code);

//       if (error.code === "auth/invalid-credential") {
//         setErrorMsgs((prev) => ({ ...prev, password: "← 비번 틀린듯?" }));
//       } else if (error.code === "auth/too-many-requests") {
//         alert("너무 많이 틀렸어! 잠시 후에 다시 해.");
//       } else {
//         alert("로그인 실패: " + error.message);
//       }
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
//         <View style={styles.centerWrapper}>
//           <View style={styles.titleContainer}>
//             <View
//               style={[styles.highlighter, { backgroundColor: T.primary }]}
//             />
//             <Text style={[styles.titleText, { color: T.ink }]}>
//               다시 나타났군!
//             </Text>
//           </View>

//           <View style={styles.formContainer}>
//             {/* 아이디(닉네임) 입력 */}
//             <View style={styles.inputGroup}>
//               <Text style={[styles.label, { color: T.ink }]}>아이디</Text>
//               <View
//                 style={[
//                   styles.inputWrapper,
//                   { borderColor: errorMsgs.id ? T.error : T.ink },
//                 ]}
//               >
//                 <TextInput
//                   style={[styles.input, { color: T.ink }]}
//                   placeholder="너가 직접 정한 아이디!"
//                   placeholderTextColor={isDark ? "#666" : "#999"}
//                   value={id}
//                   onChangeText={(val) => {
//                     setId(val);
//                     if (errorMsgs.id) setErrorMsgs({ ...errorMsgs, id: "" });
//                   }}
//                   autoCapitalize="none"
//                   editable={!loading}
//                 />
//               </View>
//               {errorMsgs.id && (
//                 <Text style={[styles.errorDoodle, { color: T.error }]}>
//                   {errorMsgs.id}
//                 </Text>
//               )}
//             </View>

//             {/* 비밀번호 입력 */}
//             <View style={styles.inputGroup}>
//               <Text style={[styles.label, { color: T.ink }]}>비밀번호</Text>
//               <View
//                 style={[
//                   styles.inputWrapper,
//                   { borderColor: errorMsgs.password ? T.error : T.ink },
//                 ]}
//               >
//                 <TextInput
//                   style={[styles.input, { color: T.ink }]}
//                   placeholder="비밀이다..."
//                   placeholderTextColor={isDark ? "#666" : "#999"}
//                   secureTextEntry
//                   value={password}
//                   onChangeText={(val) => {
//                     setPassword(val);
//                     if (errorMsgs.password)
//                       setErrorMsgs({ ...errorMsgs, password: "" });
//                   }}
//                   editable={!loading}
//                 />
//               </View>
//               {errorMsgs.password && (
//                 <Text style={[styles.errorDoodle, { color: T.error }]}>
//                   {errorMsgs.password}
//                 </Text>
//               )}
//             </View>

//             {/* 로그인 버튼 */}
//             <TouchableOpacity
//               style={styles.loginButton}
//               activeOpacity={0.8}
//               onPress={handleLogin}
//               disabled={loading}
//             >
//               <View
//                 style={[
//                   styles.loginButtonBg,
//                   { backgroundColor: T.primary, borderColor: T.ink },
//                 ]}
//               />
//               {loading ? (
//                 <ActivityIndicator color={T.ink} />
//               ) : (
//                 <Text style={[styles.loginButtonText, { color: T.ink }]}>
//                   로그인!
//                 </Text>
//               )}
//             </TouchableOpacity>
//           </View>

//           <View style={styles.footerStickyRow}>
//             <TouchableOpacity
//               onPress={() => navigation.navigate("FindPwd")}
//               style={[
//                 styles.stickyNote,
//                 styles.stickyLeft,
//                 { backgroundColor: T.sticky, borderColor: T.ink },
//               ]}
//             >
//               <Text style={[styles.stickyText, { color: T.ink }]}>
//                 비번 까먹었냐?{"\n"}으휴...
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={[
//                 styles.stickyNote,
//                 styles.stickyRight,
//                 { backgroundColor: T.sticky, borderColor: T.ink },
//               ]}
//               onPress={() => navigation.navigate("Join")}
//             >
//               <Text style={[styles.stickyText, { color: T.ink }]}>
//                 처음이면{"\n"}가입이나 해
//               </Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         <TouchableOpacity
//           style={styles.backButton}
//           onPress={() => navigation.navigate("Start")}
//         >
//           <Text style={[styles.backText, { color: T.ink }]}>그냥 돌아갈래</Text>
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// }

// // ... styles 부분은 기존과 동일함 (생략 가능하지만 가독성을 위해 유지)
// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
//   horizontalLine: { height: 1, marginBottom: 40, width: "100%" },
//   content: { flex: 1, paddingHorizontal: 35 },
//   centerWrapper: { flex: 1, justifyContent: "center", width: "100%" },
//   titleContainer: { alignSelf: "center", marginBottom: 40 },
//   titleText: {
//     fontSize: 42,
//     fontFamily: "Gaegu_700Bold",
//     transform: [{ rotate: "-1deg" }],
//   },
//   highlighter: {
//     position: "absolute",
//     bottom: 5,
//     left: -10,
//     right: -10,
//     height: 25,
//     opacity: 0.8,
//     transform: [{ rotate: "-1.5deg" }],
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
//   loginButton: {
//     height: 65,
//     marginTop: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   loginButtonBg: {
//     ...StyleSheet.absoluteFillObject,
//     borderWidth: 3,
//     borderRadius: 8,
//     shadowColor: "#000",
//     shadowOffset: { width: 3, height: 3 },
//     shadowOpacity: 1,
//     shadowRadius: 0,
//     elevation: 5,
//   },
//   loginButtonText: { fontSize: 28, fontFamily: "Gaegu_700Bold" },
//   footerStickyRow: {
//     flexDirection: "row",
//     justifyContent: "center",
//     gap: 20,
//     marginTop: 50,
//   },
//   stickyNote: {
//     width: 130,
//     height: 90,
//     borderWidth: 2,
//     padding: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   stickyLeft: { transform: [{ rotate: "-3deg" }], borderRadius: 5 },
//   stickyRight: { transform: [{ rotate: "2deg" }], borderRadius: 5 },
//   stickyText: {
//     fontSize: 18,
//     fontFamily: "Gaegu_700Bold",
//     textAlign: "center",
//   },
//   backButton: { alignSelf: "center", marginBottom: 30, padding: 10 },
//   backText: {
//     fontSize: 18,
//     fontFamily: "Gaegu_400Regular",
//     opacity: 0.5,
//     textDecorationLine: "underline",
//   },
// });
import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme, // 🔥 추가
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Firebase 도구들
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

export default function Login({ navigation }) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [errorMsgs, setErrorMsgs] = useState({
    id: "",
    password: "",
  });

  const colorScheme = useColorScheme(); // 🔥 시스템 테마 감지
  const isDark = colorScheme === "dark";

  // 🔥 다른 화면들과 통일된 테마 객체
  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a", // 스윗 옐로우로 통일
    line: isDark ? "#34495e" : "#d1e5f0",
    sticky: isDark ? "#fff9c4" : "#fff9c4",
    error: isDark ? "#ff6b6b" : "#ff4d4d",
    inputBg: isDark ? "#1e1e1e" : "#ffffff", // 입력창 배경색
  };

  const handleLogin = async () => {
    let newErrors = { id: "", password: "" };
    let isValid = true;

    if (!id.trim()) {
      newErrors.id = "← 누구신지?";
      isValid = false;
    }
    if (!password.trim()) {
      newErrors.password = "← 비번 써야지!";
      isValid = false;
    }

    setErrorMsgs(newErrors);
    if (!isValid) return;

    setLoading(true);

    try {
      console.log("🔍 사용자 정보를 찾는 중...");
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("nickname", "==", id));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setErrorMsgs((prev) => ({ ...prev, id: "← 그런 사람 없는데?" }));
        setLoading(false);
        return;
      }

      const userData = querySnapshot.docs[0].data();
      const userEmail = userData.email;

      console.log("🔑 로그인 시도 중...");
      await signInWithEmailAndPassword(auth, userEmail, password);

      console.log("✅ 로그인 성공!");
    } catch (error) {
      console.log("❌ 로그인 에러:", error.code);

      if (error.code === "auth/invalid-credential") {
        setErrorMsgs((prev) => ({ ...prev, password: "← 비번 틀린듯?" }));
      } else if (error.code === "auth/too-many-requests") {
        alert("너무 많이 틀렸어! 잠시 후에 다시 해.");
      } else {
        alert("로그인 실패: " + error.message);
      }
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
        <View style={styles.centerWrapper}>
          <View style={styles.titleContainer}>
            <View
              style={[styles.highlighter, { backgroundColor: T.primary }]}
            />
            <Text style={[styles.titleText, { color: T.ink }]}>
              다시 나타났군!
            </Text>
          </View>

          <View style={styles.formContainer}>
            {/* 아이디(닉네임) 입력 */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: T.ink }]}>아이디</Text>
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
                  placeholder="너가 직접 정한 아이디!"
                  placeholderTextColor={isDark ? "#666" : "#999"}
                  value={id}
                  onChangeText={(val) => {
                    setId(val);
                    if (errorMsgs.id) setErrorMsgs({ ...errorMsgs, id: "" });
                  }}
                  autoCapitalize="none"
                  editable={!loading}
                />
              </View>
              {errorMsgs.id && (
                <Text style={[styles.errorDoodle, { color: T.error }]}>
                  {errorMsgs.id}
                </Text>
              )}
            </View>

            {/* 비밀번호 입력 */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: T.ink }]}>비밀번호</Text>
              <View
                style={[
                  styles.inputWrapper,
                  {
                    borderColor: errorMsgs.password ? T.error : T.ink,
                    backgroundColor: T.inputBg,
                  },
                ]}
              >
                <TextInput
                  style={[styles.input, { color: T.ink }]}
                  placeholder="비밀이다..."
                  placeholderTextColor={isDark ? "#666" : "#999"}
                  secureTextEntry
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (errorMsgs.password)
                      setErrorMsgs({ ...errorMsgs, password: "" });
                  }}
                  editable={!loading}
                />
              </View>
              {errorMsgs.password && (
                <Text style={[styles.errorDoodle, { color: T.error }]}>
                  {errorMsgs.password}
                </Text>
              )}
            </View>

            {/* 로그인 버튼 */}
            <TouchableOpacity
              style={styles.loginButton}
              activeOpacity={0.8}
              onPress={handleLogin}
              disabled={loading}
            >
              <View
                style={[
                  styles.loginButtonBg,
                  { backgroundColor: T.primary, borderColor: T.ink },
                ]}
              />
              {loading ? (
                <ActivityIndicator color="#1a1a1a" />
              ) : (
                <Text style={[styles.loginButtonText, { color: "#1a1a1a" }]}>
                  로그인!
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footerStickyRow}>
            <TouchableOpacity
              onPress={() => navigation.navigate("FindPwd")}
              style={[
                styles.stickyNote,
                styles.stickyLeft,
                { backgroundColor: T.sticky, borderColor: T.ink },
              ]}
            >
              <Text style={[styles.stickyText, { color: "#1a1a1a" }]}>
                비번 까먹었냐?{"\n"}으휴...
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.stickyNote,
                styles.stickyRight,
                { backgroundColor: T.sticky, borderColor: T.ink },
              ]}
              onPress={() => navigation.navigate("Join")}
            >
              <Text style={[styles.stickyText, { color: "#1a1a1a" }]}>
                처음이면{"\n"}가입이나 해
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate("Start")}
        >
          <Text style={[styles.backText, { color: T.ink }]}>그냥 돌아갈래</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
  horizontalLine: { height: 1, marginBottom: 40, width: "100%" },
  content: { flex: 1, paddingHorizontal: 35 },
  centerWrapper: { flex: 1, justifyContent: "center", width: "100%" },
  titleContainer: { alignSelf: "center", marginBottom: 40 },
  titleText: {
    fontSize: 42,
    fontFamily: "Gaegu_700Bold",
    transform: [{ rotate: "-1deg" }],
  },
  highlighter: {
    position: "absolute",
    bottom: 5,
    left: -10,
    right: -10,
    height: 25,
    opacity: 0.8,
    transform: [{ rotate: "-1.5deg" }],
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
  loginButton: {
    height: 65,
    marginTop: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  loginButtonBg: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 3,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.2, // 다크모드 대응을 위해 살짝 조절
    elevation: 5,
  },
  loginButtonText: { fontSize: 28, fontFamily: "Gaegu_700Bold" },
  footerStickyRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginTop: 50,
  },
  stickyNote: {
    width: 130,
    height: 90,
    borderWidth: 2,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
  },
  stickyLeft: { transform: [{ rotate: "-3deg" }], borderRadius: 5 },
  stickyRight: { transform: [{ rotate: "2deg" }], borderRadius: 5 },
  stickyText: {
    fontSize: 18,
    fontFamily: "Gaegu_700Bold",
    textAlign: "center",
  },
  backButton: { alignSelf: "center", marginBottom: 30, padding: 10 },
  backText: {
    fontSize: 18,
    fontFamily: "Gaegu_400Regular",
    opacity: 0.5,
    textDecorationLine: "underline",
  },
});
