// import {
//   Gaegu_400Regular,
//   Gaegu_700Bold,
//   useFonts,
// } from "@expo-google-fonts/gaegu";
// import { useState } from "react";
// import {
//   ActivityIndicator,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   useColorScheme,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// // Firebase 도구들
// import { createUserWithEmailAndPassword } from "firebase/auth";
// import {
//   collection,
//   doc,
//   getDocs,
//   query,
//   setDoc,
//   where,
// } from "firebase/firestore";
// import { auth, db } from "../firebaseConfig";

// export default function Join({ navigation }) {
//   const [email, setEmail] = useState("");
//   const [id, setId] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   const [errorMsgs, setErrorMsgs] = useState({
//     email: "",
//     id: "",
//     password: "",
//   });

//   const colorScheme = useColorScheme();
//   const isDark = colorScheme === "dark";

//   const T = {
//     bg: isDark ? "#121212" : "#fdfdfb",
//     ink: isDark ? "#ffffff" : "#1a1a1a",
//     primary: "#f2f20d",
//     line: isDark ? "#34495e" : "#e2e8f0",
//     sticky: "#fff176",
//     error: "#ff4d4d",
//   };

//   const handleSignUp = async () => {
//     // 1. 기본 유효성 검사 (입력값 형식 체크)
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     const idRegex = /^[a-zA-Z0-9-_]+$/;

//     let newErrors = { email: "", id: "", password: "" };
//     let isValid = true;

//     if (!email.trim()) {
//       newErrors.email = "← 이거 안 썼어!";
//       isValid = false;
//     } else if (!emailRegex.test(email)) {
//       newErrors.email = "← 이메일 맞아?";
//       isValid = false;
//     }

//     if (!id.trim()) {
//       newErrors.id = "← 아이디가 없어?";
//       isValid = false;
//     } else if (!idRegex.test(id)) {
//       newErrors.id = "← 영어,숫자,-,_ 만!";
//       isValid = false;
//     }

//     if (!password.trim()) {
//       newErrors.password = "← 비밀번호 써야지!";
//       isValid = false;
//     } else if (password.length < 6) {
//       newErrors.password = "← 6자 이상 써줘!";
//       isValid = false;
//     }

//     setErrorMsgs(newErrors);
//     if (!isValid) return;

//     setLoading(true);

//     try {
//       // 2. [아이디 중복 확인] Firestore에서 닉네임 조회
//       console.log("🔍 아이디 중복 확인 중...");
//       const usersRef = collection(db, "users");
//       const q = query(usersRef, where("nickname", "==", id));
//       const querySnapshot = await getDocs(q);

//       if (!querySnapshot.empty) {
//         setErrorMsgs((prev) => ({ ...prev, id: "← 이미 누가 쓰고 있어!" }));
//         setLoading(false);
//         return;
//       }

//       // 3. [이메일 가입 및 중복 확인] Firebase Auth 계정 생성
//       console.log("🚀 계정 생성 시도...");
//       const userCredential = await createUserWithEmailAndPassword(
//         auth,
//         email,
//         password,
//       );
//       const user = userCredential.user;

//       // 4. [Firestore 저장] 최종 프로필 생성 (기본 설정값 포함)
//       console.log("📝 프로필 저장 중...");
//       await setDoc(doc(db, "users", user.uid), {
//         uid: user.uid,
//         email: email,
//         nickname: id,
//         statusMsg: "", // 기본 상태메시지 빈 값
//         isShareTodo: false, // 기본 공유 여부 false
//         createdAt: new Date().toISOString(),
//       });

//       console.log("🎉 가입 성공!");
//       // 가입 성공 후 메인이나 시작 화면으로 이동 로직이 필요할 수 있습니다.
//     } catch (error) {
//       console.log("❌ 가입 에러:", error.code);

