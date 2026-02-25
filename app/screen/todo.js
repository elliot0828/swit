import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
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
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const DAYS_KOR = ["일", "월", "화", "수", "목", "금", "토"];

// --- 1. 커스텀 알림창 ---
function CustomAlert({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "확인",
  cancelText = "취소",
}) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalPaperContainer, { maxWidth: 280 }]}>
          <View style={styles.jaggedPaper}>
            <Text style={[styles.modalTitle, { fontSize: 24 }]}>{title}</Text>
            <View style={[styles.titleUnderline, { marginBottom: 15 }]} />
            <Text
              style={[
                styles.modalLabel,
                { textAlign: "center", marginBottom: 20 },
              ]}
            >
              {message}
            </Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {onCancel && (
                <TouchableOpacity
                  style={[
                    styles.saveBtn,
                    {
                      flex: 1,
                      backgroundColor: "#eee",
                      borderWidth: 1.5,
                      height: 45,
                    },
                  ]}
                  onPress={onCancel}
                >
                  <Text
                    style={[styles.saveBtnText, { fontSize: 18, opacity: 0.6 }]}
                  >
                    {cancelText}
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.saveBtn, { flex: 1, height: 45 }]}
                onPress={onConfirm}
              >
                <Text style={styles.saveBtnText}>{confirmText}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// --- 2. 할 일 추가/수정 모달 ---
function TodoModal({ visible, onClose, onSave, editingTodo, showAlert }) {
  const [text, setText] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);
  const days = ["월", "화", "수", "목", "금", "토", "일"];

  useEffect(() => {
    if (editingTodo) {
      setText(editingTodo.text);
      setSelectedDays(editingTodo.repeatDays || []);
    } else {
      setText("");
      setSelectedDays([]);
    }
  }, [editingTodo, visible]);

  const handleSave = () => {
    if (text.trim() === "") {
      showAlert("앗! 빈칸이에요", "무엇을 할지 내용을 적어주세요!");
      return;
    }
    // 선택된 요일이 없으면 빈 배열로 전달 (당일 전용)
    onSave(text, selectedDays);
    onClose();
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalPaperContainer}>
          <View style={[styles.tape, styles.tapeTL]} />
          <View style={[styles.tape, styles.tapeTR]} />
          <View style={[styles.tape, styles.tapeBL]} />
          <View style={[styles.tape, styles.tapeBR]} />
          <View style={styles.jaggedPaper}>
            <Text style={styles.modalTitle}>
              {editingTodo ? "계획 수정하기" : "새 계획 세우기"}
            </Text>
            <View style={styles.titleUnderline} />
            <View style={styles.modalInputSection}>
              <Text style={styles.modalLabel}>할 일 이름</Text>
              <TextInput
                style={styles.modalTextInput}
                value={text}
                onChangeText={setText}
                placeholder="계획을 적어보세요!"
                autoFocus
              />
              <View style={styles.inkUnderline} />
            </View>
            <View style={styles.daySection}>
              <Text style={[styles.modalLabel, { fontStyle: "italic" }]}>
                반복 요일 (선택 안 하면 오늘만!)
              </Text>
              <View style={styles.dayRow}>
                {days.map((day) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayCircle,
                      selectedDays.includes(day) && styles.selectedDay,
                    ]}
                    onPress={() => {
                      if (selectedDays.includes(day))
                        setSelectedDays(selectedDays.filter((d) => d !== day));
                      else setSelectedDays([...selectedDays, day]);
                    }}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        selectedDays.includes(day) && { color: "#fff" },
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>저장!</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelLinkBtn} onPress={onClose}>
              <Text style={styles.cancelLinkText}>다음에 할래 (취소)</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// --- 3. 메인 Todo 컴포넌트 ---
