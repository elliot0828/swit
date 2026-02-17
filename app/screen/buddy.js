// import {
//   Gaegu_400Regular,
//   Gaegu_700Bold,
//   useFonts,
// } from "@expo-google-fonts/gaegu";
// import { MaterialIcons } from "@expo/vector-icons";
// import React, { useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Dimensions,
//   Modal,
//   ScrollView,
//   StyleSheet,
//   Switch,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   useColorScheme,
//   View,
// } from "react-native";
// import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
// import Svg, { Circle, Line, Path, Polyline } from "react-native-svg";

// // 🔥 Firebase 설정
// import { onAuthStateChanged } from "firebase/auth";
// import {
//   arrayRemove,
//   arrayUnion,
//   collection,
//   doc,
//   getDoc,
//   getDocs,
//   onSnapshot,
//   query,
//   setDoc,
//   updateDoc,
//   where,
// } from "firebase/firestore";
// import { auth, db } from "../firebaseConfig";

// const { width } = Dimensions.get("window");

// export default function Buddy({ navigation }) {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [myNickname, setMyNickname] = useState("익명");
//   const [statusMsg, setStatusMsg] = useState("");
//   const [tempStatus, setTempStatus] = useState("");
//   const [isShareTodo, setIsShareTodo] = useState(false);
//   const [activeTab, setActiveTab] = useState("diary");
//   const [isModalVisible, setIsModalVisible] = useState(false);

//   // --- 통계 관련 상태 ---
//   const [statsPeriod, setStatsPeriod] = useState("week"); // 'week', 'month', 'all'
//   const [periodStats, setPeriodStats] = useState({
//     title: "공부 시간",
//     total: "0h 0m",
//   });
//   const [weeklyData, setWeeklyData] = useState([]);
//   const [todayProgress, setTodayProgress] = useState({
//     done: 0,
//     total: 0,
//     percent: 0,
//   });
//   const [subjectData, setSubjectData] = useState([]);

//   // 친구 데이터 관련 상태
//   const [friendList, setFriendList] = useState([]);
//   const [isSearchModalVisible, setIsSearchModalVisible] = useState(false);
//   const [searchId, setSearchId] = useState("");
//   const [isSearching, setIsSearching] = useState(false);
//   const [searchError, setSearchError] = useState("");
//   const [isSuccess, setIsSuccess] = useState(false);
//   const [isAlreadyFriend, setIsAlreadyFriend] = useState(false);

//   const colorScheme = useColorScheme();
//   // const isDark = colorScheme === "dark";
//   const isDark = true;
//   let [fontsLoaded] = useFonts({
//     Gaegu_400Regular,
//     Gaegu_700Bold,
//   });

//   const T = {
//     bg: isDark ? "#121212" : "#fdfdfb",
//     ink: isDark ? "#ffffff" : "#1a1a1a",
//     inkS: isDark ? "#121212" : "#1a1a1a",
//     highlighter: "#fff34d",
//     line: isDark ? "#2c3e50" : "#e1eaf7",
//     paper: isDark ? "#1e1e1e" : "#ffffff",
//     yellow: "#ffed4a",
//     error: "#ff4d4d",
//     success: "#2ecc71",
//     warning: "#f39c12",
//   };

//   useEffect(() => {
//     let interval = null;

//     // 1. 유저가 있고 'diary' 탭일 때만 실행
//     if (user && activeTab === "diary") {
//       // 진입 시 즉시 실행
//       fetchStatistics();

//       // 2. 주기적으로 실행 (예: 60초마다 갱신)
//       interval = setInterval(() => {
//         console.log("주기적 통계 업데이트 실행 중...");
//         fetchStatistics();
//       }, 60000); // 60000ms = 1분
//     }

//     return () => {
//       if (interval) {
//         clearInterval(interval);
//         console.log("통계 업데이트 중지");
//       }
//     };
//   }, [user, activeTab, statsPeriod]); // 이 값들이 바뀔 때마다 타이머를 새로 설정함
//   let dailyChart = [];
//   //안되면 이거 쓰기
//   // const fetchStatistics = async () => {
//   //   if (!user) return;

//   //   const now = new Date();
//   //   const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

//   //   // 1. 통계용 시작 날짜 (week, month, all에 따라 변함)
//   //   let startDate = new Date();
//   //   startDate.setHours(0, 0, 0, 0);

//   //   // "all"일 경우 아주 오래전 날짜로 설정하여 전체 데이터를 가져옵니다.
//   //   if (statsPeriod === "week") startDate.setDate(now.getDate() - 6);
//   //   else if (statsPeriod === "month") startDate.setDate(now.getDate() - 29);
//   //   else if (statsPeriod === "all") startDate.setFullYear(2020, 0, 1);

//   //   const startDateString = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;

//   //   // 2. 🔥 그래프용 고정 날짜 (무조건 최근 7일 고정)
//   //   let chartStartDate = new Date();
//   //   chartStartDate.setHours(0, 0, 0, 0);
//   //   chartStartDate.setDate(now.getDate() - 6);
//   //   const chartStartDateStr = `${chartStartDate.getFullYear()}-${String(chartStartDate.getMonth() + 1).padStart(2, "0")}-${String(chartStartDate.getDate()).padStart(2, "0")}`;

//   //   // 쿼리는 통계/그래프 중 더 먼 날짜(startDateString)를 기준으로 가져옵니다.
//   //   const finalQueryDate =
//   //     startDateString < chartStartDateStr ? startDateString : chartStartDateStr;

//   //   try {
//   //     const routineRef = doc(db, "users", user.uid, "config", "routines");
//   //     const routineSnap = await getDoc(routineRef);
//   //     const masterRoutines = routineSnap.exists()
//   //       ? routineSnap.data().list || []
//   //       : [];

//   //     const q = query(
//   //       collection(db, "users", user.uid, "dailyStats"),
//   //       where("date", ">=", finalQueryDate),
//   //     );
//   //     const querySnapshot = await getDocs(q);

//   //     const dbDataMap = {};
//   //     querySnapshot.forEach((doc) => {
//   //       const data = doc.data();
//   //       dbDataMap[data.date.trim()] = data;
//   //     });

//   //     // --- A. 통계 및 리스트 계산 (statsPeriod 반영) ---
//   //     let totalSec = 0;
//   //     let doneTasksSum = 0;
//   //     let totalTasksSum = 0;
//   //     let subjectsMap = {};
//   //     let allDaysTodoList = [];

//   //     // DB 데이터를 순회하며 startDateString 이후 데이터만 통계에 합산
//   //     Object.keys(dbDataMap).forEach((dateKey) => {
//   //       if (dateKey >= startDateString) {
//   //         const data = dbDataMap[dateKey];
//   //         const dayTotalTime = Number(data.todayTotal || 0);
//   //         totalSec += dayTotalTime;

//   //         // 할 일 리스트 및 과목 통계 처리 (기존 로직 동일)
//   //         if (data.subjectList) {
//   //           data.subjectList.forEach((sub) => {
//   //             subjectsMap[sub.title] =
//   //               (subjectsMap[sub.title] || 0) + (sub.time || 0);
//   //           });
//   //         }

//   //         // 투두 리스트 병합 (상세 로직 생략, 기존과 동일하게 유지)
//   //         const dateObj = new Date(dateKey);
//   //         const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
//   //         const dayName = dayNames[dateObj.getDay()];
//   //         const activeRoutines = masterRoutines.filter((r) =>
//   //           r.repeatDays?.includes(dayName),
//   //         );
//   //         const combinedDayList = [
//   //           ...activeRoutines,
//   //           ...(data.extraTodos || []),
//   //         ];
//   //         const states = data.states || {};

//   //         totalTasksSum += combinedDayList.length;
//   //         doneTasksSum += combinedDayList.filter(
//   //           (t) => states[t.id] === true,
//   //         ).length;

//   //         const mappedTodos = combinedDayList.map((t) => ({
//   //           text: t.text,
//   //           completed: states[t.id] === true,
//   //           isRoutine: Array.isArray(t.repeatDays) && t.repeatDays.length > 0,
//   //           id: t.id,
//   //           date: dateKey,
//   //         }));
//   //         allDaysTodoList = [...allDaysTodoList, ...mappedTodos];
//   //       }
//   //     });

//   //     // --- B. 그래프 데이터 계산 (무조건 최근 7일 고정) ---
//   //     let chartData = [];
//   //     for (let i = 0; i < 7; i++) {
//   //       let d = new Date(chartStartDate);
//   //       d.setDate(chartStartDate.getDate() + i);
//   //       const curDateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

//   //       const data = dbDataMap[curDateStr];
//   //       const dayTotalTime = data ? Number(data.todayTotal || 0) : 0;

//   //       chartData.push({
//   //         label: curDateStr.slice(5),
//   //         rawTime: dayTotalTime,
//   //         highlight: curDateStr === todayStr,
//   //         rawDate: curDateStr,
//   //       });
//   //     }

//   //     // --- C. 상태 업데이트 ---
//   //     allDaysTodoList.sort((a, b) => b.date.localeCompare(a.date));
//   //     setWeeklyData(chartData); // 그래프는 언제나 7일치
//   //     setPeriodStats({
//   //       title:
//   //         statsPeriod === "week"
//   //           ? "최근 7일"
//   //           : statsPeriod === "month"
//   //             ? "최근 30일"
//   //             : "전체 기간",
//   //       total: `${Math.floor(totalSec / 3600)}h ${Math.floor((totalSec % 3600) / 60)}m`,
//   //       todoList: allDaysTodoList,
//   //     });
//   //     setTodayProgress({
//   //       done: doneTasksSum,
//   //       total: totalTasksSum,
//   //       percent:
//   //         totalTasksSum > 0
//   //           ? Math.round((doneTasksSum / totalTasksSum) * 100)
//   //           : 0,
//   //     });

//   //     const formattedSubjects = Object.entries(subjectsMap)
//   //       .map(([name, time]) => ({
//   //         name,
//   //         rawTime: time, // 정렬을 위한 숫자 데이터
//   //         time: `${Math.floor(time / 3600)}h ${Math.floor((time % 3600) / 60)}m`,
//   //         percent:
//   //           totalSec > 0 ? `${((time / totalSec) * 100).toFixed(1)}%` : "0%",
//   //       }))
//   //       // 🔥 집중 시간이 높은 순서대로 내림차순 정렬
//   //       .sort((a, b) => b.rawTime - a.rawTime);

//   //     setSubjectData(formattedSubjects);
//   //     // (formattedSubjects 업데이트 로직 생략, 기존 동일)
//   //   } catch (error) {
//   //     console.error("Fetch Statistics Error:", error);
//   //   }
//   // };

//   const fetchStatistics = async () => {
//     if (!user) return;

//     const now = new Date();
//     const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

//     // 1. 기간 설정
//     let startDate = new Date();
//     startDate.setHours(0, 0, 0, 0);

//     if (statsPeriod === "week") startDate.setDate(now.getDate() - 6);
//     else if (statsPeriod === "month") startDate.setDate(now.getDate() - 29);
//     else if (statsPeriod === "all") startDate.setFullYear(2020, 0, 1);

//     const startDateString = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;

//     // 그래프용 7일 고정 날짜
//     let chartStartDate = new Date();
//     chartStartDate.setHours(0, 0, 0, 0);
//     chartStartDate.setDate(now.getDate() - 6);
//     const chartStartDateStr = `${chartStartDate.getFullYear()}-${String(chartStartDate.getMonth() + 1).padStart(2, "0")}-${String(chartStartDate.getDate()).padStart(2, "0")}`;

//     const finalQueryDate =
//       startDateString < chartStartDateStr ? startDateString : chartStartDateStr;

//     try {
//       const routineRef = doc(db, "users", user.uid, "config", "routines");
//       const routineSnap = await getDoc(routineRef);
//       const masterRoutines = routineSnap.exists()
//         ? routineSnap.data().list || []
//         : [];

