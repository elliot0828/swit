// import {
//   Gaegu_400Regular,
//   Gaegu_700Bold,
//   useFonts,
// } from "@expo-google-fonts/gaegu";
// import { MaterialIcons } from "@expo/vector-icons";
// import {
//   Dimensions,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   useColorScheme,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import Svg, { Circle, Path } from "react-native-svg";

// const { width } = Dimensions.get("window");

// export default function Start({ navigation }) {
//   const colorScheme = useColorScheme();
//   // const isDark = colorScheme === "dark";
//   const isDark = true;
//   const T = {
//     bg: isDark ? "#575757" : "#f8f8f5",
//     ink: isDark ? "#ffffff" : "#181811",
//     primary: "#f2f20d",
//     line: isDark ? "#34495e" : "#d1d5db",
//   };

//   const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });
//   if (!fontsLoaded) return null;

//   return (
//     <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
//       {/* 배경 노트 줄선 효과 */}
//       <View style={styles.lineOverlay}>
//         {[...Array(25)].map((_, i) => (
//           <View
//             key={i}
//             style={[styles.horizontalLine, { backgroundColor: T.line }]}
//           />
//         ))}
//       </View>

//       <View style={styles.content}>
//         <View style={styles.centerWrapper}>
//           {/* 다시 추가된 상단 타이틀 영역 */}
//           <View style={styles.topHeader}>
//             <View style={styles.subTitleContainer}>
//               <Text style={[styles.subTitleText, { color: T.ink }]}>
//                 Study With! 스윗!
//               </Text>
//             </View>
//             <View style={styles.titleContainer}>
//               <View
//                 style={[styles.highlighter, { backgroundColor: T.primary }]}
//               />
//               <Text style={[styles.titleText, { color: T.ink }]}>
//                 시작하기!
//               </Text>
//             </View>
//           </View>

//           {/* 상단 말풍선: 이메일 가입하기 */}
//           <TouchableOpacity
//             style={styles.bubbleButton}
//             activeOpacity={0.8}
//             onPress={() => navigation.navigate("Join")}
//           >
//             <View
//               style={[
//                 styles.handDrawnBorder,
//                 { backgroundColor: T.primary, borderColor: T.ink },
//               ]}
//             >
//               <Text style={[styles.bubbleText, { color: T.ink }]}>
//                 이메일로 가입하기
//               </Text>
//             </View>
//             <View
//               style={[
//                 styles.tailTop,
//                 {
//                   borderRightColor: T.ink,
//                   borderBottomColor: T.ink,
//                   backgroundColor: T.primary,
//                 },
//               ]}
//             />
//           </TouchableOpacity>

//           {/* 캐릭터 일러스트 (SVG) */}
//           <View style={styles.characterContainer}>
//             <Svg height="140" width="140" viewBox="0 0 100 100">
//               <Circle
//                 cx="50"
//                 cy="25"
//                 r="12"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Path
//                 d="M48,13 Q50,5 52,13"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Path
//                 d="M44,15 Q46,8 48,15"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Path
//                 d="M52,15 Q54,8 56,15"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Path
//                 d="M50,37 L50,70"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Path
//                 d="M50,45 L25,30"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Path
//                 d="M50,45 L75,60"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Path
//                 d="M50,70 L40,90"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Path
//                 d="M50,70 L60,90"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//               <Circle cx="46" cy="23" r="1" fill={T.ink} />
//               <Circle cx="54" cy="23" r="1" fill={T.ink} />
//               <Path
//                 d="M47,30 Q50,32 53,30"
//                 stroke={T.ink}
//                 strokeWidth="2"
//                 fill="none"
//               />
//             </Svg>
//             <MaterialIcons
//               name="edit"
//               size={20}
//               color={T.ink}
//               style={styles.editDoodle}
//             />
//           </View>

//           {/* 하단 말풍선: 로그인하기 */}
//           <TouchableOpacity
//             style={styles.bubbleButton}
//             activeOpacity={0.8}
//             onPress={() => navigation.navigate("Login")}
//           >
//             <View
//               style={[
//                 styles.tailBottom,
//                 {
//                   borderLeftColor: T.ink,
//                   borderTopColor: T.ink,
//                   backgroundColor: isDark ? "#333" : "#fff",
//                 },
//               ]}
//             />
//             <View
//               style={[
//                 styles.handDrawnBorder,
//                 {
//                   backgroundColor: isDark ? "#333" : "#fff",
//                   borderColor: T.ink,
//                 },
//               ]}
//             >
//               <Text
//                 style={[
//                   styles.bubbleText,
//                   { color: isDark ? "#fff" : T.ink, fontSize: 18 },
//                 ]}
//               >
//                 이미 계정이 있나요? 로그인!
//               </Text>
//             </View>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.footer}>
//           <Text style={[styles.footerText, { color: T.ink }]}>
//             "공부하러 온 거야? 대단한 인간."
//           </Text>
//         </View>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
//   horizontalLine: { height: 1, marginBottom: 32 },
//   content: { flex: 1, zIndex: 10 },
//   centerWrapper: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },

//   // 다시 추가된 헤더 스타일
//   topHeader: { alignItems: "center", marginBottom: 30 },
//   subTitleContainer: { marginBottom: -2, transform: [{ rotate: "-2deg" }] },
//   subTitleText: { fontSize: 22, fontFamily: "Gaegu_400Regular", opacity: 0.8 },
//   titleContainer: { position: "relative" },
//   titleText: { fontSize: 54, fontFamily: "Gaegu_700Bold" },
//   highlighter: {
//     position: "absolute",
//     bottom: 8,
//     left: -10,
//     right: -10,
//     height: 25,
//     opacity: 0.7,
//     transform: [{ rotate: "-1deg" }],
//   },

//   // 말풍선 스타일
//   bubbleButton: {
//     width: width * 0.75,
//     alignItems: "center",
//     position: "relative",
//   },
//   handDrawnBorder: {
//     width: "100%",
//     padding: 18,
//     borderWidth: 2,
//     borderTopLeftRadius: 40,
//     borderBottomRightRadius: 40,
//     borderTopRightRadius: 15,
//     borderBottomLeftRadius: 15,
//     justifyContent: "center",
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 2, height: 2 },
//     shadowOpacity: 1,
//     shadowRadius: 0,
//     elevation: 3,
//   },
//   bubbleText: { fontSize: 22, fontFamily: "Gaegu_700Bold" },

//   tailTop: {
//     position: "absolute",
//     bottom: -10,
//     left: "20%",
//     width: 18,
//     height: 18,
//     borderRightWidth: 2,
//     borderBottomWidth: 2,
//     transform: [{ rotate: "45deg" }],
//   },
//   tailBottom: {
//     position: "absolute",
//     top: -10,
//     right: "20%",
//     width: 18,
//     height: 18,
//     borderLeftWidth: 2,
//     borderTopWidth: 2,
//     transform: [{ rotate: "45deg" }],
//     zIndex: 11,
//   },

//   characterContainer: {
//     marginVertical: 15,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   editDoodle: {
//     position: "absolute",
//     top: 5,
//     right: -5,
//     transform: [{ rotate: "15deg" }],
//     opacity: 0.3,
//   },

//   doodleRow: { flexDirection: "row", gap: 15, marginTop: 30 },
//   footer: { paddingBottom: 25, alignItems: "center" },
//   footerText: {
//     fontSize: 14,
//     fontFamily: "Gaegu_400Regular",
//     fontStyle: "italic",
//     opacity: 0.5,
//   },
// });
import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { MaterialIcons } from "@expo/vector-icons";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme, // 🔥 추가
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";

const { width } = Dimensions.get("window");