export default function Todo({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [masterRoutines, setMasterRoutines] = useState([]); // 반복 할 일
  const [dailyData, setDailyData] = useState({ states: {}, extraTodos: [] }); // 해당 날짜 완료상태 + 당일전용 할 일
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    onConfirm: () => {},
    onCancel: null,
  });

  const isDark = useColorScheme() === "dark";
  //const isDark = true;
  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    inkS: isDark ? "#121212" : "#1a1a1a",
    line: isDark ? "#34495e" : "#e1eaf7",
    yellow: "#ffed4a",
    marginRed: "#ffbaba",
    red: "#ff5c5c",
  };

  const dateStrings = useMemo(() => {
    const dbDate = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;
    const displayDate = `${currentDate.getMonth() + 1}월 ${currentDate.getDate()}일`;
    const dayName = DAYS_KOR[currentDate.getDay()];
    return { dbDate, displayDate, dayName };
  }, [currentDate]);

  const showAlert = (title, message, onConfirm, onCancel = null) => {
    setAlertConfig({
      visible: true,
      title,
      message,
      onConfirm: () => {
        onConfirm?.();
        closeAlert();
      },
      onCancel: onCancel
        ? () => {
            onCancel?.();
            closeAlert();
          }
        : null,
    });
  };
  const closeAlert = () =>
    setAlertConfig((prev) => ({ ...prev, visible: false }));

  // 1. 마스터 루틴 로드
  useEffect(() => {
    if (!auth.currentUser) return;
    const unsubRoutines = onSnapshot(
      doc(db, "users", auth.currentUser.uid, "config", "routines"),
      (snap) => {
        setMasterRoutines(snap.exists() ? snap.data().list : []);
      },
    );
    return () => unsubRoutines();
  }, []);

  // 2. 일일 데이터 로드 (완료 상태 + 당일 전용 할 일)
  useEffect(() => {
    if (!auth.currentUser) return;
    setLoading(true);
    const unsubDaily = onSnapshot(
      doc(db, "users", auth.currentUser.uid, "dailyStats", dateStrings.dbDate),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setDailyData({
            states: data.states || {},
            extraTodos: data.extraTodos || [],
          });
        } else {
          setDailyData({ states: {}, extraTodos: [] });
        }
        setLoading(false);
      },
    );
    return () => unsubDaily();
  }, [dateStrings.dbDate]);

  // 3. 필터링된 리스트 (반복 루틴 + 당일 전용 할 일 합치기)
  const filteredTodos = useMemo(() => {
    const routines = masterRoutines
      .filter((t) => t.repeatDays.includes(dateStrings.dayName))
      .map((t) => ({
        ...t,
        completed: dailyData.states[t.id] || false,
        isRoutine: true,
      }));

    const extras = dailyData.extraTodos.map((t) => ({
      ...t,
      completed: dailyData.states[t.id] || false,
      isRoutine: false,
    }));

    return [...routines, ...extras];
  }, [masterRoutines, dateStrings.dayName, dailyData]);

  // --- 저장 로직 ---
  const handleSaveTodo = async (text, repeatDays) => {
    if (!auth.currentUser) return;

    if (repeatDays.length > 0) {
      // 🔄 반복 루틴인 경우: 마스터 리스트 업데이트
      let newList;
      if (editingTodo && editingTodo.isRoutine) {
        newList = masterRoutines.map((t) =>
          t.id === editingTodo.id ? { ...t, text, repeatDays } : t,
        );
      } else {
        newList = [
          ...masterRoutines,
          { id: Date.now().toString(), text, repeatDays },
        ];
      }
      await setDoc(
        doc(db, "users", auth.currentUser.uid, "config", "routines"),
        { list: newList },
      );
    } else {
      // 📍 당일 전용인 경우: dailyStats의 extraTodos 업데이트
      let newExtras;
      if (editingTodo && !editingTodo.isRoutine) {
        newExtras = dailyData.extraTodos.map((t) =>
          t.id === editingTodo.id ? { ...t, text, repeatDays: [] } : t,
        );
      } else {
        newExtras = [
          ...dailyData.extraTodos,
          { id: Date.now().toString(), text, repeatDays: [] },
        ];
      }
      await setDoc(
        doc(
          db,
          "users",
          auth.currentUser.uid,
          "dailyStats",
          dateStrings.dbDate,
        ),
        { extraTodos: newExtras },
        { merge: true },
      );
    }
  };

  const toggleTodo = async (id) => {
    const newStates = { ...dailyData.states, [id]: !dailyData.states[id] };
    if (!auth.currentUser) return;
    await setDoc(
      doc(db, "users", auth.currentUser.uid, "dailyStats", dateStrings.dbDate),
      { states: newStates },
      { merge: true },
    );
  };

  const handleDeleteTodo = (todo) => {
    const isRoutine = todo.isRoutine;
    showAlert(
      "정말 삭제할까?",
      isRoutine
        ? "이 루틴은 모든 날짜에서 사라져요!"
        : "오늘의 계획에서 사라져요!",
      async () => {
        if (!auth.currentUser) return;
        if (isRoutine) {
          const newList = masterRoutines.filter((t) => t.id !== todo.id);
          await setDoc(
            doc(db, "users", auth.currentUser.uid, "config", "routines"),
            { list: newList },
          );
        } else {
          const newExtras = dailyData.extraTodos.filter(
            (t) => t.id !== todo.id,
          );
          await setDoc(
            doc(
              db,
              "users",
              auth.currentUser.uid,
              "dailyStats",
              dateStrings.dbDate,
            ),
            { extraTodos: newExtras },
            { merge: true },
          );
        }
      },
      () => {},
    );
  };

  const changeDate = (offset) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + offset);
    setCurrentDate(newDate);
  };

  const goToday = () => setCurrentDate(new Date());

  const completionRate = useMemo(() => {
    if (filteredTodos.length === 0) return 0;
    return Math.round(
      (filteredTodos.filter((t) => t.completed).length / filteredTodos.length) *
        100,
    );
  }, [filteredTodos]);

  const stickyNoteContent = useMemo(() => {
    const quotes = {
      low: [
        { main: "시작이 반이야!", sub: "(아직 반도 안 했지만)" },
        { main: "일단 하나만 더 해보자", sub: "(딱 하나만!)" },
      ],
      mid: [
        { main: "오~ 좀 하는데?", sub: "(절반의 성공이다!)" },
        { main: "꾸준함이 무기야", sub: "(너 꽤 멋진걸?)" },
      ],
      high: [
        { main: "오늘 완전 갓생인데?", sub: "(조금만 더 채워보자)" },
        { main: "승리가 눈앞에 있다", sub: "(마지막 하나까지 힘!)" },
      ],
      perfect: [
        { main: "오늘 하루도 완벽해!", sub: "(기적이다, 진짜로)" },
        { main: "올클리어 달성!", sub: "(이제 푹 쉬어도 돼)" },
      ],
    };
    let level =
      completionRate === 100
        ? "perfect"
        : completionRate >= 71
          ? "high"
          : completionRate >= 31
            ? "mid"
            : "low";
    const selectedLevelQuotes = quotes[level];
    return selectedLevelQuotes[
      Math.floor(Math.random() * selectedLevelQuotes.length)
    ];
  }, [completionRate]);

  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      {/* 1. edges=['top']만 주어 하단 여백은 우리가 직접 조절하거나 
             SafeAreaView가 자동으로 잡게 합니다. */}
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: T.bg }]}
        edges={["top", "left", "right", "bottom"]}
      >
        {/* 배경 선 (생략 가능하면 코드 간소화 위해 그대로 유지) */}
        <View style={styles.lineOverlay}>
          {[...Array(30)].map((_, i) => (
            <View
              key={i}
              style={[styles.horizontalLine, { backgroundColor: T.line }]}
            />
          ))}
        </View>

        {/* 2. 전체를 감싸는 컨테이너에 flex: 1을 주어 화면 전체를 쓰게 합니다. */}
        <View style={styles.content}>
          {/* 헤더 섹션 */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.navArrow}
              onPress={() => changeDate(-1)}
            >
              <MaterialIcons name="chevron-left" size={32} color={T.ink} />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={goToday}
              style={styles.titleContainer}
            >
              <View
                style={[
                  styles.highlighterHeader,
                  { backgroundColor: "#fff34d" },
                ]}
              >
                <Text style={styles.titleText}>
                  {dateStrings.displayDate}의
                </Text>
              </View>
              <View
                style={[
                  styles.highlighterHeader,
                  { backgroundColor: "#fff34d", marginTop: 5 },
                ]}
              >
                <Text style={styles.titleText}>
                  승리 계획! ({dateStrings.dayName})
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navArrow}
              onPress={() => changeDate(1)}
            >
              <MaterialIcons name="chevron-right" size={32} color={T.ink} />
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={T.yellow}
              style={{ marginTop: 50 }}
            />
          ) : (
            <>
              {/* 스티키 노트 섹션 */}
              <View
                style={[
                  styles.stickyNote,
                  { borderColor: T.ink, shadowColor: T.ink },
                ]}
              >
                <View style={styles.stickyTape} />
                <Text style={styles.stickyMainText}>
                  {stickyNoteContent.main}
                </Text>
                <Text style={styles.stickySubText}>
                  {stickyNoteContent.sub}
                </Text>
                <Text style={styles.percentText}>
                  {completionRate}% 달성 중
                </Text>
              </View>

              {/* 3. 리스트 영역에 flex: 1을 주어, 남은 공간을 리스트가 차지하게 합니다. 
                  기존의 fixed height (height: 260)를 제거하는 것이 핵심입니다. */}
              <View style={styles.listWrapper}>
                <ScrollView
                  style={styles.todoListContainer}
                  showsVerticalScrollIndicator={false}
                >
                  {filteredTodos.length === 0 ? (
                    <View
                      style={{
                        alignItems: "center",
                        marginTop: 40,
                        opacity: 0.6,
                      }}
                    >
                      <Text
                        style={{ fontFamily: "Gaegu_400Regular", fontSize: 22 }}
                      >
                        이 요일엔 계획이 없어요!
                      </Text>
                    </View>
                  ) : (
                    filteredTodos.map((todo) => (
                      <View
                        key={todo.id}
                        style={[styles.todoRow, { borderBottomColor: T.line }]}
                      >
                        {/* ... 투두 행 내부 로직 (동일) ... */}
                        <TouchableOpacity
                          style={[styles.checkbox, { borderColor: T.ink }]}
                          onPress={() => toggleTodo(todo.id)}
                        >
                          {todo.completed && (
                            <Text style={[styles.checkMark, { color: T.ink }]}>
                              X
                            </Text>
                          )}
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={{ flex: 1 }}
                          onPress={() => toggleTodo(todo.id)}
                        >
                          <Text
                            style={[
                              styles.todoText,
                              { color: T.ink },
                              todo.completed && styles.completedText,
                            ]}
                            numberOfLines={1}
                          >
                            {todo.text}
                          </Text>
                        </TouchableOpacity>
                        <View style={styles.actionButtons}>
                          <TouchableOpacity
                            onPress={() => {
                              setEditingTodo(todo);
                              setModalVisible(true);
                            }}
                            style={styles.actionBtn}
                          >
                            <MaterialIcons
                              name="edit"
                              size={22}
                              color={T.ink}
                              style={{ opacity: 0.4 }}
                            />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleDeleteTodo(todo)}
                            style={styles.actionBtn}
                          >
                            <MaterialIcons
                              name="remove-circle-outline"
                              size={24}
                              color={T.red}
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))
                  )}
                </ScrollView>
              </View>
            </>
          )}

          {/* 4. 푸터 섹션: 하단 여백(marginBottom)을 살짝 주어 바닥에 붙지 않게 합니다. */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.sketchyBtn,
                { backgroundColor: T.yellow, borderColor: T.inkS },
              ]}
              onPress={() => {
                setEditingTodo(null);
                setModalVisible(true);
              }}
            >
              <Text style={styles.btnText}>할 일 추가하기</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sketchyBtnWhite, { borderColor: T.inkS }]}
              onPress={() => navigation.navigate("Calendar")}
            >
              <MaterialIcons name="calendar-month" size={22} color={T.ink} />
              <Text style={[styles.btnText, { color: T.inkS, marginLeft: 8 }]}>
                과거의 나 훔쳐보기
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 모달 및 알림창 생략 */}
        <TodoModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onSave={handleSaveTodo}
          editingTodo={editingTodo}
          showAlert={showAlert}
        />
        <CustomAlert
          visible={alertConfig.visible}
          title={alertConfig.title}
          message={alertConfig.message}
          onConfirm={alertConfig.onConfirm}
          onCancel={alertConfig.onCancel}
          confirmText={alertConfig.onCancel ? "삭제" : "확인"}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// 스타일 시트는 동일하므로 생략하거나 기존 것 사용