//       const q = query(
//         collection(db, "users", user.uid, "dailyStats"),
//         where("date", ">=", finalQueryDate),
//       );
//       const querySnapshot = await getDocs(q);

//       const dbDataMap = {};
//       querySnapshot.forEach((doc) => {
//         const data = doc.data();
//         dbDataMap[data.date.trim()] = data;
//       });

//       // --- 통계 변수 초기화 ---
//       let totalSec = 0;
//       let doneTasksSum = 0;
//       let totalTasksSum = 0;
//       let subjectsMap = {};
//       let allDaysTodoList = [];

//       // --- A. 기간 내 데이터 합산 (7일/30일/전체) ---
//       Object.keys(dbDataMap).forEach((dateKey) => {
//         if (dateKey >= startDateString) {
//           const data = dbDataMap[dateKey];

//           // 1. 시간 합산
//           totalSec += Number(data.todayTotal || 0);

//           // 2. 과목 합산
//           if (data.subjectList) {
//             data.subjectList.forEach((sub) => {
//               subjectsMap[sub.title] =
//                 (subjectsMap[sub.title] || 0) + (sub.time || 0);
//             });
//           }

//           // 3. 할 일 합산 (진행률 계산용)
//           const dateObj = new Date(dateKey);
//           const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
//           const dayName = dayNames[dateObj.getDay()];

//           const activeRoutines = masterRoutines.filter((r) =>
//             r.repeatDays?.includes(dayName),
//           );
//           const combinedDayList = [
//             ...activeRoutines,
//             ...(data.extraTodos || []),
//           ];
//           const states = data.states || {};

//           totalTasksSum += combinedDayList.length;
//           doneTasksSum += combinedDayList.filter(
//             (t) => states[t.id] === true,
//           ).length;

//           // 4. 리스트용 데이터 가공
//           const mappedTodos = combinedDayList.map((t) => ({
//             text: t.text,
//             completed: states[t.id] === true,
//             isRoutine: Array.isArray(t.repeatDays) && t.repeatDays.length > 0,
//             id: t.id,
//             date: dateKey,
//           }));
//           allDaysTodoList = [...allDaysTodoList, ...mappedTodos];
//         }
//       });

//       // --- B. 그래프 데이터 (7일 고정) ---
//       let chartData = [];
//       for (let i = 0; i < 7; i++) {
//         let d = new Date(chartStartDate);
//         d.setDate(chartStartDate.getDate() + i);
//         const curStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
//         chartData.push({
//           label: curStr.slice(5),
//           rawTime: dbDataMap[curStr]
//             ? Number(dbDataMap[curStr].todayTotal || 0)
//             : 0,
//           highlight: curStr === todayStr,
//           rawDate: curStr,
//         });
//       }

//       // --- C. 상태 업데이트 ---
//       allDaysTodoList.sort((a, b) => b.date.localeCompare(a.date));

//       setWeeklyData(chartData);

//       setPeriodStats({
//         title:
//           statsPeriod === "week"
//             ? "최근 7일"
//             : statsPeriod === "month"
//               ? "최근 30일"
//               : "전체 기간",
//         total: `${Math.floor(totalSec / 3600)}h ${Math.floor((totalSec % 3600) / 60)}m`,
//         todoList: allDaysTodoList,
//       });

//       setTodayProgress({
//         done: doneTasksSum,
//         total: totalTasksSum,
//         percent:
//           totalTasksSum > 0
//             ? Math.round((doneTasksSum / totalTasksSum) * 100)
//             : 0,
//       });

//       const formattedSubjects = Object.entries(subjectsMap)
//         .map(([name, time]) => ({
//           name,
//           rawTime: time,
//           time: `${Math.floor(time / 3600)}h ${Math.floor((time % 3600) / 60)}m`,
//           percent:
//             totalSec > 0 ? `${((time / totalSec) * 100).toFixed(1)}%` : "0%",
//         }))
//         .sort((a, b) => b.rawTime - a.rawTime);

//       setSubjectData(formattedSubjects);
//     } catch (error) {
//       console.error("Fetch Statistics Error:", error);
//     }
//   };

//   useEffect(() => {
//     const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
//       if (currentUser) {
//         setUser(currentUser);
//         const userDocRef = doc(db, "users", currentUser.uid);

//         // 1. 내 문서 감시 (친구 UID 리스트를 가져오기 위함)
//         const unsubscribeMyDoc = onSnapshot(userDocRef, async (docSnap) => {
//           if (docSnap.exists()) {
//             const data = docSnap.data();
//             setMyNickname(data.nickname || "나는 누구인가...!");
//             setStatusMsg(data.statusMsg || "상태메시지를 입력하세요.");
//             setIsShareTodo(data.isShareTodo || false);

//             const friendUids = data.friends || [];

//             if (friendUids.length > 0) {
//               const now = new Date();
//               const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

//               // 2. 🔥 각 UID를 순회하며 개별적으로 데이터 존재 확인
//               try {
//                 const friendDataPromises = friendUids.map(async (fUid) => {
//                   // 친구의 메인 문서 참조
//                   const fDocRef = doc(db, "users", fUid);
//                   const fDocSnap = await getDoc(fDocRef);

//                   // 유저가 삭제되었거나 존재하지 않는 경우 (undefined 방지)
//                   if (!fDocSnap.exists()) {
//                     return null;
//                   }

//                   const friendBaseData = fDocSnap.data();

//                   // 친구의 오늘 통계 문서 참조
//                   const statRef = doc(
//                     db,
//                     "users",
//                     fUid,
//                     "dailyStats",
//                     todayStr,
//                   );
//                   const statSnap = await getDoc(statRef);
//                   const statData = statSnap.data() || {};

//                   // 진행률 계산 로직
//                   const states = statData.states || {};
//                   const extraTodos = statData.extraTodos || [];
//                   const routines = friendBaseData.routines || [];
//                   const totalTasks = routines.length + extraTodos.length;
//                   const doneTasks = Object.values(states).filter(
//                     (v) => v === true,
//                   ).length;
//                   const percent =
//                     totalTasks > 0
//                       ? Math.round((doneTasks / totalTasks) * 100)
//                       : 0;

//                   return {
//                     uid: fUid,
//                     ...friendBaseData,
//                     percent,
//                     todayTotal: Number(statData.todayTotal || 0),
//                   };
//                 });

//                 // 3. 모든 비동기 작업 완료 기다림
//                 const results = await Promise.all(friendDataPromises);
//                 console.log(results);
//                 // 4. 🔥 null(존재하지 않는 유저) 제거 및 정렬
//                 const validFriends = results
//                   .filter((f) => f !== null && f !== undefined)
//                   .sort(
//                     (a, b) =>
//                       (b.isActive ? 1 : 0) - (a.isActive ? 1 : 0) ||
//                       b.todayTotal - a.todayTotal,
//                   );

//                 setFriendList(validFriends);

//                 // [추가] 만약 삭제된 유저가 있다면 내 리스트에서도 정리 (선택 사항)
//                 const validUids = validFriends.map((f) => f.uid);
//                 if (validUids.length !== friendUids.length) {
//                   const deletedUids = friendUids.filter(
//                     (id) => !validUids.includes(id),
//                   );
//                   updateDoc(userDocRef, {
//                     friends: arrayRemove(...deletedUids),
//                   });
//                 }
//               } catch (error) {
//                 console.error("친구 목록 로딩 실패:", error);
//               }
//             } else {
//               setFriendList([]);
//             }
//           }
//           setLoading(false);
//         });

//         return () => unsubscribeMyDoc();
//       } else {
//         setLoading(false);
//       }
//     });
//     return () => unsubscribeAuth();
//   }, []);
//   const updateFirebaseData = async (field, value) => {
//     if (!user) return;
//     const userDocRef = doc(db, "users", user.uid);
//     try {
//       await setDoc(userDocRef, { [field]: value }, { merge: true });
//     } catch (error) {
//       console.error("Firebase Update Error:", error);
//     }
//   };

//   const handleSaveStatus = () => {
//     setStatusMsg(tempStatus);
//     updateFirebaseData("statusMsg", tempStatus);
//     setIsModalVisible(false);
//   };

//   const handleAddFriend = async () => {
//     const formattedId = searchId.trim(); // 닉네임은 대소문자 구분할 수도 있으므로 lowerCase 제거
//     if (!formattedId) {
//       setSearchError("아이디를 입력해줘!");
//       return;
//     }

//     setSearchError("");
//     setIsAlreadyFriend(false);
//     setIsSuccess(false);
//     setIsSearching(true);

//     try {
//       const q = query(
//         collection(db, "users"),
//         where("nickname", "==", formattedId),
//       );
//       const querySnapshot = await getDocs(q);

//       if (querySnapshot.empty) {
//         setSearchError("그런 아이디는 없어... ㅠ");
//       } else {
//         const friendDoc = querySnapshot.docs[0];
//         const friendUid = friendDoc.id;

//         if (friendUid === user.uid) {
//           setSearchError("나 자신은 이미 베프잖아! 😎");
//           setIsSearching(false);
//           return;
//         }

//         const myDocRef = doc(db, "users", user.uid);
//         const myDocSnap = await getDoc(myDocRef);
//         const currentFriends = myDocSnap.data()?.friends || [];

//         if (currentFriends.includes(friendUid)) {
//           setIsAlreadyFriend(true);
//           setSearchError("이미 등록된 친구야!");
//           setIsSearching(false);
//           return;
//         }

//         await updateDoc(myDocRef, { friends: arrayUnion(friendUid) });
//         setIsSuccess(true);
//         // 성공 시 1.5초 뒤 모달 닫기
//         setTimeout(() => {
//           setIsSearchModalVisible(false);
//           setSearchId("");
//           setIsSuccess(false);
//         }, 1500);
//       }
//     } catch (error) {
//       console.error(error);
//       setSearchError("문제가 생겼어. 다시 시도해줘!");
//     } finally {
//       setIsSearching(false);
//     }
//   };

//   if (!fontsLoaded || loading) {
//     return (
//       <View style={[styles.loadingContainer, { backgroundColor: T.bg }]}>
//         <ActivityIndicator size="large" color={T.highlighter} />
//       </View>
//     );
//   }
//   const chartWidth = 300;
//   const chartHeight = 80;
//   const topPadding = 10;
//   const maxTime =
//     weeklyData.length > 0
//       ? Math.max(...weeklyData.map((d) => d.rawTime), 1)
//       : 1;

//   // Polyline용 포인트들 미리 계산
//   const chartPoints = weeklyData
//     .map((d, i) => {
//       const x = (i / (weeklyData.length - 1)) * chartWidth;
//       const y =
//         chartHeight - (d.rawTime / maxTime) * (chartHeight - topPadding);
//       return `${x},${y}`;
//     })
//     .join(" ");
//   return (
//     <SafeAreaProvider>
//       <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
//         <View style={styles.fixedTopContainer}>
//           <View style={styles.fixedHeader}>
//             <View style={styles.tabContainer}>
//               <TouchableOpacity
//                 onPress={() => setActiveTab("diary")}
//                 style={[
//                   styles.tab,
//                   { borderColor: T.ink },
//                   activeTab === "diary"
//                     ? [styles.activeTab, { backgroundColor: T.highlighter }]
//                     : styles.inactiveTab,
//                 ]}
//               >
//                 <Text
//                   style={[
//                     styles.tabText,
//                     activeTab === "diary"
//                       ? { color: T.inkS }
//                       : { color: T.ink },
//                   ]}
//                 >
//                   나의 찬란한 기록
//                 </Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 onPress={() => setActiveTab("friends")}
//                 style={[
//                   styles.tab,
//                   { borderColor: T.ink },
//                   activeTab === "friends"
//                     ? [styles.activeTab, { backgroundColor: T.highlighter }]
//                     : styles.inactiveTab,
//                 ]}
//               >
//                 <Text
//                   style={[
//                     styles.tabText,
//                     activeTab === "friends"
//                       ? { color: T.inkS }
//                       : { color: T.ink },
//                   ]}
//                 >
//                   우리의 갓생현황
//                 </Text>
//               </TouchableOpacity>
//             </View>
//             <View style={[styles.headerLine, { backgroundColor: T.ink }]} />
//           </View>
//         </View>