//       // [이메일 중복 에러] 처리
//       if (error.code === "auth/email-already-in-use") {
//         setErrorMsgs((prev) => ({ ...prev, email: "← 이미 가입된 메일이야." }));
//       } else if (error.code === "auth/invalid-email") {
//         setErrorMsgs((prev) => ({ ...prev, email: "← 이메일 주소가 이상해." }));
//       } else {
//         alert("문제가 생겼어: " + error.message);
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
//               나를 등록할 시간!
//             </Text>
//           </View>

//           <View style={styles.formContainer}>
//             {/* 이메일 섹션 */}
//             <View style={styles.inputGroup}>
//               <Text style={[styles.label, { color: T.ink }]}>이메일</Text>
//               <TextInput
//                 style={[
//                   styles.input,
//                   {
//                     borderColor: errorMsgs.email ? T.error : T.ink,
//                     color: T.ink,
//                   },
//                 ]}
//                 placeholder="비번 잊으면 필요해!"
//                 placeholderTextColor={isDark ? "#666" : "#aaa"}
//                 value={email}
//                 onChangeText={(val) => {
//                   setEmail(val);
//                   if (errorMsgs.email)
//                     setErrorMsgs({ ...errorMsgs, email: "" });
//                 }}
//                 keyboardType="email-address"
//                 autoCapitalize="none"
//                 editable={!loading}
//               />
//               {errorMsgs.email && (
//                 <Text style={[styles.errorDoodle, { color: T.error }]}>
//                   {errorMsgs.email}
//                 </Text>
//               )}
//             </View>

//             {/* 아이디 섹션 */}
//             <View style={styles.inputGroup}>
//               <Text style={[styles.label, { color: T.ink }]}>아이디</Text>
//               <TextInput
//                 style={[
//                   styles.input,
//                   { borderColor: errorMsgs.id ? T.error : T.ink, color: T.ink },
//                 ]}
//                 placeholder="멋진 아이디를 지어줘!"
//                 placeholderTextColor={isDark ? "#666" : "#aaa"}
//                 value={id}
//                 onChangeText={(val) => {
//                   setId(val);
//                   if (errorMsgs.id) setErrorMsgs({ ...errorMsgs, id: "" });
//                 }}
//                 autoCapitalize="none"
//                 editable={!loading}
//               />
//               {errorMsgs.id && (
//                 <Text style={[styles.errorDoodle, { color: T.error }]}>
//                   {errorMsgs.id}
//                 </Text>
//               )}
//             </View>

//             {/* 비밀번호 섹션 */}
//             <View style={styles.inputGroup}>
//               <Text style={[styles.label, { color: T.ink }]}>비밀번호</Text>
//               <TextInput
//                 style={[
//                   styles.input,
//                   {
//                     borderColor: errorMsgs.password ? T.error : T.ink,
//                     color: T.ink,
//                   },
//                 ]}
//                 placeholder="비밀이다!"
//                 placeholderTextColor={isDark ? "#666" : "#aaa"}
//                 secureTextEntry
//                 value={password}
//                 onChangeText={(val) => {
//                   setPassword(val);
//                   if (errorMsgs.password)
//                     setErrorMsgs({ ...errorMsgs, password: "" });
//                 }}
//                 editable={!loading}
//               />
//               {errorMsgs.password && (
//                 <Text style={[styles.errorDoodle, { color: T.error }]}>
//                   {errorMsgs.password}
//                 </Text>
//               )}
//             </View>
//           </View>

//           <View style={styles.stickyNoteContainer}>
//             <View
//               style={[
//                 styles.stickyNote,
//                 { backgroundColor: T.sticky, borderColor: T.ink },
//               ]}
//             >
//               <View style={styles.tape} />
//               <Text style={[styles.stickyTitle, { color: T.ink }]}>
//                 이걸 잊으면{"\n"}오늘의 나는 바보.
//               </Text>
//             </View>
//           </View>

//           <TouchableOpacity
//             style={[styles.nextButton, loading && { opacity: 0.7 }]}
//             activeOpacity={0.8}
//             onPress={handleSignUp}
//             disabled={loading}
//           >
//             <View
//               style={[styles.nextButtonBg, { backgroundColor: T.primary }]}
//             />
//             <View style={[styles.nextButtonBorder, { borderColor: T.ink }]} />
//             {loading ? (
//               <ActivityIndicator color={T.ink} />
//             ) : (
//               <Text style={[styles.nextButtonText, { color: T.ink }]}>
//                 시작하기!
//               </Text>
//             )}
//           </TouchableOpacity>
//         </View>