export default function Start({ navigation }) {
  const colorScheme = useColorScheme(); // 🔥 시스템 테마 감지
  const isDark = colorScheme === "dark";

  // 🔥 GoalSetting 테마와 동일한 색상 체계 적용
  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a", // 스윗 옐로우
    line: isDark ? "#34495e" : "#d1e5f0",
    cardBg: isDark ? "#1e1e1e" : "#ffffff", // 로그인 버튼용 배경
  };

  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
      {/* 배경 노트 줄선 효과 */}
      <View style={styles.lineOverlay}>
        {[...Array(25)].map((_, i) => (
          <View
            key={i}
            style={[styles.horizontalLine, { backgroundColor: T.line }]}
          />
        ))}
      </View>

      <View style={styles.content}>
        <View style={styles.centerWrapper}>
          {/* 상단 타이틀 영역 */}
          <View style={styles.topHeader}>
            <View style={styles.subTitleContainer}>
              <Text style={[styles.subTitleText, { color: T.ink }]}>
                Study With! 스윗!
              </Text>
            </View>
            <View style={styles.titleContainer}>
              <View
                style={[styles.highlighter, { backgroundColor: T.primary }]}
              />
              <Text style={[styles.titleText, { color: T.ink }]}>
                시작하기!
              </Text>
            </View>
          </View>

          {/* 상단 말풍선: 이메일 가입하기 */}
          <TouchableOpacity
            style={styles.bubbleButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate("Join")}
          >
            <View
              style={[
                styles.handDrawnBorder,
                { backgroundColor: T.primary, borderColor: T.ink },
              ]}
            >
              <Text style={[styles.bubbleText, { color: "#1a1a1a" }]}>
                이메일로 가입하기
              </Text>
            </View>
            <View
              style={[
                styles.tailTop,
                {
                  borderRightColor: T.ink,
                  borderBottomColor: T.ink,
                  backgroundColor: T.primary,
                },
              ]}
            />
          </TouchableOpacity>

          {/* 캐릭터 일러스트 (SVG) */}
          <View style={styles.characterContainer}>
            <Svg height="140" width="140" viewBox="0 0 100 100">
              <Circle
                cx="50"
                cy="25"
                r="12"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Path
                d="M48,13 Q50,5 52,13"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Path
                d="M44,15 Q46,8 48,15"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Path
                d="M52,15 Q54,8 56,15"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Path
                d="M50,37 L50,70"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Path
                d="M50,45 L25,30"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Path
                d="M50,45 L75,60"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Path
                d="M50,70 L40,90"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Path
                d="M50,70 L60,90"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
              <Circle cx="46" cy="23" r="1" fill={T.ink} />
              <Circle cx="54" cy="23" r="1" fill={T.ink} />
              <Path
                d="M47,30 Q50,32 53,30"
                stroke={T.ink}
                strokeWidth="2"
                fill="none"
              />
            </Svg>
            <MaterialIcons
              name="edit"
              size={20}
              color={T.ink}
              style={styles.editDoodle}
            />
          </View>

          {/* 하단 말풍선: 로그인하기 */}
          <TouchableOpacity
            style={styles.bubbleButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate("Login")}
          >
            <View
              style={[
                styles.tailBottom,
                {
                  borderLeftColor: T.ink,
                  borderTopColor: T.ink,
                  backgroundColor: T.cardBg,
                },
              ]}
            />
            <View
              style={[
                styles.handDrawnBorder,
                {
                  backgroundColor: T.cardBg,
                  borderColor: T.ink,
                },
              ]}
            >
              <Text style={[styles.bubbleText, { color: T.ink, fontSize: 18 }]}>
                이미 계정이 있나요? 로그인!
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: T.ink }]}>
            "공부하러 온 거야? 대단한 인간."
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
  horizontalLine: { height: 1, marginBottom: 32 },
  content: { flex: 1, zIndex: 10 },
  centerWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  topHeader: { alignItems: "center", marginBottom: 30 },
  subTitleContainer: { marginBottom: -2, transform: [{ rotate: "-2deg" }] },
  subTitleText: { fontSize: 22, fontFamily: "Gaegu_400Regular", opacity: 0.8 },
  titleContainer: { position: "relative" },
  titleText: { fontSize: 54, fontFamily: "Gaegu_700Bold" },
  highlighter: {
    position: "absolute",
    bottom: 8,
    left: -10,
    right: -10,
    height: 25,
    opacity: 0.7,
    transform: [{ rotate: "-1deg" }],
  },
  bubbleButton: {
    width: width * 0.75,
    alignItems: "center",
    position: "relative",
  },
  handDrawnBorder: {
    width: "100%",
    padding: 18,
    borderWidth: 2,
    borderTopLeftRadius: 40,
    borderBottomRightRadius: 40,
    borderTopRightRadius: 15,
    borderBottomLeftRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.2,
    elevation: 3,
  },
  bubbleText: { fontSize: 22, fontFamily: "Gaegu_700Bold" },
  tailTop: {
    position: "absolute",
    bottom: -10,
    left: "20%",
    width: 18,
    height: 18,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: "45deg" }],
  },
  tailBottom: {
    position: "absolute",
    top: -10,
    right: "20%",
    width: 18,
    height: 18,
    borderLeftWidth: 2,
    borderTopWidth: 2,
    transform: [{ rotate: "45deg" }],
    zIndex: 11,
  },
  characterContainer: {
    marginVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  editDoodle: {
    position: "absolute",
    top: 5,
    right: -5,
    transform: [{ rotate: "15deg" }],
    opacity: 0.3,
  },
  footer: { paddingBottom: 25, alignItems: "center" },
  footerText: {
    fontSize: 14,
    fontFamily: "Gaegu_400Regular",
    fontStyle: "italic",
    opacity: 0.5,
  },
});