//         {activeTab === "diary" ? (
//           <>
//             <View style={styles.periodTabWrapper}>
//               {["week", "month", "all"].map((p) => (
//                 <TouchableOpacity
//                   key={p}
//                   onPress={() => setStatsPeriod(p)}
//                   style={[
//                     styles.periodBtn,
//                     { borderColor: T.ink },
//                     statsPeriod === p && { backgroundColor: T.ink },
//                   ]}
//                 >
//                   <Text
//                     style={[
//                       styles.periodBtnText,
//                       { color: statsPeriod === p ? T.bg : T.ink },
//                     ]}
//                   >
//                     {p === "week"
//                       ? "최근 7일"
//                       : p === "month"
//                         ? "최근 30일"
//                         : "전체"}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </View>
//             <ScrollView
//               style={styles.statsScroll}
//               showsVerticalScrollIndicator={false}
//             >
//               <View style={styles.statsSection}>
//                 <Text
//                   style={[styles.statsTitle, { color: T.ink, opacity: 0.7 }]}
//                 >
//                   {periodStats.title}
//                 </Text>
//                 <View style={styles.totalTimeContainer}>
//                   <Text style={[styles.totalTimeText, { color: T.ink }]}>
//                     {periodStats.total}
//                   </Text>
//                   <View
//                     style={[
//                       styles.titleHighlighter,
//                       { backgroundColor: T.highlighter },
//                     ]}
//                   />
//                 </View>
//               </View>

//               <View style={styles.sectionMargin}>
//                 <Text style={[styles.subTitle, { color: T.ink }]}>
//                   집중 시간 추이
//                 </Text>

//                 <View style={styles.chartWrapper}>
//                   {/* 데이터가 있을 때만 렌더링 */}
//                   {weeklyData && weeklyData.length > 0 ? (
//                     <>
//                       <Svg
//                         width={width - 60}
//                         height="100"
//                         viewBox={`0 0 ${chartWidth} 100`}
//                       >
//                         {/* 가이드 라인 (배경 점선) */}
//                         <Line
//                           x1="0"
//                           y1="80"
//                           x2={chartWidth}
//                           y2="80"
//                           stroke={isDark ? "#333" : "#ddd"}
//                           strokeDasharray="4"
//                         />
//                         <Line
//                           x1="0"
//                           y1="40"
//                           x2={chartWidth}
//                           y2="40"
//                           stroke={isDark ? "#333" : "#ddd"}
//                           strokeDasharray="4"
//                         />

//                         {/* 꺾은선 그래프 */}
//                         {weeklyData.length > 1 && (
//                           <Polyline
//                             points={chartPoints}
//                             fill="none"
//                             stroke={T.ink}
//                             strokeWidth="3"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                           />
//                         )}

//                         {/* 점(Circle) 찍기 */}
//                         {weeklyData.map((d, i) => {
//                           const x = (i / (weeklyData.length - 1)) * chartWidth;
//                           const y =
//                             chartHeight -
//                             (d.rawTime / maxTime) * (chartHeight - topPadding);
//                           return (
//                             <Circle
//                               key={`dot-${i}`}
//                               cx={x}
//                               cy={y}
//                               r={d.highlight ? 5 : 4}
//                               fill={d.highlight ? T.highlighter : T.ink}
//                               stroke={T.ink}
//                               strokeWidth={d.highlight ? 1.5 : 0}
//                             />
//                           );
//                         })}
//                       </Svg>

//                       {/* 🔥 X축 라벨: 요일 대신 날짜(MM-DD) 표시 */}
//                       <View style={styles.chartLabelRow}>
//                         {weeklyData.map((d, i) => {
//                           // 데이터가 많을 때(한달치) 글자가 겹치지 않도록 필터링 가능
//                           // 만약 한달치면 3~4일에 한 번만 텍스트를 보여주는 식으로 커스텀도 가능합니다.
//                           return (
//                             <Text
//                               key={`label-${i}`}
//                               style={[
//                                 styles.chartLabel,
//                                 {
//                                   color: T.ink,
//                                   fontWeight: d.highlight ? "bold" : "normal",
//                                   // 날짜(01-27)는 5글자라 글자 크기를 살짝 줄이는 게 안전합니다.
//                                   fontSize: 14,
//                                 },
//                               ]}
//                             >
//                               {d.label}
//                             </Text>
//                           );
//                         })}
//                       </View>
//                     </>
//                   ) : (
//                     <ActivityIndicator size="small" color={T.ink} />
//                   )}
//                 </View>
//               </View>
//               <View style={styles.sectionMargin}>
//                 <Text style={[styles.subTitle, { color: T.ink }]}>
//                   과목별 집중 시간
//                 </Text>
//                 <View
//                   style={[
//                     styles.subjectCard,
//                     { borderColor: T.inkS, backgroundColor: "#fff" },
//                   ]}
//                 >
//                   {subjectData.length > 0 ? (
//                     subjectData.map((item, idx) => (
//                       <View key={idx} style={styles.subjectRow}>
//                         <View style={styles.subjectInfo}>
//                           <Text style={[styles.subjectName, { color: T.inkS }]}>
//                             {item.name}
//                           </Text>
//                           <Text style={[styles.subjectTime, { color: T.inkS }]}>
//                             {item.time}
//                           </Text>
//                         </View>
//                         <View
//                           style={[
//                             styles.subjectBarTrack,
//                             { backgroundColor: "#f0f0f0" },
//                           ]}
//                         >
//                           <View
//                             style={[
//                               styles.subjectBarFill,
//                               {
//                                 width: item.percent,
//                                 backgroundColor: T.highlighter,
//                                 borderColor: T.ink,
//                               },
//                             ]}
//                           />
//                         </View>
//                       </View>
//                     ))
//                   ) : (
//                     <Text
//                       style={{
//                         fontFamily: "Gaegu_400Regular",
//                         textAlign: "center",
//                       }}
//                     >
//                       데이터가 아직 없어요!
//                     </Text>
//                   )}
//                   <View style={[styles.totalFooter, { borderTopColor: T.ink }]}>
//                     <Text style={[styles.totalFooterText, { color: T.inkS }]}>
//                       총 {periodStats.total} 집중했어요!
//                     </Text>
//                   </View>
//                 </View>
//               </View>
//               <Text
//                 style={[styles.subTitle, { color: T.ink, marginBottom: 15 }]}
//               >
//                 완료한 할 일
//               </Text>
//               <View
//                 style={[
//                   styles.doneCard,
//                   {
//                     borderColor: T.ink,
//                     backgroundColor: "white",
//                   },
//                 ]}
//               >
//                 <View style={styles.doneContent}>
//                   <View style={styles.progressCircleWrapper}>
//                     <Svg width="100" height="100" viewBox="0 0 100 100">
//                       <Circle
//                         cx="50"
//                         cy="50"
//                         r="40"
//                         stroke="grey"
//                         strokeWidth="8"
//                         fill="none"
//                       />
//                       <Circle
//                         cx="50"
//                         cy="50"
//                         r="40"
//                         stroke="lightgrey"
//                         strokeWidth="8"
//                         fill="none"
//                         strokeDasharray="251.2"
//                         strokeDashoffset={
//                           251.2 - 251.2 * (todayProgress.percent / 100)
//                         }
//                         strokeLinecap="round"
//                         transform="rotate(-90 50 50)"
//                       />
//                     </Svg>
//                     <View style={styles.circleTextOverlay}>
//                       <Text style={[styles.percentText, { color: T.inkS }]}>
//                         {todayProgress.percent}%
//                       </Text>
//                       <Text
//                         style={[
//                           styles.countText,
//                           { color: T.inkS, opacity: 0.6 },
//                         ]}
//                       >
//                         {todayProgress.done} / {todayProgress.total}
//                       </Text>
//                     </View>
//                   </View>
//                   <View style={styles.characterContainer}>
//                     <Svg width="70" height="90" viewBox="0 0 100 120">
//                       <Circle
//                         cx="50"
//                         cy="30"
//                         r="20"
//                         stroke="black"
//                         strokeWidth="2"
//                         fill="none"
//                       />
//                       <Path
//                         d="M45,10 Q50,0 55,10"
//                         stroke="black"
//                         strokeWidth="1.5"
//                         fill="none"
//                       />
//                       <Circle cx="42" cy="28" r="2" fill="black" />
//                       <Circle cx="58" cy="28" r="2" fill="black" />
//                       <Path
//                         d="M40,42 Q50,48 60,42"
//                         stroke="black"
//                         strokeWidth="2"
//                         fill="none"
//                       />
//                       <Path
//                         d="M50,50 L50,90 M50,65 L30,75 M50,65 L70,75 M50,90 L35,115 M50,90 L65,115"
//                         stroke="black"
//                         strokeWidth="2"
//                         fill="none"
//                       />
//                     </Svg>
//                     <View
//                       style={[
//                         styles.speechBubble,
//                         { backgroundColor: T.highlighter, borderColor: T.inkS },
//                       ]}
//                     >
//                       <Text style={styles.speechText}>파이팅!</Text>
//                     </View>
//                   </View>
//                 </View>
//                 {/* --- 할 일 리스트 섹션 추가 --- */}
//                 <View style={styles.sectionMargin}>
//                   <Text style={[styles.subTitle, { color: T.inkS }]}>
//                     세부 할 일 현황
//                   </Text>
//                   <View
//                     style={[styles.todoListCard, { borderColor: "lightgrey" }]}
//                   >
//                     {/* fetchStatistics에서 계산된 리스트가 있다면 매핑 */}
//                     {/* 할 일 리스트를 감싸는 컨테이너에 maxHeight 부여 */}
//                     <View style={{ maxHeight: 180 }}>
//                       {/* 항목당 높이가 약 60일 때 4개 기준 240 */}
//                       <ScrollView
//                         showsVerticalScrollIndicator={false}
//                         nestedScrollEnabled={true}
//                       >
//                         {periodStats.todoList &&
//                         periodStats.todoList.length > 0 ? (
//                           periodStats.todoList.map((todo, idx) => (
//                             <View
//                               key={`${todo.date}-${todo.id}-${idx}`}
//                               style={[
//                                 styles.todoItemRow,
//                                 { borderBottomColor: T.line },
//                               ]}
//                             >
//                               <View
//                                 style={[
//                                   styles.todoStatusDot,
//                                   {
//                                     backgroundColor: todo.completed
//                                       ? T.highlighter
//                                       : "#eee",
//                                     borderColor: T.ink,
//                                   },
//                                 ]}
//                               >
//                                 {todo.completed && (
//                                   <MaterialIcons
//                                     name="check"
//                                     size={12}
//                                     color={T.ink}
//                                   />
//                                 )}
//                               </View>
//                               <Text
//                                 style={[
//                                   styles.todoItemText,
//                                   {
//                                     color: T.inkS,
//                                     textDecorationLine: todo.completed
//                                       ? "line-through"
//                                       : "none",
//                                     opacity: todo.completed ? 0.5 : 1,
//                                   },
//                                 ]}
//                                 numberOfLines={1} // 👈 1줄로 제한
//                                 ellipsizeMode="tail" // 👈 끝부분에 ... 표
//                               >
//                                 {todo.text}
//                               </Text>