const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  lineOverlay: { ...StyleSheet.absoluteFillObject, paddingTop: 40 },
  horizontalLine: { height: 1, marginBottom: 31, width: "100%" },
  marginLine: {
    position: "absolute",
    left: 45,
    top: 0,
    bottom: 0,
    width: 1.5,
    opacity: 0.3,
  },
  content: {
    flex: 1,
    paddingTop: 20,
    paddingHorizontal: 25,
    alignItems: "center",
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 15,
  },
  navArrow: {
    width: 44,
    height: 44,
    borderWidth: 2,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#1a1a1a",
  },
  titleContainer: { alignItems: "center" },
  titleText: { fontSize: 28, fontFamily: "Gaegu_700Bold", color: "#1a1a1a" },
  highlighterHeader: {
    paddingHorizontal: 10,
    transform: [{ rotate: "-1deg" }],
  },
  stickyNote: {
    width: "85%",
    padding: 15,
    backgroundColor: "white",
    borderWidth: 2,
    transform: [{ rotate: "2deg" }],
    marginBottom: 20,
    alignItems: "center",
    elevation: 5,
  },
  stickyTape: {
    position: "absolute",
    top: -10,
    width: 60,
    height: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  stickyMainText: {
    fontSize: 22,
    fontFamily: "Gaegu_700Bold",
    color: "#1a1a1a",
  },
  stickySubText: {
    fontSize: 18,
    fontFamily: "Gaegu_400Regular",
    color: "#1a1a1a",
    opacity: 0.6,
  },
  percentText: {
    fontSize: 14,
    fontFamily: "Gaegu_700Bold",
    color: "#ff5c5c",
    marginTop: 5,
  },
  listWrapper: {
    flex: 1, // 👈 고정 높이(260) 대신 flex: 1을 사용해서 남은 빈 공간을 다 쓰게 함
    width: "100%",
    marginBottom: 10,
  },
  todoListContainer: { flex: 1 },
  todoRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderBottomWidth: 1,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  checkMark: { fontSize: 22, fontFamily: "Gaegu_700Bold", color: "#1a1a1a" },
  todoText: { fontSize: 22, fontFamily: "Gaegu_400Regular" },
  completedText: { textDecorationLine: "line-through", opacity: 0.4 },
  actionButtons: { flexDirection: "row", alignItems: "center", gap: 5 },
  actionBtn: { padding: 5 },
  footer: {
    width: "100%",
    alignItems: "center",
    gap: 10,
    paddingBottom: 20, // 👈 하단바에 가려지지 않도록 추가 여백 확보
  },
  sketchyBtn: {
    width: "80%",
    paddingVertical: 12,
    borderWidth: 2,
    borderRadius: 50,
    alignItems: "center",
    elevation: 5,
  },
  sketchyBtnWhite: {
    width: "80%",
    paddingVertical: 10,
    borderWidth: 2,
    borderRadius: 50,
    backgroundColor: "white",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    elevation: 3,
  },
  btnText: { fontSize: 22, fontFamily: "Gaegu_700Bold", color: "#1a1a1a" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalPaperContainer: { width: "100%", maxWidth: 350, position: "relative" },
  jaggedPaper: {
    backgroundColor: "#fdfaf0",
    padding: 30,
    paddingTop: 40,
    paddingBottom: 40,
    elevation: 10,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  tape: {
    position: "absolute",
    width: 60,
    height: 25,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
    zIndex: 10,
  },
  tapeTL: { top: -10, left: -10, transform: [{ rotate: "-35deg" }] },
  tapeTR: { top: -10, right: -10, transform: [{ rotate: "35deg" }] },
  tapeBL: { bottom: -10, left: -10, transform: [{ rotate: "35deg" }] },
  tapeBR: { bottom: -10, right: -10, transform: [{ rotate: "-35deg" }] },
  modalTitle: {
    fontSize: 28,
    fontFamily: "Gaegu_700Bold",
    textAlign: "center",
    color: "#1a1a1a",
  },
  titleUnderline: {
    height: 4,
    backgroundColor: "#1a1a1a",
    opacity: 0.2,
    marginTop: 2,
    marginBottom: 25,
    alignSelf: "center",
    width: "60%",
  },
  modalInputSection: { marginBottom: 20 },
  modalLabel: {
    fontSize: 20,
    fontFamily: "Gaegu_700Bold",
    color: "#1a1a1a",
    marginBottom: 5,
  },
  modalTextInput: {
    fontSize: 24,
    fontFamily: "Gaegu_700Bold",
    color: "#1a1a1a",
    padding: 0,
  },
  inkUnderline: {
    height: 2.5,
    backgroundColor: "#1a1a1a",
    marginTop: 4,
    borderRadius: 10,
  },
  daySection: { marginBottom: 30 },
  dayRow: { flexDirection: "row", justifyContent: "space-between" },
  dayCircle: {
    width: 34,
    height: 34,
    borderWidth: 2,
    borderColor: "#1a1a1a",
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedDay: { backgroundColor: "#1a1a1a" },
  dayText: { fontSize: 16, fontFamily: "Gaegu_700Bold", color: "#1a1a1a" },
  saveBtn: {
    backgroundColor: "#fef08a",
    borderWidth: 2,
    borderColor: "#1a1a1a",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    elevation: 3,
    height: 50,
  },
  saveBtnText: { fontSize: 24, fontFamily: "Gaegu_700Bold", color: "#1a1a1a" },
  cancelLinkBtn: { marginTop: 15, alignSelf: "center", padding: 5 },
  cancelLinkText: {
    fontSize: 18,
    fontFamily: "Gaegu_400Regular",
    color: "#1a1a1a",
    opacity: 0.5,
    textDecorationLine: "underline",
  },
});