//         <TouchableOpacity
//           style={styles.backToStartButton}
//           onPress={() => navigation.navigate("Start")}
//         >
//           <View>
//             <Text style={[styles.backToStartText, { color: T.ink }]}>
//               처음으로 돌아가기
//             </Text>
//             <View style={[styles.underline, { backgroundColor: T.ink }]} />
//           </View>
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 40 },
//   horizontalLine: { height: 1, marginBottom: 35, width: "100%" },
//   content: { flex: 1, paddingHorizontal: 35, zIndex: 10 },
//   centerWrapper: { flex: 1, justifyContent: "center", alignItems: "stretch" },
//   titleContainer: { alignSelf: "center", marginBottom: 30 },
//   titleText: { fontSize: 36, fontFamily: "Gaegu_700Bold", textAlign: "center" },
//   highlighter: {
//     position: "absolute",
//     bottom: 2,
//     left: -5,
//     right: -5,
//     height: 20,
//     opacity: 0.6,
//   },
//   formContainer: { gap: 15 },
//   inputGroup: { gap: 8, position: "relative" },
//   label: { fontSize: 22, fontFamily: "Gaegu_700Bold", marginLeft: 5 },
//   input: {
//     borderWidth: 2.5,
//     borderRadius: 10,
//     backgroundColor: "#fff",
//     paddingHorizontal: 15,
//     paddingVertical: 12,
//     fontSize: 20,
//     fontFamily: "Gaegu_400Regular",
//   },
//   errorDoodle: {
//     position: "absolute",
//     right: 10,
//     top: 40,
//     fontFamily: "Gaegu_700Bold",
//     fontSize: 16,
//     transform: [{ rotate: "5deg" }],
//   },
//   stickyNoteContainer: { alignItems: "center", marginVertical: 25 },
//   stickyNote: {
//     width: 200,
//     height: 100,
//     borderWidth: 2,
//     padding: 15,
//     paddingTop: 25,
//     alignItems: "center",
//     justifyContent: "center",
//     transform: [{ rotate: "2deg" }],
//     borderBottomRightRadius: 30,
//   },
//   tape: {
//     position: "absolute",
//     top: -10,
//     width: 60,
//     height: 18,
//     backgroundColor: "rgba(255,255,255,0.8)",
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.1)",
//   },
//   stickyTitle: {
//     textAlign: "center",
//     fontSize: 24,
//     fontFamily: "Gaegu_700Bold",
//   },
//   nextButton: {
//     height: 60,
//     justifyContent: "center",
//     alignItems: "center",
//     marginTop: 10,
//   },
//   nextButtonBg: {
//     position: "absolute",
//     width: "100%",
//     height: "100%",
//     transform: [{ rotate: "1deg" }],
//     borderRadius: 5,
//   },
//   nextButtonBorder: {
//     ...StyleSheet.absoluteFillObject,
//     borderWidth: 2,
//     borderRadius: 5,
//     transform: [{ rotate: "-0.5deg" }],
//   },
//   nextButtonText: { fontSize: 24, fontFamily: "Gaegu_700Bold" },
//   backToStartButton: {
//     alignSelf: "center",
//     marginTop: 10,
//     marginBottom: 20,
//     paddingVertical: 10,
//   },
//   backToStartText: {
//     fontSize: 18,
//     fontFamily: "Gaegu_400Regular",
//     opacity: 0.5,
//   },
//   underline: { height: 1.5, marginTop: -2, opacity: 0.5, width: "100%" },
// });
import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme, // 🔥 추가
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Firebase 도구들
import { createUserWithEmailAndPassword } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