//                               {todo.isRoutine && (
//                                 <View style={styles.routineBadge}>
//                                   <Text style={styles.routineBadgeText}>
//                                     반복
//                                   </Text>
//                                 </View>
//                               )}
//                             </View>
//                           ))
//                         ) : (
//                           <View style={styles.emptyTodo}>
//                             <Text
//                               style={[styles.emptyTodoText, { color: T.ink }]}
//                             >
//                               기록된 할 일이 없어요!
//                             </Text>
//                           </View>
//                         )}
//                       </ScrollView>
//                     </View>
//                   </View>
//                 </View>
//               </View>
//             </ScrollView>
//           </>
//         ) : (
//           <>
//             <View style={styles.profileFixedContainer}>
//               <View
//                 style={[
//                   styles.sketchyCard,
//                   { backgroundColor: T.paper, borderColor: T.ink },
//                 ]}
//               >
//                 <View style={styles.profileRow}>
//                   <View style={[styles.stickFigure, { borderColor: T.ink }]}>
//                     <MaterialIcons name="face" size={40} color={T.ink} />
//                   </View>
//                   <View style={styles.profileInfo}>
//                     <View
//                       style={[
//                         styles.highlighterWrapper,
//                         { backgroundColor: T.highlighter },
//                       ]}
//                     >
//                       <Text style={[styles.userName, { color: "#1a1a1a" }]}>
//                         {myNickname}
//                       </Text>
//                     </View>
//                     <View style={styles.statusRow}>
//                       <Text
//                         style={[styles.statusDisplay, { color: T.ink }]}
//                         numberOfLines={1}
//                       >
//                         {statusMsg || "각오 한마디..."}
//                       </Text>
//                       <TouchableOpacity
//                         onPress={() => {
//                           setTempStatus(statusMsg);
//                           setIsModalVisible(true);
//                         }}
//                       >
//                         <MaterialIcons
//                           name="edit"
//                           size={18}
//                           color={T.ink}
//                           style={{ marginLeft: 5 }}
//                         />
//                       </TouchableOpacity>
//                     </View>
//                     <View style={styles.switchRow}>
//                       <Text style={[styles.switchLabel, { color: T.ink }]}>
//                         내 할 일 공유
//                       </Text>
//                       <Switch
//                         value={isShareTodo}
//                         onValueChange={(val) => {
//                           setIsShareTodo(val);
//                           updateFirebaseData("isShareTodo", val);
//                         }}
//                         trackColor={{ false: "#767577", true: T.yellow }}
//                         thumbColor={isShareTodo ? "#fff" : "#f4f3f4"}
//                       />
//                     </View>
//                   </View>
//                 </View>
//               </View>
//             </View>
//             <View style={styles.titleFixedContainer}>
//               <Text style={[styles.sectionTitle, { color: T.ink }]}>
//                 내 친구들:
//               </Text>
//             </View>
//             <ScrollView
//               style={styles.friendsScrollView}
//               contentContainerStyle={styles.friendsScrollContent}
//             >
//               {friendList.length === 0 ? (
//                 <Text style={[styles.emptyFriendText, { color: T.ink }]}>
//                   아직 친구가 없네... 새로운 친구를 찾아볼까?
//                 </Text>
//               ) : (
//                 friendList.map((friend, index) => (
//                   <TouchableOpacity
//                     key={friend.uid || index}
//                     // 🔥 클릭 시 'FriendStat' 페이지로 이동하며 uid 전달
//                     onPress={() =>
//                       navigation.navigate("FriendStat", {
//                         friendUid: friend.uid,
//                         friendName: friend.nickname,
//                       })
//                     }
//                     style={[
//                       styles.friendItem,
//                       { borderBottomColor: T.line, borderBottomWidth: 2 },
//                     ]}
//                     activeOpacity={0.7} // 클릭 시 살짝 투명해지는 효과
//                   >
//                     <View
//                       key={friend.uid || index}
//                       style={[styles.friendItem, { borderBottomColor: T.line }]}
//                     >
//                       <View style={styles.friendHeader}>
//                         <Text style={[styles.friendName, { color: T.ink }]}>
//                           {friend.nickname} |
//                           <Text style={{ fontSize: 15 }}>
//                             {" "}
//                             할 일 {friend.percent}% 완료
//                           </Text>
//                         </Text>
//                         <Text style={[styles.friendProgress, { color: T.ink }]}>
//                           {`${Math.floor(friend.todayTotal / 3600)}H ${Math.floor((friend.todayTotal % 3600) / 60)}M`}{" "}
//                           | {friend.isActive == true ? "공부 중" : "휴식 중"}
//                         </Text>
//                       </View>

//                       <View style={{ marginBottom: 5 }}>
//                         <View
//                           style={[
//                             styles.progressBar,
//                             { borderColor: T.ink, backgroundColor: T.paper },
//                           ]}
//                         >
//                           <View
//                             style={[
//                               styles.progressFill,
//                               {
//                                 width: `${friend.percent}%`,
//                                 backgroundColor: T.ink,
//                               },
//                             ]}
//                           />
//                         </View>
//                       </View>
//                       <Text style={[styles.friendQuote, { color: T.ink }]}>
//                         "{friend.statusMsg || "상태메시지가 없어요"}"
//                       </Text>
//                     </View>
//                   </TouchableOpacity>
//                 ))
//               )}
//             </ScrollView>

//             <View
//               style={[styles.fixedBottomContainer, { backgroundColor: T.bg }]}
//             >
//               <TouchableOpacity
//                 style={[
//                   styles.addBtn,
//                   { borderColor: T.ink, backgroundColor: T.paper },
//                 ]}
//                 onPress={() => {
//                   setSearchError("");
//                   setIsSuccess(false);
//                   setIsAlreadyFriend(false);
//                   setSearchId("");
//                   setIsSearchModalVisible(true);
//                 }}
//               >
//                 <Text style={[styles.addBtnText, { color: T.ink }]}>
//                   + 새로운 친구 추가하기
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </>
//         )}

//         {/* --- 친구 추가 모달 (수정됨) --- */}
//         <Modal transparent visible={isSearchModalVisible} animationType="slide">
//           <View style={styles.modalOverlay}>
//             <View
//               style={[
//                 styles.modalContent,
//                 { backgroundColor: T.paper, borderColor: T.ink },
//               ]}
//             >
//               <Text style={[styles.modalTitle, { color: T.ink }]}>
//                 친구 닉네임 검색
//               </Text>

//               <TextInput
//                 style={[
//                   styles.modalInput, // 기본 스타일 (borderRadius 등 포함)
//                   { color: T.ink, borderColor: T.ink }, // 테마 스타일
//                   // 🔥 에러가 있을 때 테두리 색상과 두께만 변경 (borderRadius는 유지됨)
//                   searchError
//                     ? { borderColor: T.error, borderWidth: 2.5 }
//                     : null,
//                 ]}
//                 value={searchId}
//                 onChangeText={(text) => {
//                   setSearchId(text);
//                   if (searchError) setSearchError("");
//                 }}
//                 placeholder="친구의 닉네임을 입력해!"
//                 autoCapitalize="none"
//               />

//               {/* 상태 메시지들 */}
//               {isSearching && (
//                 <ActivityIndicator
//                   size="small"
//                   color={T.ink}
//                   style={{ marginBottom: 10 }}
//                 />
//               )}
//               {searchError ? (
//                 <Text style={[styles.errorText, { color: T.error }]}>
//                   {searchError}
//                 </Text>
//               ) : null}
//               {isSuccess && (
//                 <Text style={[styles.errorText, { color: T.success }]}>
//                   친구 추가 성공! 🎉
//                 </Text>
//               )}

//               <View style={styles.modalBtnRow}>
//                 <TouchableOpacity
//                   onPress={() => setIsSearchModalVisible(false)}
//                   style={[styles.modalActionBtn, { borderColor: T.ink }]}
//                 >
//                   <Text style={[styles.modalBtnText, { color: T.ink }]}>
//                     닫기
//                   </Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   onPress={handleAddFriend}
//                   disabled={isSearching || isSuccess}
//                   style={[
//                     styles.modalActionBtn,
//                     {
//                       borderColor: T.ink,
//                       backgroundColor:
//                         isSearching || isSuccess ? "#ddd" : T.yellow,
//                     },
//                   ]}
//                 >
//                   <Text style={[styles.modalBtnText, { color: "#1a1a1a" }]}>
//                     추가
//                   </Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>

//         {/* --- 상태 메시지 수정 모달 --- */}
//         <Modal transparent visible={isModalVisible} animationType="fade">
//           <View style={styles.modalOverlay}>
//             <View
//               style={[
//                 styles.modalContent,
//                 { backgroundColor: T.paper, borderColor: T.ink },
//               ]}
//             >
//               <Text style={[styles.modalTitle, { color: T.ink }]}>
//                 상태 메시지 수정
//               </Text>
//               <TextInput
//                 style={[
//                   styles.modalInput,
//                   { color: T.ink, borderColor: T.ink },
//                 ]}
//                 value={tempStatus}
//                 onChangeText={setTempStatus}
//                 maxLength={30}
//               />
//               <View style={styles.modalBtnRow}>
//                 <TouchableOpacity
//                   onPress={() => setIsModalVisible(false)}
//                   style={[styles.modalActionBtn, { borderColor: T.ink }]}
//                 >
//                   <Text style={[styles.modalBtnText, { color: T.ink }]}>
//                     취소
//                   </Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   onPress={handleSaveStatus}
//                   style={[
//                     styles.modalActionBtn,
//                     { borderColor: T.ink, backgroundColor: T.yellow },
//                   ]}
//                 >
//                   <Text style={[styles.modalBtnText, { color: "#1a1a1a" }]}>
//                     저장
//                   </Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>
//       </SafeAreaView>
//     </SafeAreaProvider>
//   );
// }
// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
//   fixedTopContainer: { zIndex: 100 },
//   fixedHeader: { paddingTop: 10 },
//   tabContainer: {
//     flexDirection: "row",
//     paddingHorizontal: 20,
//     alignItems: "flex-end",
//   },
//   tab: {
//     borderWidth: 2,
//     borderBottomWidth: 0,
//     borderTopLeftRadius: 12,
//     borderTopRightRadius: 35,
//     paddingHorizontal: 15,
//     paddingVertical: 8,
//     marginRight: 5,
//     marginBottom: -2,
//   },
//   activeTab: { zIndex: 10 },
//   inactiveTab: {
//     backgroundColor: "rgba(150,150,150,0.1)",
//     borderColor: "#a1a1a1",
//   },
//   tabText: { fontFamily: "Gaegu_700Bold", fontSize: 16 },
//   headerLine: { height: 2, width: "100%", zIndex: 5 },

//   // --- 새로 추가된 기간 선택 버튼 스타일 ---
//   periodTabWrapper: {
//     flexDirection: "row",
//     justifyContent: "center",
//     marginTop: 20,
//     gap: 10,
//   },
//   periodBtn: {
//     paddingHorizontal: 15,
//     paddingVertical: 6,
//     borderWidth: 1.5,
//     borderRadius: 20,
//   },
//   periodBtnText: { fontFamily: "Gaegu_700Bold", fontSize: 14 },

