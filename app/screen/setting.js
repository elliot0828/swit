import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react"; // useEffect 추가
import {
  Alert,
  Dimensions,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

// Firebase 설정
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore"; // Firestore 리스너 추가
import { auth, db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

export default function Setting({ navigation }) {
  const [user, setUser] = useState(null);
  const isDark = useColorScheme() === "dark";
  //const isDark = true;
  // 🔥 Firebase에서 불러올 목표 상태
  const [userGoal, setUserGoal] = useState({
    destination: "로딩 중...",
    hours: 0,
    minutes: 0,
  });

  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });

  // 1. Firebase 데이터 실시간 구독 (onSnapshot)
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);

        // 유저 문서의 'goal' 필드 감시
        const userRef = doc(db, "users", currentUser.uid);
        const unsubscribeGoal = onSnapshot(userRef, (snap) => {
          if (snap.exists() && snap.data().goal) {
            const data = snap.data().goal;
            setUserGoal({
              destination: data.destination || "목적지 미설정",
              hours: data.hours || 0,
              minutes: data.minutes || 0,
            });
          }
        });

        return () => unsubscribeGoal(); // 언마운트 시 리스너 해제
      }
    });

    return () => unsubscribeAuth();
  }, []);

  if (!fontsLoaded) return null;

  // 로그아웃 로직
  const handleLogout = () => {
    Alert.alert("로그아웃", "정말 로그아웃 하시겠습니까?", [
      { text: "취소", style: "cancel" },
      {
        text: "확인",
        onPress: async () => {
          try {
            await signOut(auth);
          } catch (error) {
            Alert.alert("에러", "로그아웃 실패: " + error.message);
          }
        },
        style: "destructive",
      },
    ]);
  };

  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a",
    line: isDark ? "#34495e" : "#d1e5f0",
    red: "#ff5c5c",
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
        <View style={styles.lineOverlay}>
          {[...Array(35)].map((_, i) => (
            <View
              key={i}
              style={[styles.horizontalLine, { backgroundColor: T.line }]}
            />
          ))}
        </View>

        <View style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: T.ink }]}>설정</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.profileIconBox,
              {
                borderColor: T.ink,
                backgroundColor: isDark ? "#3e3e3e" : "#fff",
              },
            ]}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back-ios-new" size={32} color={T.ink} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <SectionHeader
            title="목표 설정 수정"
            icon="edit"
            color={T.primary}
            ink={T.ink}
          />
          <View
            style={[
              styles.sketchBorder,
              { borderColor: T.ink, backgroundColor: isDark ? "#333" : "#fff" },
            ]}
          >
            <View style={styles.goalRow}>
              <View>
                <Text style={[styles.goalLabel, { color: T.ink }]}>
                  나의 일일 학습 목표
                </Text>
                {/* 🔥 Firebase 시간 반영 */}
                <Text
                  style={[styles.goalValue, { color: T.ink, marginBottom: 10 }]}
                >
                  {userGoal.hours}시간{" "}
                  {userGoal.minutes < 10
                    ? `0${userGoal.minutes}`
                    : userGoal.minutes}
                  분
                </Text>

                <Text style={[styles.goalLabel, { color: T.ink }]}>
                  나의 목표
                </Text>
                {/* 🔥 Firebase 목적지 반영 */}
                <Text style={[styles.goalValue, { color: T.ink }]}>
                  {userGoal.destination}
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.editBtn,
                  { backgroundColor: T.primary, borderColor: T.ink },
                ]}
                onPress={() => {
                  navigation.navigate("GoalSetting");
                }}
              >
                <MaterialIcons name="edit" size={24} color="#000" />
              </TouchableOpacity>
            </View>
          </View>

          <SectionHeader
            title="기타 정보"
            icon="menu-book"
            color={T.primary}
            ink={T.ink}
          />
          <View style={styles.gap15}>
            <MenuButton
              icon="logout"
              title="로그아웃"
              ink={T.red}
              isDark={isDark}
              hideArrow
              onPress={handleLogout}
            />
            {/* <MenuButton
              icon="contact-mail"
              title="개발자에게 연락하기"
              ink={T.ink}
              isDark={isDark}
              isExternal
              onPress={() => Linking.openURL("mailto: rlaquddbs2413@gmail.com")}
            /> */}
            <MenuButton
              icon="policy"
              title="개인정보 처리방침"
              ink={T.ink}
              isDark={isDark}
              isExternal
              onPress={() =>
                Linking.openURL("https://privacyofswit.netlify.app")
              }
            />
          </View>

          <Text style={[styles.versionText, { color: T.ink }]}>
            v 1.0.0 — (2026.02.08)
          </Text>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const SectionHeader = ({ title, icon, color, ink }) => (
  <View style={styles.sectionHeader}>
    <View style={[styles.iconBg, { backgroundColor: color }]}>
      <MaterialIcons name={icon} size={20} color="#000" />
    </View>
    <Text style={[styles.sectionTitle, { color: ink }]}>{title}</Text>
  </View>
);

const MenuButton = ({
  icon,
  title,
  ink,
  isDark,
  hasToggle,
  primary,
  hideArrow,
  isExternal,
  onPress,
}) => (
  <TouchableOpacity
    style={[
      styles.sketchBorder,
      {
        borderColor: ink,
        backgroundColor: isDark ? "#333" : "#fff",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      },
    ]}
    onPress={onPress}
  >
    <View style={styles.row}>
      <MaterialIcons name={icon} size={28} color={ink} />
      <Text style={[styles.menuText, { color: ink }]}>{title}</Text>
    </View>
    {hasToggle ? (
      <View
        style={[
          styles.toggleBase,
          { backgroundColor: primary, borderColor: ink },
        ]}
      >
        <View style={[styles.toggleCircle, { backgroundColor: "#000" }]} />
      </View>
    ) : hideArrow ? null : (
      <MaterialIcons
        name={isExternal ? "open-in-new" : "chevron-right"}
        size={24}
        color={ink}
      />
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
  horizontalLine: { height: 1, marginBottom: 31, width: "100%" },
  scrollContent: { paddingHorizontal: 25, paddingBottom: 20, paddingTop: 10 },
  header: {
    paddingHorizontal: 25,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 10,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 45,
    fontFamily: "Gaegu_700Bold",
    textDecorationLine: "underline",
    textDecorationColor: "#FDE047",
  },
  profileIconBox: {
    padding: 7,
    borderWidth: 2,
    transform: [{ rotate: "-3deg" }],
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    marginTop: 10,
  },
  iconBg: {
    padding: 4,
    borderRadius: 4,
    marginRight: 10,
    transform: [{ rotate: "3deg" }],
  },
  sectionTitle: { fontSize: 22, fontFamily: "Gaegu_700Bold" },
  sketchBorder: {
    borderWidth: 2.5,
    padding: 18,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
    marginBottom: 10,
  },
  goalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  goalLabel: { fontSize: 16, fontFamily: "Gaegu_400Regular" },
  goalValue: { fontSize: 32, fontFamily: "Gaegu_700Bold" },
  editBtn: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  menuText: { fontSize: 20, fontFamily: "Gaegu_400Regular" },
  gap15: { gap: 8 },
  versionText: {
    textAlign: "center",
    marginTop: 40,
    fontFamily: "Gaegu_400Regular",
    opacity: 0.5,
  },
});
