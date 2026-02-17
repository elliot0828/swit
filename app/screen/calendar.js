import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { NanumPenScript_400Regular } from "@expo-google-fonts/nanum-pen-script";
import { MaterialIcons } from "@expo/vector-icons";
import { collection, onSnapshot } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

export default function Calendar({ navigation }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [monthlyStats, setMonthlyStats] = useState({});
  const [loading, setLoading] = useState(true);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  let [fontsLoaded] = useFonts({
    Gaegu_400Regular,
    Gaegu_700Bold,
    NanumPenScript_400Regular,
  });

  // 🔥 통합 테마 객체
  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a",
    highlighter: isDark ? "#fff34d" : "#fff34d",
    line: isDark ? "#2c2c2c" : "#e1eaf7",
    marginLine: isDark
      ? "rgba(255, 186, 186, 0.15)"
      : "rgba(255, 186, 186, 0.3)",
    paper: isDark ? "#1e1e1e" : "#ffffff",
    cellBorder: isDark ? "#333333" : "#e1eaf7",
    subText: isDark ? "#aaaaaa" : "#555555",
  };

  useEffect(() => {
    if (!auth.currentUser) return;
    setLoading(true);

    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");
    const datePrefix = `${year}-${month}`;

    const unsub = onSnapshot(
      collection(db, "users", auth.currentUser.uid, "dailyStats"),
      (snap) => {
        const statsObj = {};
        snap.forEach((doc) => {
          if (doc.id.startsWith(datePrefix)) {
            statsObj[doc.id] = doc.data();
          }
        });
        setMonthlyStats(statsObj);
        setLoading(false);
      },
    );
    return () => unsub();
  }, [currentDate]);

  const getDayStatus = (year, month, day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const data = monthlyStats[dateStr];

    if (!data)
      return { percent: null, bgColor: "transparent", studyTime: null };

    const states = data.states || {};
    const extraTodos = data.extraTodos || [];
    const totalTodos = extraTodos.length + Object.keys(states).length;
    const completedTodos = Object.values(states).filter(
      (val) => val === true,
    ).length;
    const donePercent =
      totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

    const totalSeconds = Number(data.todayTotal) || 0;
    const hours = totalSeconds / 3600;

    let bgColor = "transparent";
    if (totalSeconds > 0) {
      const opacity = Math.min(0.1 + hours / 8, 1.0);
      bgColor = isDark
        ? `rgba(255, 237, 74, ${opacity * 0.7})`
        : `rgba(255, 237, 74, ${opacity})`;
    }

    return {
      percent: donePercent > 0 ? `${donePercent}%` : null,
      studyTime: hours > 0 ? `${hours.toFixed(1)}h` : null,
      bgColor,
    };
  };

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const today = new Date();

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const lastDateOfMonth = new Date(year, month + 1, 0).getDate();
    const lastDateOfPrevMonth = new Date(year, month, 0).getDate();

    const daysArr = [];
    for (let i = firstDayOfMonth; i > 0; i--) {
      daysArr.push({ day: lastDateOfPrevMonth - i + 1, type: "prev" });
    }
    for (let i = 1; i <= lastDateOfMonth; i++) {
      const status = getDayStatus(year, month, i);
      const isToday =
        today.getFullYear() === year &&
        today.getMonth() === month &&
        today.getDate() === i;
      daysArr.push({
        day: i,
        today: isToday,
        percent: status.percent,
        studyTime: status.studyTime,
        bgColor: status.bgColor,
      });
    }
    const remainingCells = 42 - daysArr.length;
    for (let i = 1; i <= remainingCells; i++) {
      daysArr.push({ day: i, type: "next" });
    }
    return daysArr;
  }, [currentDate, monthlyStats]);

  const changeMonth = (amount) => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + amount, 1),
    );
  };
  const goToToday = () => {
    setCurrentDate(new Date());
  };
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
        <View style={styles.lineOverlay}>
          {[...Array(30)].map((_, i) => (
            <View
              key={i}
              style={[styles.horizontalLine, { backgroundColor: T.line }]}
            />
          ))}
        </View>
        <View style={[styles.marginLine, { backgroundColor: T.marginLine }]} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={[
                styles.navArrow,
                { borderColor: T.ink, backgroundColor: T.paper },
              ]}
              onPress={() => changeMonth(-1)}
            >
              <MaterialIcons name="chevron-left" size={32} color={T.ink} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.titleContainer}
              onPress={goToToday}
              activeOpacity={0.7}
            >
              <Text style={[styles.yearText, { color: T.ink }]}>
                {currentDate.getFullYear()}년
              </Text>
              <View
                style={[
                  styles.highlighterHeader,
                  { backgroundColor: T.highlighter },
                ]}
              >
                <Text style={[styles.titleText, { color: "#1a1a1a" }]}>
                  {currentDate.getMonth() + 1}월 성취도 리포트
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.navArrow,
                { borderColor: T.ink, backgroundColor: T.paper },
              ]}
              onPress={() => changeMonth(1)}
            >
              <MaterialIcons name="chevron-right" size={32} color={T.ink} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekHeader}>
            {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
              <Text key={d} style={[styles.weekText, { color: T.ink }]}>
                {d}
              </Text>
            ))}
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={T.primary}
              style={{ marginTop: 50 }}
            />
          ) : (
            <View
              style={[
                styles.calendarGrid,
                { borderColor: T.ink, backgroundColor: T.paper },
              ]}
            >
              {calendarDays.map((item, index) => (
                <View
                  key={index}
                  style={[
                    styles.cell,
                    { borderColor: T.cellBorder },
                    item.today && [styles.todayCell, { borderColor: T.ink }],
                    { backgroundColor: item.bgColor },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      { color: T.ink },
                      item.type && styles.otherMonthText,
                      item.today && styles.todayNumText,
                    ]}
                  >
                    {item.day}
                  </Text>

                  <View style={styles.cellContentWrapper}>
                    {item.percent && (
                      <Text style={[styles.percentText, { color: T.ink }]}>
                        {item.percent}
                      </Text>
                    )}
                    {item.studyTime && (
                      <Text
                        style={[styles.studyTimeText, { color: T.subText }]}
                      >
                        {item.studyTime}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.sketchyBtn,
                { backgroundColor: T.primary, borderColor: T.ink },
              ]}
              onPress={() => navigation.goBack()}
            >
              <Text style={[styles.btnText, { color: "#1a1a1a" }]}>
                오늘의 할 일로 돌아가기
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 40 },
  horizontalLine: { height: 1, marginBottom: 31 },
  marginLine: {
    position: "absolute",
    left: 45,
    top: 0,
    bottom: 0,
    width: 1.5,
  },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 60, paddingTop: 20 }, // 패딩 소폭 조정
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  navArrow: {
    width: 44,
    height: 44,
    borderWidth: 2,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  titleContainer: { alignItems: "center" },
  highlighterHeader: {
    paddingHorizontal: 10,
    transform: [{ rotate: "-1deg" }],
  },
  titleText: { fontSize: 24, fontFamily: "Gaegu_700Bold" },
  yearText: {
    fontFamily: "Gaegu_400Regular",
    fontSize: 18,
    opacity: 0.5,
    marginBottom: 5,
  },
  weekHeader: { flexDirection: "row", marginBottom: 10, opacity: 0.6 },
  weekText: {
    flex: 1,
    fontFamily: "Gaegu_700Bold",
    fontSize: 18,
    textAlign: "center",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderWidth: 2,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 5,
    // 🔥 중요: 부모 넓이에서 테두리 두께(4)를 뺀 정확한 계산을 위해 alignSelf 설정
    width: "100%",
  },
  cell: {
    // 🔥 중요: 테두리 두께를 감안하여 100/7% 로 설정
    width: `${100 / 7}%`,
    aspectRatio: 1,
    borderWidth: 0.5,
    padding: 2,
  },
  todayCell: {
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderRightWidth: 2.5,
    borderBottomWidth: 2.5,
  },
  dayNum: {
    position: "absolute",
    top: 2,
    left: 4,
    fontFamily: "Gaegu_700Bold",
    fontSize: 11,
  },
  todayNumText: { textDecorationLine: "underline" },
  otherMonthText: { opacity: 0.2 },
  cellContentWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },
  percentText: { fontFamily: "Gaegu_700Bold", fontSize: 13 },
  studyTimeText: {
    fontFamily: "Gaegu_400Regular",
    fontSize: 10,
    marginTop: -2,
  },
  footer: { marginTop: 30, width: "100%", alignItems: "center" },
  sketchyBtn: {
    width: "90%",
    paddingVertical: 12,
    borderWidth: 2,
    borderRadius: 50,
    alignItems: "center",
    elevation: 5,
  },
  btnText: { fontSize: 22, fontFamily: "Gaegu_700Bold" },
});