export default function Join({ navigation }) {
  const [email, setEmail] = useState("");
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [errorMsgs, setErrorMsgs] = useState({
    email: "",
    id: "",
    password: "",
  });

  const colorScheme = useColorScheme(); // 🔥 시스템 테마 감지
  const isDark = colorScheme === "dark";

  // 🔥 이전 화면들과 통일된 테마 객체
  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a", // 스윗 옐로우
    line: isDark ? "#34495e" : "#d1e5f0",
    sticky: isDark ? "#fff176" : "#fff176", // 포스트잇 색상 다크모드 대응
    error: isDark ? "#ff6b6b" : "#ff4d4d",
    inputBg: isDark ? "#1e1e1e" : "#ffffff", // 입력창 배경색
  };

  const handleSignUp = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const idRegex = /^[a-zA-Z0-9-_]+$/;

    let newErrors = { email: "", id: "", password: "" };
    let isValid = true;

    if (!email.trim()) {
      newErrors.email = "← 이거 안 썼어!";
      isValid = false;
    } else if (!emailRegex.test(email)) {
      newErrors.email = "← 이메일 맞아?";
      isValid = false;
    }

    if (!id.trim()) {
      newErrors.id = "← 아이디가 없어?";
      isValid = false;
    } else if (!idRegex.test(id)) {
      newErrors.id = "← 영어,숫자,-,_ 만!";
      isValid = false;
    }

    if (!password.trim()) {
      newErrors.password = "← 비밀번호 써야지!";
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = "← 6자 이상 써줘!";
      isValid = false;
    }

    setErrorMsgs(newErrors);
    if (!isValid) return;

    setLoading(true);

    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("nickname", "==", id));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        setErrorMsgs((prev) => ({ ...prev, id: "← 이미 누가 쓰고 있어!" }));
        setLoading(false);
        return;
      }

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: email,
        nickname: id,
        statusMsg: "",
        isShareTodo: false,
        createdAt: new Date().toISOString(),
      });

      console.log("🎉 가입 성공!");
      // 가입 성공 후 로직 (예: navigation.replace('Main'))
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        setErrorMsgs((prev) => ({ ...prev, email: "← 이미 가입된 메일이야." }));
      } else if (error.code === "auth/invalid-email") {
        setErrorMsgs((prev) => ({ ...prev, email: "← 이메일 주소가 이상해." }));
      } else {
        alert("문제가 생겼어: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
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
              나를 등록할 시간!
            </Text>
          </View>

          <View style={styles.formContainer}>
            {/* 이메일 섹션 */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: T.ink }]}>이메일</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: errorMsgs.email ? T.error : T.ink,
                    color: T.ink,
                    backgroundColor: T.inputBg,
                  },
                ]}
                placeholder="비번 잊으면 필요해!"
                placeholderTextColor={isDark ? "#666" : "#aaa"}
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  if (errorMsgs.email)
                    setErrorMsgs({ ...errorMsgs, email: "" });
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
              {errorMsgs.email && (
                <Text style={[styles.errorDoodle, { color: T.error }]}>
                  {errorMsgs.email}
                </Text>
              )}
            </View>

            {/* 아이디 섹션 */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: T.ink }]}>아이디</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: errorMsgs.id ? T.error : T.ink,
                    color: T.ink,
                    backgroundColor: T.inputBg,
                  },
                ]}
                placeholder="멋진 아이디를 지어줘!"
                placeholderTextColor={isDark ? "#666" : "#aaa"}
                value={id}
                onChangeText={(val) => {
                  setId(val);
                  if (errorMsgs.id) setErrorMsgs({ ...errorMsgs, id: "" });
                }}
                autoCapitalize="none"
                editable={!loading}
              />
              {errorMsgs.id && (
                <Text style={[styles.errorDoodle, { color: T.error }]}>
                  {errorMsgs.id}
                </Text>
              )}
            </View>

            {/* 비밀번호 섹션 */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: T.ink }]}>비밀번호</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: errorMsgs.password ? T.error : T.ink,
                    color: T.ink,
                    backgroundColor: T.inputBg,
                  },
                ]}
                placeholder="비밀이다!"
                placeholderTextColor={isDark ? "#666" : "#aaa"}
                secureTextEntry
                value={password}
                onChangeText={(val) => {
                  setPassword(val);
                  if (errorMsgs.password)
                    setErrorMsgs({ ...errorMsgs, password: "" });
                }}
                editable={!loading}
              />
              {errorMsgs.password && (
                <Text style={[styles.errorDoodle, { color: T.error }]}>
                  {errorMsgs.password}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.stickyNoteContainer}>
            <View
              style={[
                styles.stickyNote,
                { backgroundColor: T.sticky, borderColor: T.ink },
              ]}
            >
              <View style={styles.tape} />
              <Text style={[styles.stickyTitle, { color: "#1a1a1a" }]}>
                이걸 잊으면{"\n"}오늘의 나는 바보.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.nextButton, loading && { opacity: 0.7 }]}
            activeOpacity={0.8}
            onPress={handleSignUp}
            disabled={loading}
          >
            <View
              style={[styles.nextButtonBg, { backgroundColor: T.primary }]}
            />
            <View style={[styles.nextButtonBorder, { borderColor: T.ink }]} />
            {loading ? (
              <ActivityIndicator color="#1a1a1a" />
            ) : (
              <Text style={[styles.nextButtonText, { color: "#1a1a1a" }]}>
                시작하기!
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.backToStartButton}
          onPress={() => navigation.navigate("Start")}
        >
          <View>
            <Text style={[styles.backToStartText, { color: T.ink }]}>
              처음으로 돌아가기
            </Text>
            <View style={[styles.underline, { backgroundColor: T.ink }]} />
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 40 },
  horizontalLine: { height: 1, marginBottom: 35, width: "100%" },
  content: { flex: 1, paddingHorizontal: 35, zIndex: 10 },
  centerWrapper: { flex: 1, justifyContent: "center", alignItems: "stretch" },
  titleContainer: { alignSelf: "center", marginBottom: 30 },
  titleText: { fontSize: 36, fontFamily: "Gaegu_700Bold", textAlign: "center" },
  highlighter: {
    position: "absolute",
    bottom: 2,
    left: -5,
    right: -5,
    height: 20,
    opacity: 0.6,
  },
  formContainer: { gap: 15 },
  inputGroup: { gap: 8, position: "relative" },
  label: { fontSize: 22, fontFamily: "Gaegu_700Bold", marginLeft: 5 },
  input: {
    borderWidth: 2.5,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 20,
    fontFamily: "Gaegu_400Regular",
  },
  errorDoodle: {
    position: "absolute",
    right: 10,
    top: 40,
    fontFamily: "Gaegu_700Bold",
    fontSize: 16,
    transform: [{ rotate: "5deg" }],
  },
  stickyNoteContainer: { alignItems: "center", marginVertical: 25 },
  stickyNote: {
    width: 200,
    height: 100,
    borderWidth: 2,
    padding: 15,
    paddingTop: 25,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "2deg" }],
    borderBottomRightRadius: 30,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.2,
  },
  tape: {
    position: "absolute",
    top: -10,
    width: 60,
    height: 18,
    backgroundColor: "rgba(255,255,255,0.6)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  stickyTitle: {
    textAlign: "center",
    fontSize: 24,
    fontFamily: "Gaegu_700Bold",
  },
  nextButton: {
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  nextButtonBg: {
    position: "absolute",
    width: "100%",
    height: "100%",
    transform: [{ rotate: "1deg" }],
    borderRadius: 5,
  },
  nextButtonBorder: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2,
    borderRadius: 5,
    transform: [{ rotate: "-0.5deg" }],
  },
  nextButtonText: { fontSize: 24, fontFamily: "Gaegu_700Bold" },
  backToStartButton: {
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 20,
    paddingVertical: 10,
  },
  backToStartText: {
    fontSize: 18,
    fontFamily: "Gaegu_400Regular",
    opacity: 0.5,
  },
  underline: { height: 1.5, marginTop: -2, opacity: 0.5, width: "100%" },
});