//   // --- 기존 스타일 유지 ---
//   profileFixedContainer: {
//     paddingHorizontal: 20,
//     paddingTop: 15,
//     paddingBottom: 5,
//   },
//   sketchyCard: { borderWidth: 2, borderRadius: 10, padding: 15 },
//   profileRow: { flexDirection: "row", alignItems: "flex-start" },
//   stickFigure: {
//     width: 50,
//     height: 50,
//     borderWidth: 2,
//     borderRadius: 25,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   profileInfo: { flex: 1, marginLeft: 12 },
//   highlighterWrapper: {
//     alignSelf: "flex-start",
//     paddingHorizontal: 6,
//     marginBottom: 5,
//   },
//   userName: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
//   statusRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 5,
//     borderBottomWidth: 1,
//     borderBottomColor: "rgba(0,0,0,0.1)",
//   },
//   statusDisplay: { fontFamily: "Gaegu_400Regular", fontSize: 18, flex: 1 },
//   switchRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   switchLabel: { fontFamily: "Gaegu_400Regular", fontSize: 13 },
//   titleFixedContainer: {
//     paddingHorizontal: 20,
//     paddingTop: 8,
//     paddingBottom: 5,
//   },
//   sectionTitle: {
//     fontFamily: "Gaegu_700Bold",
//     fontSize: 18,
//     textDecorationLine: "underline",
//   },
//   friendsScrollView: { flex: 1 },
//   friendsScrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
//   friendItem: { marginBottom: 10, paddingBottom: 0, marginTop: 5 },
//   friendHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 4,
//   },
//   friendName: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
//   friendProgress: { fontFamily: "Gaegu_400Regular", fontSize: 14 },
//   progressBar: {
//     height: 8,
//     borderWidth: 1.5,
//     borderRadius: 4,
//     overflow: "hidden",
//   },
//   progressFill: { height: "100%" },
//   friendQuote: {
//     fontFamily: "Gaegu_400Regular",
//     fontSize: 16,
//     marginTop: 2,
//     opacity: 0.8,
//   },
//   emptyFriendText: {
//     fontFamily: "Gaegu_400Regular",
//     fontSize: 18,
//     textAlign: "center",
//     marginTop: 40,
//     opacity: 0.6,
//   },
//   fixedBottomContainer: {
//     paddingHorizontal: 20,
//     paddingTop: 10,
//     paddingBottom: 25,
//   },
//   addBtn: {
//     borderWidth: 2,
//     borderRadius: 50,
//     paddingVertical: 10,
//     alignItems: "center",
//     elevation: 5,
//   },
//   addBtnText: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
//   statsScroll: { flex: 1, paddingHorizontal: 25 },
//   statsSection: { alignItems: "center", marginTop: 20, marginBottom: 20 },
//   statsTitle: { fontFamily: "Gaegu_700Bold", fontSize: 20 },
//   totalTimeContainer: { position: "relative", marginTop: 5 },
//   totalTimeText: { fontFamily: "Gaegu_700Bold", fontSize: 60, zIndex: 1 },
//   titleHighlighter: {
//     position: "absolute",
//     bottom: 10,
//     left: 0,
//     right: 0,
//     height: 15,
//     opacity: 0.6,
//     transform: [{ rotate: "-1deg" }],
//   },
//   sectionMargin: { marginTop: 20 },
//   subTitle: { fontFamily: "Gaegu_700Bold", fontSize: 22 },
//   barContainer: { marginTop: 15 },
//   barRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
//   barLabel: { width: 60, fontFamily: "Gaegu_400Regular", fontSize: 16 },
//   barTrack: {
//     flex: 1,
//     height: 24,
//     borderWidth: 2,
//     borderRadius: 5,
//     overflow: "hidden",
//     marginHorizontal: 10,
//   },
//   barFill: { height: "100%" },
//   barValue: {
//     width: 40,
//     fontFamily: "Gaegu_700Bold",
//     fontSize: 16,
//     textAlign: "right",
//   },
//   doneCard: {
//     borderWidth: 2,
//     borderRadius: 15,
//     padding: 20,
//     marginTop: 0,
//     marginBottom: 20,
//   },
//   doneContent: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     alignItems: "center",
//   },
//   progressCircleWrapper: { alignItems: "center", justifyContent: "center" },
//   circleTextOverlay: { position: "absolute", alignItems: "center" },
//   percentText: { fontFamily: "Gaegu_700Bold", fontSize: 24 },
//   countText: { fontFamily: "Gaegu_400Regular", fontSize: 12 },
//   characterContainer: { alignItems: "center" },
//   speechBubble: {
//     position: "absolute",
//     top: -10,
//     right: -40,
//     borderWidth: 2,
//     borderRadius: 8,
//     paddingHorizontal: 8,
//     transform: [{ rotate: "12deg" }],
//   },
//   speechText: { fontFamily: "Gaegu_700Bold", fontSize: 12 },
//   chartWrapper: { marginTop: 20, alignItems: "center" },
//   chartLabelRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     width: width - 60,
//     marginTop: 10,
//   },
//   chartLabel: { fontFamily: "Gaegu_400Regular", fontSize: 14 },
//   quoteContainer: { marginTop: 40, marginBottom: 60 },
//   quoteHeader: {
//     fontFamily: "Gaegu_700Bold",
//     fontSize: 24,
//     borderBottomWidth: 2,
//     alignSelf: "flex-start",
//     marginBottom: 15,
//   },
//   quoteBox: { borderWidth: 2, padding: 20, transform: [{ rotate: "-0.5deg" }] },
//   quoteText: { fontFamily: "Gaegu_400Regular", fontSize: 19, lineHeight: 28 },
//   quoteFooter: {
//     textAlign: "right",
//     marginTop: 15,
//     fontFamily: "Gaegu_400Regular",
//     opacity: 0.6,
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalContent: {
//     width: "85%",
//     borderWidth: 3,
//     borderRadius: 20,
//     padding: 25,
//     alignItems: "center",
//   },
//   modalTitle: { fontFamily: "Gaegu_700Bold", fontSize: 22, marginBottom: 15 },
//   modalInput: {
//     width: "100%",
//     borderWidth: 2, // 기본 테두리 두께
//     borderRadius: 12, // 적용하고 싶은 라운드 값
//     padding: 12,
//     fontFamily: "Gaegu_400Regular",
//     fontSize: 20,
//     backgroundColor: "#fff",
//     marginBottom: 10,
//   },
//   errorText: {
//     fontFamily: "Gaegu_400Regular",
//     fontSize: 14,
//     color: "#ff4d4d", // T.error 대신 직접 줄 경우
//     marginBottom: 10,
//     alignSelf: "flex-start",
//     marginLeft: 5,
//   },
//   modalBtnRow: {
//     flexDirection: "row",
//     gap: 15,
//     width: "100%",
//     justifyContent: "center",
//   },
//   modalActionBtn: {
//     flex: 1,
//     borderWidth: 2,
//     borderRadius: 12,
//     paddingVertical: 10,
//     alignItems: "center",
//   },
//   modalBtnText: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
//   subjectCard: {
//     borderWidth: 2,
//     borderRadius: 15,
//     padding: 20,
//     marginTop: 15,
//     marginBottom: 20, // 하단 여백 확보
//     transform: [{ rotate: "0.5deg" }], // 살짝 기울여서 손맛 추가
//   },
//   subjectRow: {
//     marginBottom: 18,
//   },
//   subjectInfo: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 6,
//   },
//   subjectName: {
//     fontFamily: "Gaegu_700Bold",
//     fontSize: 20,
//   },
//   subjectTime: {
//     fontFamily: "Gaegu_400Regular",
//     fontSize: 16,
//     opacity: 0.8,
//   },
//   subjectBarTrack: {
//     height: 12,
//     borderRadius: 6,
//     overflow: "hidden",
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.1)",
//   },
//   subjectBarFill: {
//     height: "100%",
//     borderRadius: 6,
//     borderRightWidth: 2, // 바 끝에 포인트를 줌
//   },
//   totalFooter: {
//     marginTop: 10,
//     paddingTop: 15,
//     borderTopWidth: 1,
//     borderStyle: "dashed",
//     alignItems: "center",
//   },
//   totalFooterText: {
//     fontFamily: "Gaegu_700Bold",
//     fontSize: 18,
//   },
//   todoListCard: {
//     backgroundColor: "#fff",
//     borderWidth: 2,
//     borderRadius: 15,
//     padding: 15,
//     marginTop: 10,
//     // 종이 질감 효과
//     shadowColor: "#000",
//     shadowOffset: { width: 2, height: 2 },
//     shadowOpacity: 0.1,
//     elevation: 2,
//   },
//   todoItemRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//   },
//   todoStatusDot: {
//     width: 20,
//     height: 20,
//     borderRadius: 10,
//     borderWidth: 1.5,
//     marginRight: 12,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   todoItemText: {
//     flex: 1,
//     fontFamily: "Gaegu_400Regular",
//     fontSize: 18,
//   },
//   routineBadge: {
//     backgroundColor: "#f0f0f0",
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 5,
//     borderWidth: 1,
//     borderColor: "#ddd",
//   },
//   routineBadgeText: {
//     fontSize: 10,
//     fontFamily: "Gaegu_700Bold",
//     color: "#888",
//   },
//   emptyTodo: {
//     padding: 20,
//     alignItems: "center",
//   },
//   emptyTodoText: {
//     fontFamily: "Gaegu_400Regular",
//     fontSize: 16,
//     opacity: 0.5,
//   },
// });
import {
  Gaegu_400Regular,
  Gaegu_700Bold,
  useFonts,
} from "@expo-google-fonts/gaegu";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Line, Path, Polyline } from "react-native-svg";

// 🔥 Firebase 설정
import { onAuthStateChanged } from "firebase/auth";
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

