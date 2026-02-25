import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { MaterialIcons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

// 🔥 navigation 리셋 에러 해결을 위한 CommonActions 추가
import { CommonActions } from "@react-navigation/native";

// Firebase 설정
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

export default function GoalSetting({ navigation, route }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // 어디서 왔는지 확인
  const fromSetting = route.params?.fromSetting;

  const [destination, setDestination] = useState("");
  const [goalHours, setGoalHours] = useState(8);
  const [goalMinutes, setGoalMinutes] = useState(0);

  const [hourInput, setHourInput] = useState("8");
  const [minInput, setMinInput] = useState("00");
  const [loading, setLoading] = useState(false);
  const [nickname, setNickname] = useState("");
  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });

  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a",
    line: isDark ? "#34495e" : "#d1e5f0",
    cardBg: isDark ? "#1e1e1e" : "#ffffff",
    paper: isDark ? "#2c2c2c" : "#ffffff",
  };

  useEffect(() => {
    const fetchGoalData = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            setNickname(data.nickname || "나 자신");
            if (data.goal) {
              setDestination(data.goal.destination || "");
              setGoalHours(data.goal.hours || 0);
              setGoalMinutes(data.goal.minutes || 0);
              setHourInput((data.goal.hours || 0).toString());
              setMinInput(
                (data.goal.minutes || 0) < 10
                  ? `0${data.goal.minutes}`
                  : (data.goal.minutes || 0).toString(),
              );
            }
          }
        } catch (error) {
          console.error("데이터 불러오기 실패:", error);
        }
      }
    };
    fetchGoalData();
  }, []);

  if (!fontsLoaded) return null;

  const handleSaveGoal = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert("알림", "로그인이 필요합니다.");
      return;
    }

    if (!destination.trim()) {
      Alert.alert("알림", "목표를 입력해주세요!");
      return;
    }

    setLoading(true);
    try {
      const userDoc = doc(db, "users", user.uid);
      await setDoc(
        userDoc,
        {
          goal: {
            destination: destination,
            hours: goalHours,
            minutes: goalMinutes,
            updatedAt: new Date().toISOString(),
          },
        },
        { merge: true },
      );

      Alert.alert("저장 완료", "목표가 엄숙히 선언되었습니다!", [
        {
          text: "확인",
          onPress: () => {
            if (fromSetting) {
              // 1. 설정창에서 온 경우: 이전 화면인 Setting으로 복귀
              navigation.navigate("Setting");
            } else {
              // 2. 가입 후 처음 온 경우: 🔥 CommonActions로 전체 스택 리셋 후 MainTabs로 이동
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: "MainTabs" }],
                }),
              );
            }
          },
        },
      ]);
    } catch (error) {
      Alert.alert("오류", "저장에 실패했습니다: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleHourChange = (text) => {
    const numeric = text.replace(/[^0-9]/g, "");
    setHourInput(numeric);
    if (numeric !== "") {
      const num = parseInt(numeric);
      if (num <= 24) setGoalHours(num);
    } else {
      setGoalHours(0);
    }
  };

  const handleMinChange = (text) => {
    const numeric = text.replace(/[^0-9]/g, "");
    setMinInput(numeric);
    if (numeric !== "") {
      const num = parseInt(numeric);
      if (num < 60) setGoalMinutes(num);
    } else {
      setGoalMinutes(0);
    }
  };

  const handleInputBlur = () => {
    let h = parseInt(hourInput) || 0;
    let m = parseInt(minInput) || 0;
    if (h > 24) h = 24;
    if (m > 59) m = 59;
    setGoalHours(h);
    setGoalMinutes(m);
    setHourInput(h.toString());
    setMinInput(m < 10 ? `0${m}` : m.toString());
  };

  const handleSliderChange = (val) => {
    setGoalHours(val);
    setHourInput(val.toString());
  };

  return (
    <SafeAreaProvider>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
          <View style={styles.lineOverlay} pointerEvents="none">
            {[...Array(35)].map((_, i) => (
              <View
                key={i}
                style={[styles.horizontalLine, { backgroundColor: T.line }]}
              />
            ))}
          </View>

          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <MaterialIcons
                name="arrow-back-ios-new"
                size={24}
                color={T.ink}
              />
            </TouchableOpacity>
            <View style={styles.headerTitleWrapper}>
              <Text style={[styles.headerTitle, { color: T.ink }]}>
                나의 목표 선언
              </Text>
              <View
                style={[
                  styles.titleHighlighter,
                  { backgroundColor: T.primary },
                ]}
              />
            </View>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.sectionMainTitle, { color: T.ink }]}>
              나의 목표는?
            </Text>

            <View style={styles.destinationContainer}>
              <View style={styles.buildingWrapper}>
                <View
                  style={[
                    styles.pillar,
                    { borderColor: T.ink, backgroundColor: T.cardBg },
                  ]}
                />
                <View
                  style={[
                    styles.inputCard,
                    { borderColor: T.ink, backgroundColor: T.cardBg },
                  ]}
                >
                  <TextInput
                    style={[styles.destInput, { color: T.ink }]}
                    placeholder="너의 목표를 자유롭게 적어봐!"
                    placeholderTextColor={isDark ? "#555" : "#aaa"}
                    value={destination}
                    onChangeText={setDestination}
                  />
                </View>
                <View
                  style={[
                    styles.pillar,
                    { borderColor: T.ink, backgroundColor: T.cardBg },
                  ]}
                />
              </View>
              <View style={[styles.groundLine, { backgroundColor: T.ink }]} />
            </View>

            <View style={styles.sectionHeader}>
              <MaterialIcons name="schedule" size={28} color={T.ink} />
              <Text style={[styles.sectionTitle, { color: T.ink }]}>
                하루 공부 목표 시간
              </Text>
            </View>

            <View
              style={[
                styles.sketchCard,
                { borderColor: T.ink, backgroundColor: T.cardBg },
              ]}
            >
              <View style={styles.timeDisplay}>
                <TextInput
                  style={[styles.timeInput, { color: T.ink }]}
                  keyboardType="number-pad"
                  value={hourInput}
                  onChangeText={handleHourChange}
                  onBlur={handleInputBlur}
                  maxLength={2}
                />
                <Text style={[styles.timeUnit, { color: T.ink }]}>시간</Text>
                <TextInput
                  style={[styles.timeInput, { color: T.ink }]}
                  keyboardType="number-pad"
                  value={minInput}
                  onChangeText={handleMinChange}
                  onBlur={handleInputBlur}
                  maxLength={2}
                />
                <Text style={[styles.timeUnit, { color: T.ink }]}>분</Text>
              </View>
              <Slider
                style={{ width: "100%", height: 40 }}
                minimumValue={0}
                maximumValue={24}
                step={1}
                value={goalHours}
                onValueChange={handleSliderChange}
                minimumTrackTintColor={T.ink}
                maximumTrackTintColor={isDark ? "#444" : "#ccc"}
                thumbTintColor={T.primary}
              />
            </View>

            <View style={styles.sectionHeader}>
              <MaterialIcons name="history-edu" size={28} color={T.ink} />
              <Text style={[styles.sectionTitle, { color: T.ink }]}>
                나의 다짐 선언
              </Text>
            </View>

            <View
              style={[
                styles.declarationCard,
                { backgroundColor: T.paper, borderColor: T.ink },
              ]}
            >
              <Text style={[styles.declMainTitle, { color: T.ink }]}>
                선 언 문
              </Text>
              <Text style={[styles.declBody, { color: T.ink }]}>
                본인은{" "}
                <Text style={styles.declHighlight}>
                  {destination || "[목표]"}
                </Text>
                을(를) 향해{"\n"}
                매일{" "}
                <Text style={styles.declHighlight}>
                  {goalHours}시간 {goalMinutes}분
                </Text>
                을{"\n"}
                채우며 끝까지 노력할 것을{"\n"}엄숙히 선언합니다.
              </Text>
              <View style={styles.declFooter}>
                <Text style={[styles.declDate, { color: T.ink }]}>
                  {new Date().toLocaleDateString("ko-KR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
                <View style={styles.signRow}>
                  <Text style={[styles.declSign, { color: T.ink }]}>
                    선언인: {nickname || "나 자신"}
                  </Text>
                  <View
                    style={[
                      styles.stamp,
                      { borderColor: isDark ? "#ff6b6b" : "#991b1b" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.stampText,
                        { color: isDark ? "#ff6b6b" : "#991b1b" },
                      ]}
                    >
                      레츠고고씽
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={{ height: 120 }} />
          </ScrollView>

          <View
            style={[
              styles.bottomFixed,
              {
                backgroundColor: isDark
                  ? "rgba(18, 18, 18, 0.9)"
                  : "rgba(253, 253, 251, 0.9)",
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.goBtn,
                {
                  backgroundColor: T.primary,
                  borderColor: T.ink,
                  opacity: loading ? 0.7 : 1,
                },
              ]}
              onPress={handleSaveGoal}
              disabled={loading}
            >
              <Text style={[styles.goBtnText, { color: "#1a1a1a" }]}>
                {loading ? "저장 중..." : "저장하기"}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
  horizontalLine: { height: 1, marginBottom: 31, width: "100%" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitleWrapper: { position: "relative" },
  headerTitle: { fontSize: 20, fontFamily: "Gaegu_700Bold", zIndex: 1 },
  titleHighlighter: {
    position: "absolute",
    bottom: 0,
    left: -5,
    right: -5,
    height: 12,
    opacity: 0.6,
  },
  scrollContent: { paddingHorizontal: 25, paddingTop: 20 },
  sectionMainTitle: {
    fontSize: 24,
    fontFamily: "Gaegu_700Bold",
    textAlign: "center",
    marginBottom: 30,
  },
  destinationContainer: { alignItems: "center", marginBottom: 40 },
  buildingWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 15,
    width: "100%",
    justifyContent: "center",
  },
  pillar: { width: 40, height: 80, borderWidth: 2, borderRadius: 5 },
  inputCard: {
    width: width * 0.5,
    height: 50,
    borderWidth: 2,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 8,
    bottom: 40,
  },
  destInput: { textAlign: "center", fontSize: 18, fontFamily: "Gaegu_700Bold" },
  groundLine: { width: "80%", height: 2, marginTop: -2 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 15,
  },
  sectionTitle: { fontSize: 20, fontFamily: "Gaegu_700Bold" },
  sketchCard: {
    borderWidth: 2,
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 30,
  },
  timeDisplay: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  timeInput: {
    fontSize: 45,
    fontFamily: "Gaegu_700Bold",
    minWidth: 55,
    textAlign: "right",
  },
  timeUnit: {
    fontSize: 20,
    fontFamily: "Gaegu_700Bold",
    marginHorizontal: 4,
    marginTop: 10,
  },
  declarationCard: {
    padding: 30,
    borderWidth: 2,
    borderRadius: 2,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.2,
    alignItems: "center",
  },
  declMainTitle: {
    fontSize: 26,
    fontFamily: "Gaegu_700Bold",
    textDecorationLine: "underline",
    marginBottom: 20,
  },
  declBody: {
    fontSize: 22,
    fontFamily: "Gaegu_400Regular",
    textAlign: "center",
    lineHeight: 32,
  },
  declHighlight: {
    backgroundColor: "#ffed4a",
    fontFamily: "Gaegu_700Bold",
    color: "#1a1a1a",
  },
  declFooter: { marginTop: 30, width: "100%", alignItems: "flex-end" },
  declDate: { fontSize: 16, fontFamily: "Gaegu_400Regular" },
  signRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 5,
  },
  declSign: { fontSize: 18, fontFamily: "Gaegu_700Bold" },
  stamp: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    backgroundColor: "rgba(220, 38, 38, 0.05)",
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "15deg" }],
  },
  stampText: { fontSize: 8, fontWeight: "bold" },
  bottomFixed: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  goBtn: {
    borderWidth: 2,
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
  },
  goBtnText: { fontSize: 22, fontFamily: "Gaegu_700Bold" },
});
