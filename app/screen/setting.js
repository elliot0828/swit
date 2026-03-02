import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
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

// 🔥 Firebase 관련: EmailAuthProvider, reauthenticateWithCredential 추가
import {
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signOut,
} from "firebase/auth";
import { deleteDoc, doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

export default function Setting({ navigation }) {
  const [user, setUser] = useState(null);
  const isDark = useColorScheme() === "dark";
  const [userGoal, setUserGoal] = useState({
    destination: "로딩 중...",
    hours: 0,
    minutes: 0,
  });

  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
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
        return () => unsubscribeGoal();
      }
    });
    return () => unsubscribeAuth();
  }, []);

  // --- [계정 삭제 로직] ---
  const handleDeleteAccount = () => {
    Alert.alert(
      "⚠ 계정 삭제",
      "정말 탈퇴할 거야? 모든 데이터가 즉시 삭제되며 복구할 수 없어!",
      [
        { text: "취소", style: "cancel" },
        {
          text: "탈퇴하기",
          style: "destructive",
          onPress: () => {
            // 바로 비밀번호 확인 절차로 진입
            confirmPasswordAndDelete();
          },
        },
      ],
    );
  };

  const confirmPasswordAndDelete = () => {
    // 💡 안드로이드/iOS 범용성을 위해 Alert.prompt를 사용합니다.
    // 만약 안드로이드에서 prompt가 지원되지 않는다면 커스텀 Modal UI가 필요합니다.
    Alert.prompt(
      "본인 확인",
      "보안을 위해 비밀번호를 한 번 더 입력해줘!",
      [
        { text: "취소", style: "cancel" },
        {
          text: "확인",
          onPress: async (password) => {
            if (!password) {
              Alert.alert("알림", "비밀번호를 입력해야 진행할 수 있어!");
              return;
            }
            executeFinalDelete(password);
          },
        },
      ],
      "secure-text",
    );
  };

  const executeFinalDelete = async (password) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      // 1. 재인증 (입력받은 비밀번호로 '방금 로그인한 상태' 만들기)
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        password,
      );
      await reauthenticateWithCredential(currentUser, credential);

      // 2. Firestore 데이터 삭제
      await deleteDoc(doc(db, "users", currentUser.uid));

      // 3. Auth 계정 삭제
      await deleteUser(currentUser);

      Alert.alert("탈퇴 성공", "너의 앞길을 항상 응원할게!");
    } catch (error) {
      console.log("계정 삭제 에러:", error.code);

      if (error.code === "auth/wrong-password") {
        Alert.alert("에러", "비밀번호가 틀렸어. 다시 확인해줘!");
      } else {
        Alert.alert(
          "에러",
          "탈퇴 처리 중 문제가 생겼어. 잠시 후 다시 시도해줘.",
        );
      }
    }
  };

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
      },
    ]);
  };

  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a",
    line: isDark ? "#34495e" : "#d1e5f0",
    red: "#ff5c5c",
    gray: "#888",
  };

  if (!fontsLoaded) return null;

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
          <Text style={[styles.headerTitle, { color: T.ink }]}>설정</Text>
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
                <Text style={[styles.goalValue, { color: T.ink }]}>
                  {userGoal.destination}
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.editBtn,
                  { backgroundColor: T.primary, borderColor: T.ink },
                ]}
                onPress={() => navigation.navigate("GoalSetting")}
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
              ink={T.ink}
              isDark={isDark}
              onPress={handleLogout}
            />
            <MenuButton
              icon="policy"
              title="지원 URL"
              ink={T.ink}
              isDark={isDark}
              isExternal
              onPress={() =>
                Linking.openURL("https://officialswit.netlify.app/")
              }
            />
            <MenuButton
              icon="policy"
              title="개인정보 처리방침"
              ink={T.ink}
              isDark={isDark}
              isExternal
              onPress={() =>
                Linking.openURL("https://officialswit.netlify.app/privacy.html")
              }
            />
            <MenuButton
              icon="person-remove"
              title="계정 삭제(탈퇴)"
              ink={T.red}
              isDark={isDark}
              hideArrow
              onPress={handleDeleteAccount}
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
    {!hideArrow && (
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