export default function Buddy({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myNickname, setMyNickname] = useState("익명");
  const [statusMsg, setStatusMsg] = useState("");
  const [tempStatus, setTempStatus] = useState("");
  const [isShareTodo, setIsShareTodo] = useState(false);
  const [activeTab, setActiveTab] = useState("stat"); // 'friends', 'stat'
  const [isModalVisible, setIsModalVisible] = useState(false);

  // --- 통계 관련 상태 ---
  const [statsPeriod, setStatsPeriod] = useState("week"); // 'week', 'month', 'all'
  const [periodStats, setPeriodStats] = useState({
    title: "공부 시간",
    total: "0h 0m",
  });
  const [weeklyData, setWeeklyData] = useState([]);
  const [todayProgress, setTodayProgress] = useState({
    done: 0,
    total: 0,
    percent: 0,
  });
  const [subjectData, setSubjectData] = useState([]);

  // 친구 데이터 관련 상태
  const [friendList, setFriendList] = useState([]);
  const [isSearchModalVisible, setIsSearchModalVisible] = useState(false);
  const [searchId, setSearchId] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isAlreadyFriend, setIsAlreadyFriend] = useState(false);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  //const isDark = true;
  let [fontsLoaded] = useFonts({
    Gaegu_400Regular,
    Gaegu_700Bold,
  });

  // 🔥 통합 테마 객체
  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    primary: "#ffed4a",
    highlighter: isDark ? "#fff34d" : "#fff34d",
    line: isDark ? "#34495e" : "#e1eaf7",
    paper: isDark ? "#1e1e1e" : "#ffffff",
    cardBg: isDark ? "rgba(255,255,255,0.05)" : "#ffffff",
    inputBg: isDark ? "#2c2c2c" : "#ffffff",
    error: isDark ? "#ff6b6b" : "#ff4d4d",
  };

  useEffect(() => {
    let interval = null;

    if (user && activeTab === "stat") {
      fetchStatistics();
      interval = setInterval(() => {
        console.log("주기적 통계 업데이트 실행 중...");
        fetchStatistics();
      }, 60000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
        console.log("통계 업데이트 중지");
      }
    };
  }, [user, activeTab, statsPeriod]);

  // const fetchStatistics = async () => {
  //   if (!user) return;

  //   const now = new Date();
  //   const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  //   let startDate = new Date();
  //   startDate.setHours(0, 0, 0, 0);

  //   if (statsPeriod === "week") startDate.setDate(now.getDate() - 6);
  //   else if (statsPeriod === "month") startDate.setDate(now.getDate() - 29);
  //   else if (statsPeriod === "all") startDate.setFullYear(2020, 0, 1);

  //   const startDateString = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;

  //   let chartStartDate = new Date();
  //   chartStartDate.setHours(0, 0, 0, 0);
  //   chartStartDate.setDate(now.getDate() - 6);
  //   const chartStartDateStr = `${chartStartDate.getFullYear()}-${String(chartStartDate.getMonth() + 1).padStart(2, "0")}-${String(chartStartDate.getDate()).padStart(2, "0")}`;

  //   const finalQueryDate =
  //     startDateString < chartStartDateStr ? startDateString : chartStartDateStr;

  //   try {
  //     const routineRef = doc(db, "users", user.uid, "config", "routines");
  //     const routineSnap = await getDoc(routineRef);
  //     const masterRoutines = routineSnap.exists()
  //       ? routineSnap.data().list || []
  //       : [];

  //     const q = query(
  //       collection(db, "users", user.uid, "dailyStats"),
  //       where("date", ">=", finalQueryDate),
  //     );
  //     const querySnapshot = await getDocs(q);

  //     const dbDataMap = {};
  //     querySnapshot.forEach((doc) => {
  //       const data = doc.data();
  //       dbDataMap[data.date.trim()] = data;
  //     });

  //     let totalSec = 0;
  //     let doneTasksSum = 0;
  //     let totalTasksSum = 0;
  //     let subjectsMap = {};

  //     Object.keys(dbDataMap).forEach((dateKey) => {
  //       if (dateKey >= startDateString) {
  //         const data = dbDataMap[dateKey];
  //         totalSec += Number(data.todayTotal || 0);

  //         if (data.subjectList) {
  //           data.subjectList.forEach((sub) => {
  //             subjectsMap[sub.title] =
  //               (subjectsMap[sub.title] || 0) + (sub.time || 0);
  //           });
  //         }

  //         const dateObj = new Date(dateKey);
  //         const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  //         const dayName = dayNames[dateObj.getDay()];

  //         const activeRoutines = masterRoutines.filter((r) =>
  //           r.repeatDays?.includes(dayName),
  //         );
  //         const combinedDayList = [
  //           ...activeRoutines,
  //           ...(data.extraTodos || []),
  //         ];
  //         const states = data.states || {};

  //         totalTasksSum += combinedDayList.length;
  //         doneTasksSum += combinedDayList.filter(
  //           (t) => states[t.id] === true,
  //         ).length;
  //       }
  //     });

  //     let chartData = [];
  //     for (let i = 0; i < 7; i++) {
  //       let d = new Date(chartStartDate);
  //       d.setDate(chartStartDate.getDate() + i);
  //       const curStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  //       chartData.push({
  //         label: curStr.slice(5),
  //         rawTime: dbDataMap[curStr]
  //           ? Number(dbDataMap[curStr].todayTotal || 0)
  //           : 0,
  //         highlight: curStr === todayStr,
  //       });
  //     }

  //     setWeeklyData(chartData);
  //     setPeriodStats({
  //       title:
  //         statsPeriod === "week"
  //           ? "최근 7일"
  //           : statsPeriod === "month"
  //             ? "최근 30일"
  //             : "전체 기간",
  //       total: `${Math.floor(totalSec / 3600)}h ${Math.floor((totalSec % 3600) / 60)}m`,
  //     });

  //     setTodayProgress({
  //       done: doneTasksSum,
  //       total: totalTasksSum,
  //       percent:
  //         totalTasksSum > 0
  //           ? Math.round((doneTasksSum / totalTasksSum) * 100)
  //           : 0,
  //     });

  //     const formattedSubjects = Object.entries(subjectsMap)
  //       .map(([name, time]) => ({
  //         name,
  //         rawTime: time,
  //         time: `${Math.floor(time / 3600)}h ${Math.floor((time % 3600) / 60)}m`,
  //         percent:
  //           totalSec > 0 ? `${((time / totalSec) * 100).toFixed(1)}%` : "0%",
  //       }))
  //       .sort((a, b) => b.rawTime - a.rawTime);

  //     setSubjectData(formattedSubjects);
  //   } catch (error) {
  //     console.error("Fetch Statistics Error:", error);
  //   }
  // };
  const fetchStatistics = async () => {
    if (!user) return;

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    // 1. 기간 설정
    let startDate = new Date();
    startDate.setHours(0, 0, 0, 0);

    if (statsPeriod === "week") startDate.setDate(now.getDate() - 6);
    else if (statsPeriod === "month") startDate.setDate(now.getDate() - 29);
    else if (statsPeriod === "all") startDate.setFullYear(2020, 0, 1);

    const startDateString = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;

    // 그래프용 7일 고정 날짜
    let chartStartDate = new Date();
    chartStartDate.setHours(0, 0, 0, 0);
    chartStartDate.setDate(now.getDate() - 6);
    const chartStartDateStr = `${chartStartDate.getFullYear()}-${String(chartStartDate.getMonth() + 1).padStart(2, "0")}-${String(chartStartDate.getDate()).padStart(2, "0")}`;

    const finalQueryDate =
      startDateString < chartStartDateStr ? startDateString : chartStartDateStr;

    try {
      const routineRef = doc(db, "users", user.uid, "config", "routines");
      const routineSnap = await getDoc(routineRef);
      const masterRoutines = routineSnap.exists()
        ? routineSnap.data().list || []
        : [];

      const q = query(
        collection(db, "users", user.uid, "dailyStats"),
        where("date", ">=", finalQueryDate),
      );
      const querySnapshot = await getDocs(q);

      const dbDataMap = {};
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        dbDataMap[data.date.trim()] = data;
      });

      // --- 통계 변수 초기화 ---
      let totalSec = 0;
      let doneTasksSum = 0;
      let totalTasksSum = 0;
      let subjectsMap = {};
      let allDaysTodoList = [];

      // --- A. 기간 내 데이터 합산 (7일/30일/전체) ---
      Object.keys(dbDataMap).forEach((dateKey) => {
        if (dateKey >= startDateString) {
          const data = dbDataMap[dateKey];

          // 1. 시간 합산
          totalSec += Number(data.todayTotal || 0);

          // 2. 과목 합산
          if (data.subjectList) {
            data.subjectList.forEach((sub) => {
              subjectsMap[sub.title] =
                (subjectsMap[sub.title] || 0) + (sub.time || 0);
            });
          }

          // 3. 할 일 합산 (진행률 계산용)
          const dateObj = new Date(dateKey);
          const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
          const dayName = dayNames[dateObj.getDay()];

          const activeRoutines = masterRoutines.filter((r) =>
            r.repeatDays?.includes(dayName),
          );
          const combinedDayList = [
            ...activeRoutines,
            ...(data.extraTodos || []),
          ];
          const states = data.states || {};

          totalTasksSum += combinedDayList.length;
          doneTasksSum += combinedDayList.filter(
            (t) => states[t.id] === true,
          ).length;

          // 4. 리스트용 데이터 가공
          const mappedTodos = combinedDayList.map((t) => ({
            text: t.text,
            completed: states[t.id] === true,
            isRoutine: Array.isArray(t.repeatDays) && t.repeatDays.length > 0,
            id: t.id,
            date: dateKey,
          }));
          allDaysTodoList = [...allDaysTodoList, ...mappedTodos];
        }
      });

      // --- B. 그래프 데이터 (7일 고정) ---
      let chartData = [];
      for (let i = 0; i < 7; i++) {
        let d = new Date(chartStartDate);
        d.setDate(chartStartDate.getDate() + i);
        const curStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        chartData.push({
          label: curStr.slice(5),
          rawTime: dbDataMap[curStr]
            ? Number(dbDataMap[curStr].todayTotal || 0)
            : 0,
          highlight: curStr === todayStr,
          rawDate: curStr,
        });
      }

      // --- C. 상태 업데이트 ---
      allDaysTodoList.sort((a, b) => b.date.localeCompare(a.date));

      setWeeklyData(chartData);

      setPeriodStats({
        title:
          statsPeriod === "week"
            ? "최근 7일"
            : statsPeriod === "month"
              ? "최근 30일"
              : "전체 기간",
        total: `${Math.floor(totalSec / 3600)}h ${Math.floor((totalSec % 3600) / 60)}m`,
        todoList: allDaysTodoList,
      });

      setTodayProgress({
        done: doneTasksSum,
        total: totalTasksSum,
        percent:
          totalTasksSum > 0
            ? Math.round((doneTasksSum / totalTasksSum) * 100)
            : 0,
      });

      const formattedSubjects = Object.entries(subjectsMap)
        .map(([name, time]) => ({
          name,
          rawTime: time,
          time: `${Math.floor(time / 3600)}h ${Math.floor((time % 3600) / 60)}m`,
          percent:
            totalSec > 0 ? `${((time / totalSec) * 100).toFixed(1)}%` : "0%",
        }))
        .sort((a, b) => b.rawTime - a.rawTime);

      setSubjectData(formattedSubjects);
    } catch (error) {
      console.error("Fetch Statistics Error:", error);
    }
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const userDocRef = doc(db, "users", currentUser.uid);

        const unsubscribeMyDoc = onSnapshot(userDocRef, async (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setMyNickname(data.nickname || "익명");
            setStatusMsg(data.statusMsg || "상태메시지를 입력하세요");
            setIsShareTodo(data.isShareTodo || false);

            const friendUids = data.friends || [];

            if (friendUids.length > 0) {
              const now = new Date();
              const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

              try {
                const friendDataPromises = friendUids.map(async (fUid) => {
                  const fDocRef = doc(db, "users", fUid);
                  const fDocSnap = await getDoc(fDocRef);

                  if (!fDocSnap.exists()) return null;

                  const friendBaseData = fDocSnap.data();
                  const statRef = doc(
                    db,
                    "users",
                    fUid,
                    "dailyStats",
                    todayStr,
                  );
                  const statSnap = await getDoc(statRef);
                  const statData = statSnap.data() || {};

                  const states = statData.states || {};
                  const extraTodos = statData.extraTodos || [];
                  const routines = friendBaseData.routines || [];
                  const totalTasks = routines.length + extraTodos.length;
                  const doneTasks = Object.values(states).filter(
                    (v) => v === true,
                  ).length;
                  const percent =
                    totalTasks > 0
                      ? Math.round((doneTasks / totalTasks) * 100)
                      : 0;

                  return {
                    uid: fUid,
                    ...friendBaseData,
                    percent,
                    todayTotal: Number(statData.todayTotal || 0),
                  };
                });

                const results = await Promise.all(friendDataPromises);
                const validFriends = results
                  .filter((f) => f !== null)
                  .sort(
                    (a, b) =>
                      (b.isActive ? 1 : 0) - (a.isActive ? 1 : 0) ||
                      b.todayTotal - a.todayTotal,
                  );

                setFriendList(validFriends);

                const validUids = validFriends.map((f) => f.uid);
                if (validUids.length !== friendUids.length) {
                  const deletedUids = friendUids.filter(
                    (id) => !validUids.includes(id),
                  );
                  updateDoc(userDocRef, {
                    friends: arrayRemove(...deletedUids),
                  });
                }
              } catch (error) {
                console.error("친구 목록 로딩 실패:", error);
              }
            } else {
              setFriendList([]);
            }
          }
          setLoading(false);
        });

        return () => unsubscribeMyDoc();
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribeAuth();
  }, []);

  const handleSearchFriend = async () => {
    if (!searchId.trim()) return;
    setIsSearching(true);
    setSearchError("");
    setIsSuccess(false);
    setIsAlreadyFriend(false);

    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("nickname", "==", searchId.trim()));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setSearchError("그런 닉네임은 없는데?");
      } else {
        const foundUser = querySnapshot.docs[0].data();
        const foundUid = querySnapshot.docs[0].id;

        if (foundUid === user.uid) {
          setSearchError("너 자신이랑은 이미 짱친이지!");
        } else if (friendList.some((f) => f.uid === foundUid)) {
          setIsAlreadyFriend(true);
          setSearchError("이미 친구잖아!");
        } else {
          await updateDoc(doc(db, "users", user.uid), {
            friends: arrayUnion(foundUid),
          });
          setIsSuccess(true);
          setSearchId("");
        }
      }
    } catch (error) {
      setSearchError("오류가 났어... 다시 해봐.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleRemoveFriend = async (fUid, fName) => {
    await updateDoc(doc(db, "users", user.uid), {
      friends: arrayRemove(fUid),
    });
  };

  const handleUpdateStatus = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        statusMsg: tempStatus.trim(),
      });
      setIsModalVisible(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleShare = async (val) => {
    setIsShareTodo(val);
    if (!user) return;
    await updateDoc(doc(db, "users", user.uid), { isShareTodo: val });
  };

  if (!fontsLoaded || loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: T.bg }]}>
        <ActivityIndicator size="large" color={T.highlighter} />
      </View>
    );
  }

  const chartWidth = 300;
  const chartHeight = 80;
  const topPadding = 10;
  const maxTime =
    weeklyData.length > 0
      ? Math.max(...weeklyData.map((d) => d.rawTime), 1)
      : 1;

  const chartPoints = weeklyData
    .map((d, i) => {
      const x = (i / (weeklyData.length - 1)) * chartWidth;
      const y =
        chartHeight - (d.rawTime / maxTime) * (chartHeight - topPadding);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
        <View style={styles.fixedTopContainer}>
          <View style={styles.fixedHeader}>
            <View style={styles.tabContainer}>
              <TouchableOpacity
                onPress={() => setActiveTab("stat")}
                style={[
                  styles.tab,
                  { borderColor: T.ink },
                  activeTab === "stat"
                    ? [styles.activeTab, { backgroundColor: T.highlighter }]
                    : styles.inactiveTab,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: isDark && activeTab === "stat" ? "#1a1a1a" : T.ink,
                    },
                  ]}
                >
                  나의 찬란한 기록
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab("friends")}
                style={[
                  styles.tab,
                  { borderColor: T.ink },
                  activeTab === "friends"
                    ? [styles.activeTab, { backgroundColor: T.highlighter }]
                    : styles.inactiveTab,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color:
                        isDark && activeTab === "friends" ? "#1a1a1a" : T.ink,
                    },
                  ]}
                >
                  나의 친구들
                </Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.headerLine, { backgroundColor: T.ink }]} />
          </View>
        </View>

        {activeTab === "friends" ? (
          <>
            <View style={styles.titleFixedContainer}>
              <View style={styles.profileRow}>
                <View style={[styles.stickFigure, { borderColor: T.ink }]}>
                  <MaterialIcons name="face" size={40} color={T.ink} />
                </View>
                <View style={styles.profileInfo}>
                  <TouchableOpacity
                    onPress={() => {
                      setTempStatus(statusMsg);
                      setIsModalVisible(true);
                    }}
                    style={styles.statusRow}
                  >
                    <Text
                      style={[styles.statusDisplay, { color: T.ink }]}
                      numberOfLines={1}
                    >
                      {statusMsg || "각오 한 마디 적어라..."}
                    </Text>
                    <MaterialIcons
                      name="edit"
                      size={14}
                      color={T.ink}
                      style={{ opacity: 0.5 }}
                    />
                  </TouchableOpacity>
                  <View style={styles.switchRow}>
                    <Text style={[styles.switchLabel, { color: T.ink }]}>
                      투두리스트 친구 공개
                    </Text>
                    <Switch
                      value={isShareTodo}
                      onValueChange={handleToggleShare}
                      trackColor={{ false: "#ddd", true: T.highlighter }}
                      thumbColor={isShareTodo ? T.ink : "#f4f3f4"}
                    />
                  </View>
                </View>
              </View>
              <Text
                style={[styles.sectionTitle, { color: T.ink, marginTop: 15 }]}
              >
                {activeTab === "friends" ? "나의 친구들" : "나의 찬란한 기록"}
              </Text>
            </View>
            <ScrollView
              style={styles.friendListScroll}
              showsVerticalScrollIndicator={false}
            >
              {friendList.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={[styles.emptyText, { color: T.ink }]}>
                    혼자면 외롭지 않니? 친구를 찾아봐!
                  </Text>
                </View>
              ) : (
                friendList.map((friend) => (
                  <View
                    key={friend.uid}
                    style={[
                      styles.friendCard,
                      { borderColor: T.ink, backgroundColor: T.paper },
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.friendMain}
                      onPress={() =>
                        navigation.navigate("FriendStat", {
                          friendUid: friend.uid,
                          friendName: friend.nickname,
                        })
                      }
                    >
                      <View style={styles.friendHeader}>
                        <View style={styles.friendTitleRow}>
                          <View
                            style={[
                              styles.statusDot,
                              {
                                backgroundColor: friend.isActive
                                  ? T.success
                                  : "#ccc",
                              },
                            ]}
                          />
                          <Text style={[styles.friendName, { color: T.ink }]}>
                            {friend.nickname}
                          </Text>
                          <View
                            style={[
                              styles.badge,
                              {
                                backgroundColor: T.highlighter,
                                borderColor: T.ink,
                              },
                            ]}
                          >
                            <Text style={styles.badgeText}>
                              {friend.percent}%
                            </Text>
                          </View>
                        </View>
                        <TouchableOpacity
                          onPress={() =>
                            handleRemoveFriend(friend.uid, friend.nickname)
                          }
                        >
                          <MaterialIcons
                            name="person-remove"
                            size={18}
                            color={T.error}
                          />
                        </TouchableOpacity>
                      </View>
                      <Text
                        style={[styles.friendStatus, { color: T.ink }]}
                        numberOfLines={1}
                      >
                        {friend.statusMsg || "한 마디가 없습니다."}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
              <View style={{ height: 100 }} />
            </ScrollView>
          </>
        ) : (
          <>
            <View style={styles.periodTabWrapper}>
              {["week", "month", "all"].map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setStatsPeriod(p)}
                  style={[
                    styles.periodBtn,
                    { borderColor: T.ink },
                    statsPeriod === p && { backgroundColor: T.ink },
                  ]}
                >
                  <Text
                    style={[
                      styles.periodBtnText,
                      { color: statsPeriod === p ? T.bg : T.ink },
                    ]}
                  >
                    {p === "week"
                      ? "최근 7일"
                      : p === "month"
                        ? "최근 30일"
                        : "전체"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <ScrollView
              style={styles.statsScroll}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.statsSection}>
                <Text
                  style={[styles.statsTitle, { color: T.ink, opacity: 0.7 }]}
                >
                  {periodStats.title}
                </Text>
                <View style={styles.totalTimeContainer}>
                  <Text style={[styles.totalTimeText, { color: T.ink }]}>
                    {periodStats.total}
                  </Text>
                  <View
                    style={[
                      styles.titleHighlighter,
                      { backgroundColor: T.highlighter },
                    ]}
                  />
                </View>
              </View>

              <View style={styles.sectionMargin}>
                <Text style={[styles.subTitle, { color: T.ink }]}>
                  집중 시간 추이
                </Text>
                <View style={styles.chartWrapper}>
                  {weeklyData.length > 0 ? (
                    <>
                      <Svg
                        width={width - 60}
                        height="100"
                        viewBox={`0 0 ${chartWidth} 100`}
                      >
                        <Line
                          x1="0"
                          y1="80"
                          x2={chartWidth}
                          y2="80"
                          stroke={isDark ? "#333" : "#ddd"}
                          strokeDasharray="4"
                        />
                        <Line
                          x1="0"
                          y1="40"
                          x2={chartWidth}
                          y2="40"
                          stroke={isDark ? "#333" : "#ddd"}
                          strokeDasharray="4"
                        />
                        {weeklyData.length > 1 && (
                          <Polyline
                            points={chartPoints}
                            fill="none"
                            stroke={T.ink}
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                        {weeklyData.map((d, i) => {
                          const x = (i / (weeklyData.length - 1)) * chartWidth;
                          const y =
                            chartHeight -
                            (d.rawTime / maxTime) * (chartHeight - topPadding);
                          return (
                            <Circle
                              key={`dot-${i}`}
                              cx={x}
                              cy={y}
                              r={d.highlight ? 5 : 4}
                              fill={d.highlight ? T.highlighter : T.ink}
                              stroke={T.ink}
                              strokeWidth={d.highlight ? 1.5 : 0}
                            />
                          );
                        })}
                      </Svg>
                      <View style={styles.chartLabelRow}>
                        {weeklyData.map((d, i) => (
                          <Text
                            key={`label-${i}`}
                            style={[
                              styles.chartLabel,
                              {
                                color: T.ink,
                                fontWeight: d.highlight ? "bold" : "normal",
                              },
                            ]}
                          >
                            {d.label}
                          </Text>
                        ))}
                      </View>
                    </>
                  ) : (
                    <ActivityIndicator size="small" color={T.ink} />
                  )}
                </View>
              </View>

              <View style={styles.sectionMargin}>
                <Text style={[styles.subTitle, { color: T.ink }]}>
                  과목별 집중 시간
                </Text>
                <View
                  style={[
                    styles.subjectCard,
                    { borderColor: T.ink, backgroundColor: T.cardBg },
                  ]}
                >
                  {subjectData.length > 0 ? (
                    subjectData.map((item, idx) => (
                      <View key={idx} style={styles.subjectRow}>
                        <View style={styles.subjectInfo}>
                          <Text style={[styles.subjectName, { color: T.ink }]}>
                            {item.name}
                          </Text>
                          <Text style={[styles.subjectTime, { color: T.ink }]}>
                            {item.time}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.subjectBarTrack,
                            { backgroundColor: isDark ? "#2c2c2c" : "#f0f0f0" },
                          ]}
                        >
                          <View
                            style={[
                              styles.subjectBarFill,
                              {
                                width: item.percent,
                                backgroundColor: T.highlighter,
                                borderColor: T.ink,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text
                      style={{
                        fontFamily: "Gaegu_400Regular",
                        textAlign: "center",
                        color: T.ink,
                      }}
                    >
                      데이터가 아직 없어요!
                    </Text>
                  )}
                  <View style={[styles.totalFooter, { borderTopColor: T.ink }]}>
                    <Text style={[styles.totalFooterText, { color: T.ink }]}>
                      총 {periodStats.total} 집중했어요!
                    </Text>
                  </View>
                </View>
              </View>

              <View style={[styles.sectionMargin, { marginBottom: 100 }]}>
                <Text style={[styles.subTitle, { color: T.ink }]}>
                  할 일 완료율
                </Text>
                <View
                  style={[
                    styles.doneCard,
                    { borderColor: T.ink, backgroundColor: T.cardBg },
                  ]}
                >
                  <View style={styles.doneContent}>
                    <View style={styles.progressCircleWrapper}>
                      <Svg width="100" height="100" viewBox="0 0 100 100">
                        <Circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke={isDark ? "#333" : "#eee"}
                          strokeWidth="8"
                          fill="none"
                        />
                        <Circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke={T.ink}
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray="251.2"
                          strokeDashoffset={
                            251.2 - 251.2 * (todayProgress.percent / 100)
                          }
                          strokeLinecap="round"
                          transform="rotate(-90 50 50)"
                        />
                      </Svg>
                      <View style={styles.circleTextOverlay}>
                        <Text style={[styles.percentText, { color: T.ink }]}>
                          {todayProgress.percent}%
                        </Text>
                        <Text
                          style={[
                            styles.countText,
                            { color: T.ink, opacity: 0.6 },
                          ]}
                        >
                          {todayProgress.done} / {todayProgress.total}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.characterContainer}>
                      <Svg width="70" height="90" viewBox="0 0 100 120">
                        <Circle
                          cx="50"
                          cy="30"
                          r="20"
                          stroke={T.ink}
                          strokeWidth="2"
                          fill="none"
                        />
                        <Path
                          d="M45,10 Q50,0 55,10"
                          stroke={T.ink}
                          strokeWidth="1.5"
                          fill="none"
                        />
                        <Circle cx="42" cy="28" r="2" fill={T.ink} />
                        <Circle cx="58" cy="28" r="2" fill={T.ink} />
                        <Path
                          d="M40,42 Q50,48 60,42"
                          stroke={T.ink}
                          strokeWidth="2"
                          fill="none"
                        />
                        <Path
                          d="M50,50 L50,90 M50,65 L30,75 M50,65 L70,75 M50,90 L35,115 M50,90 L65,115"
                          stroke={T.ink}
                          strokeWidth="2"
                          fill="none"
                        />
                      </Svg>
                      <View
                        style={[
                          styles.speechBubble,
                          {
                            backgroundColor: T.highlighter,
                            borderColor: T.ink,
                          },
                        ]}
                      >
                        <Text style={[styles.speechText, { color: "#1a1a1a" }]}>
                          파이팅팅!
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.sectionMargin}>
                    <Text style={[styles.subTitle, { color: T.ink }]}>
                      세부 할 일 현황
                    </Text>
                    <View style={[styles.todoListCard, { borderColor: T.ink }]}>
                      {/* fetchStatistics에서 계산된 리스트가 있다면 매핑 */}
                      {/* 할 일 리스트를 감싸는 컨테이너에 maxHeight 부여 */}
                      <View style={{ maxHeight: 180 }}>
                        {/* 항목당 높이가 약 60일 때 4개 기준 240 */}
                        <ScrollView
                          showsVerticalScrollIndicator={false}
                          nestedScrollEnabled={true}
                        >
                          {periodStats.todoList &&
                          periodStats.todoList.length > 0 ? (
                            periodStats.todoList.map((todo, idx) => (
                              <View
                                key={`${todo.date}-${todo.id}-${idx}`}
                                style={[
                                  styles.todoItemRow,
                                  { borderBottomColor: T.line },
                                ]}
                              >
                                <View
                                  style={[
                                    styles.todoStatusDot,
                                    {
                                      backgroundColor: todo.completed
                                        ? T.highlighter
                                        : "#eee",
                                      borderColor: T.ink,
                                    },
                                  ]}
                                >
                                  {todo.completed && (
                                    <MaterialIcons
                                      name="check"
                                      size={12}
                                      color={T.ink}
                                    />
                                  )}
                                </View>
                                <Text
                                  style={[
                                    styles.todoItemText,
                                    {
                                      color: T.ink,
                                      textDecorationLine: todo.completed
                                        ? "line-through"
                                        : "none",
                                      opacity: todo.completed ? 0.5 : 1,
                                    },
                                  ]}
                                  numberOfLines={1} // 👈 1줄로 제한
                                  ellipsizeMode="tail" // 👈 끝부분에 ... 표
                                >
                                  {todo.text}
                                </Text>

                                {todo.isRoutine && (
                                  <View style={styles.routineBadge}>
                                    <Text style={styles.routineBadgeText}>
                                      반복
                                    </Text>
                                  </View>
                                )}
                              </View>
                            ))
                          ) : (
                            <View style={styles.emptyTodo}>
                              <Text
                                style={[styles.emptyTodoText, { color: T.ink }]}
                              >
                                기록된 할 일이 없어요!
                              </Text>
                            </View>
                          )}
                        </ScrollView>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </ScrollView>
          </>
        )}

        {activeTab === "friends" && (
          <View style={styles.fixedBottomContainer}>
            <TouchableOpacity
              style={[
                styles.addBtn,
                { backgroundColor: T.bg, borderColor: T.ink },
              ]}
              onPress={() => {
                setSearchId("");
                setSearchError("");
                setIsSuccess(false);
                setIsSearchModalVisible(true);
              }}
            >
              <Text style={[styles.addBtnText, { color: T.ink }]}>
                새로운 친구 찾기
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Modal visible={isModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                { backgroundColor: T.bg, borderColor: T.ink },
              ]}
            >
              <Text style={[styles.modalTitle, { color: T.ink }]}>
                상태메시지 수정
              </Text>
              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: T.inputBg,
                    color: T.ink,
                    borderColor: T.ink,
                  },
                ]}
                value={tempStatus}
                onChangeText={setTempStatus}
                placeholder="멋진 각오를 적어봐!"
                placeholderTextColor={isDark ? "#888" : "#ccc"}
                maxLength={30}
              />
              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={[styles.modalActionBtn, { borderColor: T.ink }]}
                  onPress={() => setIsModalVisible(false)}
                >
                  <Text style={[styles.modalBtnText, { color: T.ink }]}>
                    취소
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalActionBtn,
                    { backgroundColor: T.highlighter, borderColor: T.ink },
                  ]}
                  onPress={handleUpdateStatus}
                >
                  <Text style={[styles.modalBtnText, { color: "#1a1a1a" }]}>
                    완료
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={isSearchModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                { backgroundColor: T.bg, borderColor: T.ink },
              ]}
            >
              <Text style={[styles.modalTitle, { color: T.ink }]}>
                친구 추가하기
              </Text>
              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: T.inputBg,
                    color: T.ink,
                    borderColor: T.ink,
                  },
                ]}
                value={searchId}
                onChangeText={setSearchId}
                placeholder="친구의 닉네임!"
                placeholderTextColor={isDark ? "#888" : "#ccc"}
                autoCapitalize="none"
              />
              {searchError ? (
                <Text style={[styles.errorText, { color: T.error }]}>
                  {searchError}
                </Text>
              ) : null}
              {isSuccess ? (
                <Text style={[styles.errorText, { color: T.success }]}>
                  추가 성공! 이제 친구다!
                </Text>
              ) : null}

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={[styles.modalActionBtn, { borderColor: T.ink }]}
                  onPress={() => setIsSearchModalVisible(false)}
                >
                  <Text style={[styles.modalBtnText, { color: T.ink }]}>
                    닫기
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalActionBtn,
                    { backgroundColor: T.highlighter, borderColor: T.ink },
                  ]}
                  onPress={handleSearchFriend}
                  disabled={isSearching}
                >
                  {isSearching ? (
                    <ActivityIndicator size="small" color="#1a1a1a" />
                  ) : (
                    <Text style={[styles.modalBtnText, { color: "#1a1a1a" }]}>
                      찾기
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  fixedTopContainer: { zIndex: 100 },
  fixedHeader: { paddingTop: 10 },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    alignItems: "flex-end",
  },
  tab: {
    borderWidth: 2,
    borderBottomWidth: 0,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 35,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 5,
    marginBottom: -2,
  },
  activeTab: { zIndex: 10 },
  inactiveTab: {
    backgroundColor: "rgba(150,150,150,0.1)",
    borderColor: "#a1a1a1",
  },
  tabText: { fontFamily: "Gaegu_700Bold", fontSize: 16 },
  headerLine: { height: 2, width: "100%", zIndex: 5 },
  titleFixedContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 5,
    marginTop: 10,
  },
  profileRow: { flexDirection: "row", alignItems: "flex-start" },
  stickFigure: {
    width: 50,
    height: 50,
    borderWidth: 2,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: { flex: 1, marginLeft: 12 },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(150,150,150,0.3)",
  },
  statusDisplay: { fontFamily: "Gaegu_400Regular", fontSize: 18, flex: 1 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchLabel: { fontFamily: "Gaegu_400Regular", fontSize: 14 },
  sectionTitle: {
    fontFamily: "Gaegu_700Bold",
    fontSize: 18,
    textDecorationLine: "underline",
  },
  friendListScroll: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
  emptyContainer: {
    marginTop: 100,
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    fontFamily: "Gaegu_400Regular",
    fontSize: 18,
    textAlign: "center",
    opacity: 0.6,
  },
  friendCard: {
    borderWidth: 2,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
  },
  friendMain: { flex: 1 },
  friendHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  friendTitleRow: { flexDirection: "row", alignItems: "center" },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  friendName: { fontFamily: "Gaegu_700Bold", fontSize: 20, marginRight: 8 },
  badge: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  badgeText: { fontFamily: "Gaegu_700Bold", fontSize: 11, color: "#1a1a1a" },
  friendStatus: { fontFamily: "Gaegu_400Regular", fontSize: 14, opacity: 0.7 },
  fixedBottomContainer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  addBtn: {
    alignSelf: "center",
    width: "70%",
    borderWidth: 2,
    borderRadius: 50,
    paddingVertical: 12,
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.2,
  },
  addBtnText: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
  periodTabWrapper: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    gap: 10,
  },
  periodBtn: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderRadius: 20,
  },
  periodBtnText: { fontFamily: "Gaegu_700Bold", fontSize: 14 },
  statsScroll: { flex: 1, paddingHorizontal: 25 },
  statsSection: { alignItems: "center", marginTop: 20, marginBottom: 20 },
  statsTitle: { fontFamily: "Gaegu_700Bold", fontSize: 20 },
  totalTimeContainer: { position: "relative", marginTop: 5 },
  totalTimeText: { fontFamily: "Gaegu_700Bold", fontSize: 60, zIndex: 1 },
  titleHighlighter: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    height: 15,
    opacity: 0.6,
    transform: [{ rotate: "-1deg" }],
  },
  sectionMargin: { marginTop: 20 },
  subTitle: { fontFamily: "Gaegu_700Bold", fontSize: 22 },
  chartWrapper: { marginTop: 20, alignItems: "center" },
  chartLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: width - 60,
    marginTop: 10,
  },
  chartLabel: { fontFamily: "Gaegu_400Regular", fontSize: 14 },
  subjectCard: {
    borderWidth: 2,
    borderRadius: 15,
    padding: 20,
    marginTop: 15,
    marginBottom: 20,
    transform: [{ rotate: "0.5deg" }],
  },
  subjectRow: { marginBottom: 18 },
  subjectInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  subjectName: { fontFamily: "Gaegu_700Bold", fontSize: 20 },
  subjectTime: { fontFamily: "Gaegu_400Regular", fontSize: 16, opacity: 0.8 },
  subjectBarTrack: {
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  subjectBarFill: { height: "100%", borderRadius: 6, borderRightWidth: 2 },
  totalFooter: {
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
  },
  totalFooterText: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
  doneCard: {
    borderWidth: 2,
    borderRadius: 15,
    padding: 20,
    marginTop: 15,
    marginBottom: 20,
  },
  doneContent: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  progressCircleWrapper: { alignItems: "center", justifyContent: "center" },
  circleTextOverlay: { position: "absolute", alignItems: "center" },
  percentText: { fontFamily: "Gaegu_700Bold", fontSize: 24 },
  countText: { fontFamily: "Gaegu_400Regular", fontSize: 12 },
  characterContainer: { alignItems: "center" },
  speechBubble: {
    position: "absolute",
    top: -10,
    right: -40,
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 8,
    transform: [{ rotate: "12deg" }],
  },
  speechText: { fontFamily: "Gaegu_700Bold", fontSize: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "85%",
    borderWidth: 3,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
  },
  modalTitle: { fontFamily: "Gaegu_700Bold", fontSize: 22, marginBottom: 15 },
  modalInput: {
    width: "100%",
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    fontFamily: "Gaegu_400Regular",
    fontSize: 20,
    marginBottom: 10,
  },
  errorText: {
    fontFamily: "Gaegu_400Regular",
    fontSize: 14,
    marginBottom: 10,
    alignSelf: "flex-start",
    marginLeft: 5,
  },
  modalBtnRow: {
    flexDirection: "row",
    gap: 15,
    width: "100%",
    justifyContent: "center",
  },
  modalActionBtn: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  modalBtnText: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
  todoStatusDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  todoItemText: {
    flex: 1,
    fontFamily: "Gaegu_400Regular",
    fontSize: 18,
  },
  routineBadge: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  routineBadgeText: {
    fontSize: 10,
    fontFamily: "Gaegu_700Bold",
    color: "#888",
  },
  emptyTodo: {
    padding: 20,
    alignItems: "center",
  },
  emptyTodoText: {
    fontFamily: "Gaegu_400Regular",
    fontSize: 16,
    opacity: 0.5,
  },
  todoListCard: {
    borderWidth: 2,
    borderRadius: 15,
    padding: 15,
    marginTop: 10,
    // 종이 질감 효과
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
    elevation: 2,
  },
  todoItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
});
