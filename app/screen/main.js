import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

// 🔥 Firebase 설정
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
// main.js 상단
const { width } = Dimensions.get("window");

export default function Main({ navigation }) {
  const [activeTab, setActiveTab] = useState("focus");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateInfo, setDateInfo] = useState({ dateString: "", dbDate: "" });

  // 모달 관련
  const [modalVisible, setModalVisible] = useState(false);
  const [dDayModalVisible, setDDayModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // 과목/타이머 데이터
  const [subjectList, setSubjectList] = useState([]);
  const [currentSubjectTitle, setCurrentSubjectTitle] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [serverStartTime, setServerStartTime] = useState(null);
  const [sessions, setSessions] = useState([]);
  // D-Day 데이터
  const [dDayList, setDDayList] = useState([]);
  const [newDDayTitle, setNewDDayTitle] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());

  // 과목 수정/추가 모드
  const [isEditMode, setIsEditMode] = useState(false);
  const [inputText, setInputText] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);

  //목표
  const [userGoal, setUserGoal] = useState({
    destination: "",
    hours: 0,
    minutes: 0,
  });

  // main.js 상단 상태 선언부
  const [graphData, setGraphData] = useState(new Array(24).fill(0));
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  //const isDark = true;
  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    inkS: isDark ? "#121212" : "#1a1a1a",
    primary: "#f2f20d",
    line: isDark ? "#34495e" : "#d1e5f0",
    paper: isDark ? "#2c3e50" : "#fdfdfb",
    modal: isDark ? "#242424" : "#fdfdfb",
    yellow: "#ffed4a",
    red: "#ff5c5c",
  };

  // --- 커스텀 달력 로직 ---
  const generateCalendar = () => {
    const year = calendarViewDate.getFullYear();
    const month = calendarViewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= lastDate; i++) days.push(new Date(year, month, i));
    return days;
  };

  const isSameDay = (d1, d2) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  const getTodayStr = () => {
    const now = new Date();
    return {
      dbDate: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`,
      displayDate: `${now.getMonth() + 1}월 ${now.getDate()}일`,
    };
  };
  // 멘트 리스트 설정
  const studyQuotes = [
    "지금 이 순간이\n너의 미래를 만든다!",
    "조금만 더 힘내,\n거의 다 왔어!",
    "집중의 끝에는\n달콤한 보상이 기다려.",
    "너의 노력을\nSwit이 기억할 거야.",
    "졸음이 올 땐\n찬물 한 잔 어때?",
  ];

  const restQuotes = [
    "지칠 땐 잠깐 쉬어도 돼,\n건강이 제일 중요해!",
    "숨 고르기 시간!\n다시 달릴 준비 됐어?",
    "오늘도 여기까지 오느라\n고생 많았어.",
    "충전이 필요해.\n몸 잘 챙기자!",
    "완벽하지 않아도 괜찮아,\n계속하는 게 중요해.",
  ];

  const [currentQuote, setCurrentQuote] = useState("");
  const [activityId, setActivityId] = useState(null);
  // 타이머 상태(isActive)가 바뀔 때마다 랜덤하게 멘트 변경
  useEffect(() => {
    const targetQuotes = isActive ? studyQuotes : restQuotes;
    const randomIndex = Math.floor(Math.random() * targetQuotes.length);
    setCurrentQuote(targetQuotes[randomIndex]);
  }, [isActive]);
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const { dbDate, displayDate } = getTodayStr();
        setDateInfo({ dateString: displayDate, dbDate });

        const dailyRef = doc(
          db,
          "users",
          currentUser.uid,
          "dailyStats",
          dbDate,
        );

        // 1. 오늘의 공부 통계 및 그래프 세션 리스너
        const unsubscribeDoc = onSnapshot(dailyRef, (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            setSubjectList(data.subjectList || []);
            setSessions(data.sessions || []);
            setIsActive(data.isActive || false);
            setCurrentSubjectTitle(
              data.currentSubjectTitle ||
                (data.subjectList?.length > 0 ? data.subjectList[0].title : ""),
            );

            if (data.startTime)
              setServerStartTime(data.startTime.toDate().getTime());
            else setServerStartTime(null);

            // 🔥 [추가] 세션 데이터를 그래프용 24시간 배열로 변환
            if (data.sessions && Array.isArray(data.sessions)) {
              const hourlyMins = new Array(24).fill(0);

              data.sessions.forEach((session) => {
                const start = session.startTime.toDate();
                const end = session.endTime.toDate();

                let curr = new Date(start);
                while (curr < end) {
                  const h = curr.getHours();
                  const nextH = new Date(curr);
                  nextH.setHours(h + 1, 0, 0, 0);

                  const segmentEnd = end < nextH ? end : nextH;
                  const diffMins = (segmentEnd - curr) / (1000 * 60);

                  hourlyMins[h] += diffMins;
                  curr = nextH;
                }
              });

              // 60분 기준 퍼센트(%)로 변환하여 상태 업데이트
              setGraphData(
                hourlyMins.map((m) => Math.min((m / 60) * 100, 100)),
              );
            }
          } else {
            const initialData = [
              { title: "국어", time: 0 },
              { title: "수학", time: 0 },
              { title: "영어", time: 0 },
            ];
            setDoc(dailyRef, {
              subjectList: initialData,
              todayTotal: 0,
              isActive: false,
              sessions: [], // 세션 초기화
            });
            setSubjectList(initialData);
            setSessions([]);
            setCurrentSubjectTitle("국어");
            setGraphData(new Array(24).fill(0));
          }
        });

        // 2. 유저 정보 리스너 (D-Day 및 목표 데이터)
        const userRef = doc(db, "users", currentUser.uid);
        const unsubscribeUser = onSnapshot(userRef, (snap) => {
          if (snap.exists()) {
            const userData = snap.data();
            setDDayList(userData.dDayList || []);
            if (userData.goal) {
              setUserGoal({
                destination: userData.goal.destination || "목적지",
                hours: userData.goal.hours || 0,
                minutes: userData.goal.minutes || 0,
              });
            }
          }
        });

        setLoading(false);
        return () => {
          unsubscribeDoc();
          unsubscribeUser();
        };
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);
  // useEffect(() => {
  //   const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
  //     if (currentUser) {
  //       setUser(currentUser);
  //       const { dbDate, displayDate } = getTodayStr();
  //       setDateInfo({ dateString: displayDate, dbDate });

  //       // 1. 오늘의 공부 통계 리스너
  //       const dailyRef = doc(
  //         db,
  //         "users",
  //         currentUser.uid,
  //         "dailyStats",
  //         dbDate,
  //       );
  //       const unsubscribeDoc = onSnapshot(dailyRef, (snap) => {
  //         if (snap.exists()) {
  //           const data = snap.data();
  //           setSubjectList(data.subjectList || []);
  //           setIsActive(data.isActive || false);
  //           setCurrentSubjectTitle(
  //             data.currentSubjectTitle ||
  //               (data.subjectList?.length > 0 ? data.subjectList[0].title : ""),
  //           );
  //           if (data.startTime)
  //             setServerStartTime(data.startTime.toDate().getTime());
  //           else setServerStartTime(null);
  //         } else {
  //           const initialData = [
  //             { title: "국어", time: 0 },
  //             { title: "수학", time: 0 },
  //             { title: "영어", time: 0 },
  //           ];
  //           setDoc(dailyRef, {
  //             subjectList: initialData,
  //             todayTotal: 0,
  //             isActive: false,
  //           });
  //           setSubjectList(initialData);
  //           setCurrentSubjectTitle("국어");
  //         }
  //       });

  //       // 2. 유저 정보 리스너 (D-Day 및 목표 데이터 반영)
  //       const userRef = doc(db, "users", currentUser.uid);
  //       const unsubscribeUser = onSnapshot(userRef, (snap) => {
  //         if (snap.exists()) {
  //           const userData = snap.data();

  //           // D-Day 리스트 업데이트
  //           setDDayList(userData.dDayList || []);

  //           // 🔥 목표(Goal) 데이터 업데이트
  //           if (userData.goal) {
  //             setUserGoal({
  //               destination: userData.goal.destination || "목적지",
  //               hours: userData.goal.hours || 0,
  //               minutes: userData.goal.minutes || 0,
  //             });
  //           }
  //         }
  //       });

  //       setLoading(false);

  //       // 리스너 해제 (Cleanup)
  //       return () => {
  //         unsubscribeDoc();
  //         unsubscribeUser();
  //       };
  //     } else {
  //       setLoading(false);
  //     }
  //   });

  //   return () => unsubscribeAuth();
  // }, []);
  useEffect(() => {
    let interval = null;
    if (isActive && serverStartTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const diffInSec = Math.floor((now - serverStartTime) / 1000);
        setSubjectList((prevList) =>
          prevList.map((item) =>
            item.title === currentSubjectTitle
              ? { ...item, time: (item.baseTime || 0) + diffInSec }
              : item,
          ),
        );
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, serverStartTime, currentSubjectTitle]);

  // const toggleTimer = async () => {
  //   if (!user || !dateInfo.dbDate) return;
  //   const dailyRef = doc(db, "users", user.uid, "dailyStats", dateInfo.dbDate);
  //   const userRef = doc(db, "users", user.uid);
  //   if (!isActive) {
  //     const updatedList = subjectList.map((s) =>
  //       s.title === currentSubjectTitle ? { ...s, baseTime: s.time } : s,
  //     );
  //     await setDoc(
  //       dailyRef,
  //       {
  //         date: dateInfo.dbDate,
  //         isActive: true,
  //         startTime: serverTimestamp(),
  //         currentSubjectTitle,
  //         subjectList: updatedList,
  //       },
  //       { merge: true },
  //     );
  //     await setDoc(userRef, { isActive: true }, { merge: true });
  //   } else {
  //     await setDoc(
  //       dailyRef,
  //       {
  //         isActive: false,
  //         date: dateInfo.dbDate,
  //         startTime: null,
  //         subjectList: subjectList,
  //         todayTotal: subjectList.reduce((acc, cur) => acc + cur.time, 0),
  //       },
  //       { merge: true },
  //     );
  //     await setDoc(userRef, { isActive: false }, { merge: true });
  //   }
  // };
  const toggleTimer = async () => {
    if (!user || !dateInfo.dbDate) return;
    const dailyRef = doc(db, "users", user.uid, "dailyStats", dateInfo.dbDate);
    const userRef = doc(db, "users", user.uid);

    if (!isActive) {
      // console.log("1. LiveActivity 시작 시도..."); // 찍히는지 확인

      // let id = null;
      // try {
      //   // 🔥 이 한 줄을 실행하다가 앱이 죽는 것인지 확인해야 합니다.
      //   id = LiveActivityHelper.startStudyActivity(currentSubjectTitle);
      //   console.log("2. 반환된 ID:", id); // 👈 이게 안 찍히면 위 줄에서 죽은 것
      // } catch (error) {
      //   console.log("3. 네이티브 호출 에러 발생:", error);
      // }

      // setActivityId(id);

      // 타이머 시작 로직...
      // console.log("4. 타이머 DB 업데이트 시작");
      // 타이머 시작 로직
      const updatedList = subjectList.map((s) =>
        s.title === currentSubjectTitle ? { ...s, baseTime: s.time } : s,
      );
      await setDoc(
        dailyRef,
        {
          date: dateInfo.dbDate,
          isActive: true,
          startTime: serverTimestamp(),
          currentSubjectTitle,
          subjectList: updatedList,
        },
        { merge: true },
      );
      await setDoc(userRef, { isActive: true }, { merge: true });

      //console.log("위젯시작?");
    } else {
      // if (activityId) {
      //   console.log("ASdf");
      //   LiveActivityHelper.stopStudyActivity(activityId);
      //   setActivityId(null);
      // }
      // 🔥 타이머 종료 로직 (세션 데이터 생성)
      const now = new Date();
      // serverStartTime은 useEffect 리스너에서 가져온 타이머 시작 시점(ms)입니다.
      const start = new Date(serverStartTime);
      // console.log(data.sessions);
      const newSession = {
        startTime: start,
        endTime: now,
        subject: currentSubjectTitle,
      };

      await setDoc(
        dailyRef,
        {
          isActive: false,
          date: dateInfo.dbDate,
          startTime: null,
          subjectList: subjectList,
          todayTotal: subjectList.reduce((acc, cur) => acc + cur.time, 0),
          // 🔥 기존 세션 배열에 새 세션 추가 (데이터가 없을 경우 빈 배열 처리)
          sessions: [...(sessions || []), newSession],
        },
        { merge: true },
      );
      await setDoc(userRef, { isActive: false }, { merge: true });
    }
  };
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((seconds % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const calculateDDay = (targetDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "D-Day";
    return diffDays > 0 ? `D-${diffDays}` : `D+${Math.abs(diffDays)}`;
  };

  const handleAddOrEditSubject = async () => {
    if (inputText.trim() === "") return;
    let updated = [...subjectList];
    if (editingIndex !== null) {
      const oldTitle = updated[editingIndex].title;
      updated[editingIndex].title = inputText;
      if (currentSubjectTitle === oldTitle) setCurrentSubjectTitle(inputText);
    } else {
      updated.push({ title: inputText, time: 0 });
    }
    setSubjectList(updated);
    if (user)
      await setDoc(
        doc(db, "users", user.uid, "dailyStats", dateInfo.dbDate),
        { subjectList: updated, date: dateInfo.dbDate },
        { merge: true },
      );
    setInputText("");
    setEditingIndex(null);
    setIsEditMode(false);
  };

  // --- 과목 삭제 버튼 로직 (복구) ---
  const handleDeleteSubject = (index) => {
    if (subjectList.length <= 1) {
      const messages = [
        "이것마저 지우려고?",
        "하나는 남겨줘!",
        "최소한 한 과목은 공부해야지?",
      ];
      Alert.alert(
        "삭제 실패",
        messages[Math.floor(Math.random() * messages.length)],
      );
      return;
    }
    Alert.alert("과목 삭제", "기록된 시간도 삭제됩니다.", [
      { text: "취소", style: "cancel" },
      {
        text: "삭제",
        onPress: () => {
          const updated = subjectList.filter((_, i) => i !== index);
          setSubjectList(updated);
          saveToFirebase(updated);
          if (currentSubjectTitle === subjectList[index].title) {
            setCurrentSubjectTitle(updated[0].title);
            setIsActive(false);
          }
        },
        style: "destructive",
      },
    ]);
  };
  const handleAddDDay = async () => {
    if (!newDDayTitle) return;
    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`;
    const updated = [...dDayList, { title: newDDayTitle, date: dateStr }].sort(
      (a, b) => new Date(a.date) - new Date(b.date),
    );
    setDDayList(updated);
    if (user)
      await setDoc(
        doc(db, "users", user.uid),
        { dDayList: updated },
        { merge: true },
      );
    setNewDDayTitle("");
    setSelectedDate(new Date());
    setDDayModalVisible(false);
  };

  const deleteDDay = async (index) => {
    const updated = dDayList.filter((_, i) => i !== index);
    setDDayList(updated);
    if (user)
      await setDoc(
        doc(db, "users", user.uid),
        { dDayList: updated },
        { merge: true },
      );
  };

  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });
  if (!fontsLoaded || loading)
    return (
      <View
        style={{ flex: 1, justifyContent: "center", backgroundColor: T.bg }}
      >
        <ActivityIndicator size="large" color={T.primary} />
      </View>
    );

  const currentSubjectData = subjectList.find(
    (s) => s.title === currentSubjectTitle,
  ) || { time: 0 };
  const totalSeconds = subjectList.reduce((acc, cur) => acc + cur.time, 0);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: T.bg }]}>
        <View style={styles.lineOverlay}>
          {[...Array(30)].map((_, i) => (
            <View
              key={i}
              style={[styles.horizontalLine, { backgroundColor: T.line }]}
            />
          ))}
        </View>

        <View style={styles.header}>
          <View>
            <Text style={[styles.dateText, { color: T.ink }]}>
              {dateInfo.dateString}
            </Text>
            <Text style={[styles.subText, { color: T.ink, marginTop: 4 }]}>
              {userGoal.destination}을(를) 향하여 오늘도 파이팅!
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.moodBadge,
              {
                borderColor: T.ink,
                backgroundColor: isDark ? "#121212" : "#fff",
              },
            ]}
            onPress={() => {
              navigation.navigate("Setting");
            }}
          >
            <MaterialIcons name={"settings"} size={32} color={T.ink} />
          </TouchableOpacity>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            onPress={() => setActiveTab("focus")}
            style={[
              styles.tabButton,
              activeTab === "focus" && {
                backgroundColor: T.yellow,
                borderBottomWidth: 4,
              },
              { borderColor: T.inkS },
            ]}
          >
            <Text style={[styles.tabText, { color: T.inkS }]}>집중 기록</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab("journey")}
            style={[
              styles.tabButton,
              activeTab === "journey" && {
                backgroundColor: T.yellow,
                borderBottomWidth: 4,
              },
              { borderColor: T.inkS },
            ]}
          >
            <Text style={[styles.tabText, { color: T.inkS }]}>디데이</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === "focus" ? (
            <View>
              <View style={styles.badgeRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setModalVisible(true)}
                  style={[styles.yellowBadge, { borderColor: T.ink }]}
                >
                  <Text style={styles.badgeText}>
                    ★{" "}
                    {isActive
                      ? `공부 중 | ${currentSubjectTitle}`
                      : `${currentSubjectTitle} (터치하여 변경)`}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.timerContainer}>
                <View
                  style={[
                    styles.timerBox,
                    {
                      borderColor: T.ink,
                      backgroundColor: isDark
                        ? "rgba(0,0,0,0.3)"
                        : "rgba(255,255,255,0.8)",
                    },
                  ]}
                >
                  <Text style={[styles.subTimerText, { color: T.ink }]}>
                    {currentSubjectTitle} |{" "}
                    {formatTime(currentSubjectData.time)}
                  </Text>
                  <Text style={[styles.mainTimerText, { color: T.ink }]}>
                    {formatTime(totalSeconds)}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Gaegu_400Regular",
                      color: T.ink,
                      opacity: 0.6,
                    }}
                  >
                    오늘의 총 공부 시간
                  </Text>
                </View>
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  onPress={toggleTimer}
                  style={[
                    styles.mainControlBtn,
                    isActive ? styles.inkShadow : styles.yellowShadow,
                    {
                      borderColor: T.ink,
                      backgroundColor: isActive
                        ? isDark
                          ? "#2c3e50"
                          : "#fff"
                        : T.yellow,
                    },
                  ]}
                >
                  <MaterialIcons
                    name={isActive ? "pause" : "play-arrow"}
                    size={50}
                    color={T.ink}
                  />
                </TouchableOpacity>
              </View>
              <View style={styles.quoteWrapper}>
                {/* 노란색 하이라이트 배경 (포스트잇 느낌) */}
                <View style={styles.highlighterBg} />

                {/* 텍스트 컨텐츠 */}
                <View style={styles.textContainer}>
                  <Text style={styles.quoteText}>{currentQuote}</Text>
                </View>
              </View>
              <View style={[styles.cardContainer, { backgroundColor: T.bg }]}>
                {/* 헤더 섹션 */}
                <View style={styles.headerRow}>
                  <Text style={[styles.headerTitle, { color: T.ink }]}>
                    오늘의 성적표
                  </Text>
                </View>

                {/* 목표 달성바 섹션 */}
                {/* 목표 달성바 섹션 */}
                <View style={styles.targetSection}>
                  <View style={styles.targetLabelRow}>
                    <Text style={[styles.targetLabelTime, { color: T.ink }]}>
                      일일 목표: {userGoal.hours}시간 {userGoal.minutes}분
                    </Text>
                    <Text style={[styles.targetLabel, { color: T.ink }]}>
                      {/* 퍼센트 계산: (총 공부시간 / 목표시간(초)) * 100 */}
                      {userGoal.hours > 0 || userGoal.minutes > 0
                        ? Math.min(
                            Math.floor(
                              (totalSeconds /
                                (userGoal.hours * 3600 +
                                  userGoal.minutes * 60)) *
                                100,
                            ),
                            100,
                          )
                        : 0}
                      % 완료!
                    </Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          width: `${
                            userGoal.hours > 0 || userGoal.minutes > 0
                              ? Math.min(
                                  Math.floor(
                                    (totalSeconds /
                                      (userGoal.hours * 3600 +
                                        userGoal.minutes * 60)) *
                                      100,
                                  ),
                                  100,
                                )
                              : 0
                          }%`,
                        },
                      ]}
                    />
                    <View style={styles.gridOverlay}>
                      <View style={styles.gridLine} />
                      <View style={styles.gridLine} />
                      <View style={styles.gridLine} />
                    </View>
                  </View>
                </View>

                {/* 시간별 몰입도 그래프 섹션 */}
                <View style={styles.graphSection}>
                  <Text style={styles.graphSubTitle}>
                    시간별 집중 시간 (분/h)
                  </Text>

                  {/* 강조 말풍선 (완전 집중 시간) */}

                  <View style={styles.graphFrame}>
                    <Text style={styles.limitLabel}>60분</Text>
                    <View style={styles.barsContainer}>
                      {graphData.map((height, index) => (
                        <View
                          key={index}
                          style={[
                            styles.bar,
                            { height: `${height}%` },
                            height === 100
                              ? styles.highlighterBar
                              : styles.inkFillBar,
                            // 약간의 회전 랜덤 효과 (손그림 느낌)
                            {
                              transform: [
                                { rotate: index % 2 === 0 ? "-1deg" : "1deg" },
                              ],
                            },
                          ]}
                        />
                      ))}
                    </View>
                  </View>

                  {/* 시간 축 */}
                  <View style={styles.xAxis}>
                    <Text style={styles.axisLabel}>1시</Text>
                    <Text style={styles.axisLabel}>6시</Text>
                    <Text style={styles.axisLabel}>12시</Text>
                    <Text style={styles.axisLabel}>18시</Text>
                    <Text style={styles.axisLabel}>24시</Text>
                  </View>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.journeyWrapper}>
              <View style={styles.journeyHeader}>
                <Text style={[styles.journeyTitle, { color: T.ink }]}>
                  나의 디데이 목록
                </Text>
                <TouchableOpacity
                  onPress={() => setDDayModalVisible(true)}
                  style={[styles.addDDayBtn, { borderColor: T.ink }]}
                >
                  <MaterialIcons name="add" size={24} color={T.ink} />
                </TouchableOpacity>
              </View>
              <View style={styles.timelineContainer}>
                <View style={[styles.verticalLine, { borderColor: T.line }]} />
                {dDayList.length === 0 ? (
                  <View style={styles.emptyJourney}>
                    <Text
                      style={[styles.emptyText, { color: T.ink, opacity: 0.6 }]}
                    >
                      아직 등록된 디데이가 없어요.
                    </Text>
                  </View>
                ) : (
                  dDayList.map((item, index) => (
                    <View key={index} style={styles.journeyItem}>
                      <View
                        style={[
                          styles.journeyPoint,
                          { backgroundColor: T.yellow, borderColor: T.ink },
                        ]}
                      />
                      <View
                        style={[
                          styles.journeyCard,
                          { borderColor: T.ink, backgroundColor: T.modal },
                        ]}
                      >
                        <View style={styles.journeyCardContent}>
                          <View>
                            <Text style={[styles.dDayDate, { color: T.ink }]}>
                              {item.date}
                            </Text>
                            <Text style={[styles.dDayTitle, { color: T.ink }]}>
                              {item.title}
                            </Text>
                          </View>
                          <View style={styles.dDayRight}>
                            <Text style={[styles.dDayCount, { color: T.red }]}>
                              {calculateDDay(item.date)}
                            </Text>
                            <TouchableOpacity onPress={() => deleteDDay(index)}>
                              <MaterialIcons
                                name="close"
                                size={18}
                                color={T.ink}
                              />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </View>
          )}
        </ScrollView>

        {/* 과목 관리 모달 (수정/삭제 기능 복구 완료) */}
        <Modal transparent visible={modalVisible} animationType="fade">
          <BlurView
            intensity={30}
            style={StyleSheet.absoluteFill}
            tint={isDark ? "dark" : "light"}
          >
            <View style={styles.modalOverlayOuter}>
              {/* 배경 터치 시 닫기 */}
              <TouchableOpacity
                style={StyleSheet.absoluteFill}
                activeOpacity={1}
                onPress={() => {
                  setModalVisible(false);
                  setIsEditMode(false);
                }}
              />

              <View
                style={[
                  styles.modalContent,
                  { backgroundColor: T.modal, borderColor: T.ink },
                ]}
              >
                {isEditMode ? (
                  /* --- 과목 추가 및 수정 모드 --- */
                  <View>
                    <Text style={[styles.modalTitle, { color: T.ink }]}>
                      {editingIndex !== null ? "과목 수정" : "과목 추가"}
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          borderColor: T.ink,
                          color: T.ink,
                          fontFamily: "Gaegu_400Regular",
                        },
                      ]}
                      value={inputText}
                      onChangeText={setInputText}
                      autoFocus
                    />
                    <View style={styles.modalBtnRow}>
                      <TouchableOpacity
                        style={[styles.miniBtn, { borderColor: T.ink }]}
                        onPress={() => setIsEditMode(false)}
                      >
                        <Text
                          style={{ color: T.ink, fontFamily: "Gaegu_700Bold" }}
                        >
                          취소
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.miniBtn,
                          { backgroundColor: T.yellow, borderColor: T.ink },
                        ]}
                        onPress={handleAddOrEditSubject}
                      >
                        <Text
                          style={{
                            color: "#1a1a1a",
                            fontFamily: "Gaegu_700Bold",
                          }}
                        >
                          저장
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  /* --- 과목 리스트 및 선택 모드 --- */
                  <View>
                    <Text style={[styles.modalTitle, { color: T.ink }]}>
                      과목을 선택하세요
                    </Text>
                    <ScrollView style={{ maxHeight: 250 }}>
                      {subjectList.map((item, index) => (
                        <View key={index} style={styles.subjectRow}>
                          <TouchableOpacity
                            style={[
                              styles.subjectItem,
                              { borderColor: T.ink },
                              currentSubjectTitle === item.title && {
                                backgroundColor: T.yellow,
                              },
                            ]}
                            onPress={() => {
                              setCurrentSubjectTitle(item.title);
                              setModalVisible(false);
                            }}
                            onLongPress={() => {
                              setEditingIndex(index);
                              setInputText(item.title);
                              setIsEditMode(true);
                            }}
                          >
                            <Text
                              style={[
                                styles.subjectItemText,
                                { color: T.ink, fontFamily: "Gaegu_700Bold" },
                              ]}
                            >
                              {item.title} ({formatTime(item.time)})
                            </Text>
                          </TouchableOpacity>
                          {/* 삭제 버튼 */}
                          <TouchableOpacity
                            onPress={() => handleDeleteSubject(index)}
                          >
                            <MaterialIcons
                              name="remove-circle-outline"
                              size={24}
                              color={T.red}
                            />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </ScrollView>
                    {/* 추가 버튼 */}
                    <TouchableOpacity
                      style={[styles.addBtn, { borderColor: T.ink }]}
                      onPress={() => {
                        setEditingIndex(null);
                        setInputText("");
                        setIsEditMode(true);
                      }}
                    >
                      <Text style={[styles.addBtnText, { color: T.ink }]}>
                        + 새 과목 추가
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </BlurView>
        </Modal>

        {/* D-Day 커스텀 달력 모달 */}
        <Modal transparent visible={dDayModalVisible} animationType="fade">
          <BlurView
            intensity={30}
            style={StyleSheet.absoluteFill}
            tint={isDark ? "dark" : "light"}
          >
            <View style={styles.modalOverlayOuter}>
              <TouchableOpacity
                style={StyleSheet.absoluteFill}
                activeOpacity={1}
                onPress={() => {
                  setDDayModalVisible(false);
                  setShowDatePicker(false); // 날짜 선택창이 열려있을 수도 있으므로 함께 초기화
                }}
              />
              <View
                style={[
                  styles.modalContent,
                  { backgroundColor: T.paper, borderColor: T.ink },
                ]}
              >
                {!showDatePicker ? (
                  <View>
                    <Text style={[styles.modalTitle, { color: T.ink }]}>
                      새로운 목표 설정
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          borderColor: T.ink,
                          color: T.ink,
                          fontFamily: "Gaegu_400Regular",
                        },
                      ]}
                      placeholder="목표 이름"
                      placeholderTextColor="#999"
                      value={newDDayTitle}
                      onChangeText={setNewDDayTitle}
                    />
                    <TouchableOpacity
                      onPress={() => setShowDatePicker(true)}
                      style={[
                        styles.input,
                        { borderColor: T.ink, justifyContent: "center" },
                      ]}
                    >
                      <Text
                        style={{
                          color: T.ink,
                          fontFamily: "Gaegu_700Bold",
                          fontSize: 18,
                        }}
                      >
                        {selectedDate.getFullYear()}년{" "}
                        {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}
                        일
                      </Text>
                    </TouchableOpacity>
                    <View style={styles.modalBtnRow}>
                      <TouchableOpacity
                        style={[styles.miniBtn, { borderColor: T.ink }]}
                        onPress={() => setDDayModalVisible(false)}
                      >
                        <Text
                          style={{ color: T.ink, fontFamily: "Gaegu_700Bold" }}
                        >
                          취소
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.miniBtn,
                          { backgroundColor: T.yellow, borderColor: T.ink },
                        ]}
                        onPress={handleAddDDay}
                      >
                        <Text
                          style={{
                            color: "#1a1a1a",
                            fontFamily: "Gaegu_700Bold",
                          }}
                        >
                          등록
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View>
                    <View style={styles.calendarHeader}>
                      <TouchableOpacity
                        onPress={() =>
                          setCalendarViewDate(
                            new Date(
                              calendarViewDate.getFullYear(),
                              calendarViewDate.getMonth() - 1,
                            ),
                          )
                        }
                      >
                        <MaterialIcons
                          name="chevron-left"
                          size={32}
                          color={T.ink}
                        />
                      </TouchableOpacity>
                      <Text
                        style={[styles.calendarMonthText, { color: T.ink }]}
                      >
                        {calendarViewDate.getFullYear()}년{" "}
                        {calendarViewDate.getMonth() + 1}월
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          setCalendarViewDate(
                            new Date(
                              calendarViewDate.getFullYear(),
                              calendarViewDate.getMonth() + 1,
                            ),
                          )
                        }
                      >
                        <MaterialIcons
                          name="chevron-right"
                          size={32}
                          color={T.ink}
                        />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.calendarGrid}>
                      {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
                        <Text
                          key={d}
                          style={[styles.dayHeader, { color: T.ink }]}
                        >
                          {d}
                        </Text>
                      ))}
                      {generateCalendar().map((date, idx) => (
                        <TouchableOpacity
                          key={idx}
                          disabled={!date}
                          onPress={() => {
                            setSelectedDate(date);
                            setShowDatePicker(false);
                          }}
                          style={[
                            styles.dayCell,
                            date &&
                              isSameDay(date, selectedDate) && {
                                backgroundColor: T.yellow,
                                borderRadius: 10,
                                borderWidth: 1,
                                borderColor: T.ink,
                              },
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayText,
                              { color: date ? T.ink : "transparent" },
                              date &&
                                isSameDay(date, new Date()) && {
                                  color: T.red,
                                  textDecorationLine: "underline",
                                },
                            ]}
                          >
                            {date ? date.getDate() : ""}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.miniBtn,
                        {
                          alignSelf: "center",
                          marginTop: 20,
                          borderColor: T.ink,
                        },
                      ]}
                      onPress={() => setShowDatePicker(false)}
                    >
                      <Text
                        style={{ fontFamily: "Gaegu_700Bold", color: T.ink }}
                      >
                        돌아가기
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </BlurView>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 60 },
  horizontalLine: { height: 1, marginBottom: 31, width: "100%" },
  header: {
    marginTop: 20,
    paddingHorizontal: 25,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  dateText: { fontSize: 32, fontFamily: "Gaegu_700Bold", marginBottom: 2 },
  subText: { fontSize: 16, fontFamily: "Gaegu_400Regular", opacity: 0.7 },
  moodBadge: {
    borderWidth: 2,
    borderRadius: 12,
    transform: [{ rotate: "-3deg" }],
    padding: 5,
    justifyContent: "center",
    alignContent: "center",
  },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 25,
    gap: 10,
    marginBottom: 15,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 2,
    borderRadius: 10,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  tabText: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
  scrollContent: { paddingHorizontal: 25, paddingBottom: 40, paddingTop: 10 },
  badgeRow: { alignItems: "center", marginBottom: 15 },
  yellowBadge: {
    backgroundColor: "#ffed4a",
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 25,
  },
  badgeText: { fontSize: 18, fontFamily: "Gaegu_700Bold", color: "#1a1a1a" },
  timerContainer: { alignItems: "center", marginBottom: 20 },
  timerBox: {
    borderWidth: 2,
    paddingHorizontal: 25,
    paddingVertical: 20,
    borderRadius: 15,

    alignItems: "center",
  },
  subTimerText: { fontSize: 22, fontFamily: "Gaegu_700Bold", opacity: 0.8 },
  mainTimerText: { fontSize: 60, fontFamily: "Gaegu_700Bold" },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 15,
  },
  mainControlBtn: {
    width: 85,
    height: 85,
    borderWidth: 2,
    borderRadius: 45,
    justifyContent: "center",
    alignItems: "center",
  },
  yellowShadow: {
    shadowColor: "#ffed4a",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    elevation: 8,
  },
  inkShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    elevation: 8,
  },
  journeyWrapper: { paddingVertical: 10 },
  journeyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  journeyTitle: {
    fontSize: 26,
    fontFamily: "Gaegu_700Bold",
    textDecorationLine: "underline",
  },
  addDDayBtn: { borderWidth: 2, borderRadius: 8, padding: 4 },
  timelineContainer: { paddingLeft: 10, position: "relative" },
  verticalLine: {
    position: "absolute",
    left: 19,
    top: 0,
    bottom: 40,
    width: 2,
    borderLeftWidth: 2,
    borderStyle: "dashed",
  },
  journeyItem: { flexDirection: "row", alignItems: "center", marginBottom: 25 },
  journeyPoint: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    zIndex: 2,
  },
  journeyCard: {
    flex: 1,
    marginLeft: 15,
    borderWidth: 2,
    borderRadius: 15,
    padding: 15,
  },
  journeyCardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dDayDate: { fontSize: 14, fontFamily: "Gaegu_400Regular", opacity: 0.6 },
  dDayTitle: { fontSize: 20, fontFamily: "Gaegu_700Bold" },
  dDayRight: { alignItems: "flex-end", gap: 5 },
  dDayCount: { fontSize: 24, fontFamily: "Gaegu_700Bold" },
  modalOverlayOuter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: { width: "85%", borderWidth: 3, borderRadius: 25, padding: 25 },
  modalTitle: {
    fontSize: 22,
    fontFamily: "Gaegu_700Bold",
    textAlign: "center",
    marginBottom: 20,
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  subjectItem: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: "center",
  },
  subjectItemText: { fontSize: 18 },
  miniDeleteBtn: {
    width: 40,
    height: 40,
    borderWidth: 2,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    fontSize: 18,
    marginBottom: 15,
  },
  modalBtnRow: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  miniBtn: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderWidth: 2,
    borderRadius: 10,
  },
  addBtn: {
    marginTop: 15,
    paddingVertical: 12,
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: 12,
    alignItems: "center",
  },
  addBtnText: { fontSize: 18, fontFamily: "Gaegu_700Bold" },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  calendarMonthText: { fontSize: 22, fontFamily: "Gaegu_700Bold" },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  dayHeader: {
    width: "14%",
    textAlign: "center",
    fontFamily: "Gaegu_700Bold",
    marginBottom: 10,
  },
  dayCell: {
    width: "14%",
    height: 45,
    justifyContent: "center",
    alignItems: "center",
  },
  dayText: { fontFamily: "Gaegu_400Regular", fontSize: 18 },
  cornerFold: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 35,
    height: 35,
    borderLeftWidth: 35,
    borderBottomWidth: 35,
    borderLeftColor: "transparent",
  },
  emptyJourney: { padding: 40, alignItems: "center" },
  emptyText: {
    fontFamily: "Gaegu_400Regular",
    fontSize: 18,
    textAlign: "center",
    lineHeight: 26,
  },
  cardContainer: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#1a1a1a",
    padding: 16,
    shadowColor: "#1a1a1a",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 0,
    elevation: 5,
    transform: [{ rotate: "0.5deg" }],
    marginVertical: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    fontFamily: "Gaegu", // Expo Google Fonts 설정 필요
    textDecorationLine: "underline",
    textDecorationStyle: "solid",
    textDecorationColor: "rgba(26, 26, 26, 0.2)",
  },
  badge: {
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: "#1a1a1a",
    transform: [{ rotate: "2deg" }],
  },
  badgeTextG: {
    color: "#ffffff",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  targetSection: {
    marginBottom: 20,
  },
  targetLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  targetLabel: {
    fontSize: 12,
    fontWeight: "bold",
    fontFamily: "Gaegu",
  },
  targetLabelTime: {
    fontSize: 14,
    fontWeight: "bold",
    fontFamily: "Gaegu",
  },
  progressBarBg: {
    height: 20,
    borderWidth: 2,
    borderColor: "#1a1a1a",
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "rgba(26, 26, 26, 0.1)",
    borderRightWidth: 2,
    borderRightColor: "#1a1a1a",
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
    justifyContent: "space-around",
    opacity: 0.1,
  },
  gridLine: {
    width: 1,
    height: "100%",
    backgroundColor: "#1a1a1a",
  },
  graphSection: {
    position: "relative",
  },
  graphSubTitle: {
    fontSize: 10,
    fontWeight: "bold",
    opacity: 0.6,
    marginBottom: 4,
  },
  graphFrame: {
    height: 128,
    borderWidth: 2,
    borderColor: "#1a1a1a",
    backgroundColor: "#ffffff",
    paddingBottom: 4,
    paddingHorizontal: 4,
    flexDirection: "row",
    alignItems: "end",
  },
  limitLabel: {
    position: "absolute",
    left: 4,
    top: 4,
    fontSize: 8,
    fontWeight: "bold",
    opacity: 0.4,
  },
  barsContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: "100%",
  },
  bar: {
    flex: 1,
    marginHorizontal: 1,
    borderWidth: 1.5,
    borderColor: "#1a1a1a",
    borderRadius: 2,
  },
  inkFillBar: {
    backgroundColor: "rgba(26, 26, 26, 0.8)", // HTML의 ink-fill 느낌 대체
  },
  highlighterBar: {
    backgroundColor: "#ffed4a", // wimpy-yellow
  },
  xAxis: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
    paddingHorizontal: 4,
  },
  axisLabel: {
    fontSize: 8,
    fontWeight: "bold",
    opacity: 0.6,
  },
  tooltipContainer: {
    position: "absolute",
    right: -5,
    top: -20,
    backgroundColor: "rgba(255, 237, 74, 0.9)",
    borderWidth: 1,
    borderColor: "rgba(26, 26, 26, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    zIndex: 10,
    transform: [{ rotate: "6deg" }],
  },
  tooltipText: {
    fontSize: 10,
    fontWeight: "bold",
    fontFamily: "Gaegu",
  },
  quoteWrapper: {
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 15,
    position: "relative",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  highlighterBg: {
    position: "absolute",
    left: 20,
    right: 20,
    height: 40,

    top: "50%",
    marginTop: -20, // 세로 중앙 정렬을 위한 오프셋
  },
  textContainer: {
    position: "relative",
    alignItems: "center",
    width: "100%",
    padding: 12,

    backgroundColor: "rgba(255, 237, 74, 0.6)", // wimpy-yellow/60
  },
  quoteText: {
    transform: [
      { rotate: "-1deg" }, // HTML의 -rotate-1
      { skewX: "3deg" }, // HTML의 skew-x-3
    ],
    fontFamily: "Gaegu_700Bold", // 혹은 사용 중인 필기체 폰트 (Coming Soon 대체)
    fontSize: 18,
    fontWeight: "bold",
    lineHeight: 28,
    textAlign: "center",
    color: "#1a1a1a", // ink-black
    transform: [{ rotate: "-1deg" }], // HTML의 rotate-[-1deg]
  },
  underlinedText: {
    // React Native는 wavy(물결) 스타일을 직접 지원하지 않으므로
    // 두꺼운 언더라인이나 불투명도를 조절하여 느낌을 냅니다.
    textDecorationLine: "underline",
    textDecorationStyle: "solid",
    textDecorationColor: "rgba(26, 26, 26, 0.4)", // decoration-ink-black/40
  },
});
