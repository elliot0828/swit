// import {
//   Gaegu_400Regular,
//   Gaegu_700Bold,
//   useFonts,
// } from "@expo-google-fonts/gaegu";
// import { MaterialIcons } from "@expo/vector-icons";
// import { useRoute } from "@react-navigation/native";
// import { useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Dimensions,
//   ScrollView,
//   StyleSheet,
//   Text,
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
//   collection,
//   doc,
//   getDoc,
//   getDocs,
//   onSnapshot,
//   query,
//   updateDoc,
//   where,
// } from "firebase/firestore";
// import { auth, db } from "../firebaseConfig";

// const { width } = Dimensions.get("window");

// export default function FriendStat({ navigation }) {
//   const route = useRoute();
//   const { friendUid, friendName } = route.params || {};
//   console.log(friendUid, friendName);
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [myNickname, setMyNickname] = useState("익명");
//   const [statusMsg, setStatusMsg] = useState("");

//   const [isShareTodo, setIsShareTodo] = useState(false);
//   const [activeTab, setActiveTab] = useState("diary");
//   const [isModalVisible, setIsModalVisible] = useState(false);
//   const [friendShareTodo, setFriendShareTodo] = useState(true);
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
//   const isDark = colorScheme === "dark";

//   let [fontsLoaded] = useFonts({
//     Gaegu_400Regular,
//     Gaegu_700Bold,
//   });

//   const T = {
//     bg: isDark ? "#121212" : "#fdfdfb",
//     ink: isDark ? "#ffffff" : "#1a1a1a",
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
//       const fDoc = doc(db, "users", friendUid);
//       const fRef = await getDoc(fDoc);
//       const share = fRef.data().isShareTodo;

//       setFriendShareTodo(share);

//       const routineRef = doc(db, "users", friendUid, "config", "routines");
//       const routineSnap = await getDoc(routineRef);
//       const masterRoutines = routineSnap.exists()
//         ? routineSnap.data().list || []
//         : [];

//       const q = query(
//         collection(db, "users", friendUid, "dailyStats"),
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
//             setStatusMsg(data.statusMsg || "무엇을 위해!");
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
//               <View
//                 onPress={() => setActiveTab("diary")}
//                 style={[
//                   styles.tab,
//                   { borderColor: T.ink },
//                   activeTab === "diary"
//                     ? [styles.activeTab, { backgroundColor: T.highlighter }]
//                     : styles.inactiveTab,
//                 ]}
//               >
//                 <Text style={[styles.tabText, { color: T.ink }]}>
//                   {friendName}의 찬란한 기록
//                 </Text>
//               </View>
//             </View>
//             <View style={[styles.headerLine, { backgroundColor: T.ink }]} />
//           </View>
//         </View>

//         <>
//           <View style={styles.periodTabWrapper}>
//             {["week", "month", "all"].map((p) => (
//               <TouchableOpacity
//                 key={p}
//                 onPress={() => setStatsPeriod(p)}
//                 style={[
//                   styles.periodBtn,
//                   { borderColor: T.ink },
//                   statsPeriod === p && { backgroundColor: T.ink },
//                 ]}
//               >
//                 <Text
//                   style={[
//                     styles.periodBtnText,
//                     { color: statsPeriod === p ? T.bg : T.ink },
//                   ]}
//                 >
//                   {p === "week"
//                     ? "최근 7일"
//                     : p === "month"
//                       ? "최근 30일"
//                       : "전체"}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </View>
//           <ScrollView
//             style={styles.statsScroll}
//             showsVerticalScrollIndicator={false}
//           >
//             <View style={styles.statsSection}>
//               <Text style={[styles.statsTitle, { color: T.ink, opacity: 0.7 }]}>
//                 {periodStats.title}
//               </Text>
//               <View style={styles.totalTimeContainer}>
//                 <Text style={[styles.totalTimeText, { color: T.ink }]}>
//                   {periodStats.total}
//                 </Text>
//                 <View
//                   style={[
//                     styles.titleHighlighter,
//                     { backgroundColor: T.highlighter },
//                   ]}
//                 />
//               </View>
//             </View>

//             <View style={styles.sectionMargin}>
//               <Text style={[styles.subTitle, { color: T.ink }]}>
//                 집중 시간 추이
//               </Text>

//               <View style={styles.chartWrapper}>
//                 {/* 데이터가 있을 때만 렌더링 */}
//                 {weeklyData && weeklyData.length > 0 ? (
//                   <>
//                     <Svg
//                       width={width - 60}
//                       height="100"
//                       viewBox={`0 0 ${chartWidth} 100`}
//                     >
//                       {/* 가이드 라인 (배경 점선) */}
//                       <Line
//                         x1="0"
//                         y1="80"
//                         x2={chartWidth}
//                         y2="80"
//                         stroke={isDark ? "#333" : "#ddd"}
//                         strokeDasharray="4"
//                       />
//                       <Line
//                         x1="0"
//                         y1="40"
//                         x2={chartWidth}
//                         y2="40"
//                         stroke={isDark ? "#333" : "#ddd"}
//                         strokeDasharray="4"
//                       />

//                       {/* 꺾은선 그래프 */}
//                       {weeklyData.length > 1 && (
//                         <Polyline
//                           points={chartPoints}
//                           fill="none"
//                           stroke={T.ink}
//                           strokeWidth="3"
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                         />
//                       )}

//                       {/* 점(Circle) 찍기 */}
//                       {weeklyData.map((d, i) => {
//                         const x = (i / (weeklyData.length - 1)) * chartWidth;
//                         const y =
//                           chartHeight -
//                           (d.rawTime / maxTime) * (chartHeight - topPadding);
//                         return (
//                           <Circle
//                             key={`dot-${i}`}
//                             cx={x}
//                             cy={y}
//                             r={d.highlight ? 5 : 4}
//                             fill={d.highlight ? T.highlighter : T.ink}
//                             stroke={T.ink}
//                             strokeWidth={d.highlight ? 1.5 : 0}
//                           />
//                         );
//                       })}
//                     </Svg>

//                     {/* 🔥 X축 라벨: 요일 대신 날짜(MM-DD) 표시 */}
//                     <View style={styles.chartLabelRow}>
//                       {weeklyData.map((d, i) => {
//                         // 데이터가 많을 때(한달치) 글자가 겹치지 않도록 필터링 가능
//                         // 만약 한달치면 3~4일에 한 번만 텍스트를 보여주는 식으로 커스텀도 가능합니다.
//                         return (
//                           <Text
//                             key={`label-${i}`}
//                             style={[
//                               styles.chartLabel,
//                               {
//                                 color: T.ink,
//                                 fontWeight: d.highlight ? "bold" : "normal",
//                                 // 날짜(01-27)는 5글자라 글자 크기를 살짝 줄이는 게 안전합니다.
//                                 fontSize: 14,
//                               },
//                             ]}
//                           >
//                             {d.label}
//                           </Text>
//                         );
//                       })}
//                     </View>
//                   </>
//                 ) : (
//                   <ActivityIndicator size="small" color={T.ink} />
//                 )}
//               </View>
//             </View>
//             <View style={styles.sectionMargin}>
//               <Text style={[styles.subTitle, { color: T.ink }]}>
//                 과목별 집중 시간
//               </Text>
//               <View
//                 style={[
//                   styles.subjectCard,
//                   { borderColor: T.ink, backgroundColor: "#fff" },
//                 ]}
//               >
//                 {subjectData.length > 0 ? (
//                   subjectData.map((item, idx) => (
//                     <View key={idx} style={styles.subjectRow}>
//                       <View style={styles.subjectInfo}>
//                         <Text style={[styles.subjectName, { color: T.ink }]}>
//                           {item.name}
//                         </Text>
//                         <Text style={[styles.subjectTime, { color: T.ink }]}>
//                           {item.time}
//                         </Text>
//                       </View>
//                       <View
//                         style={[
//                           styles.subjectBarTrack,
//                           { backgroundColor: "#f0f0f0" },
//                         ]}
//                       >
//                         <View
//                           style={[
//                             styles.subjectBarFill,
//                             {
//                               width: item.percent,
//                               backgroundColor: T.highlighter,
//                               borderColor: T.ink,
//                             },
//                           ]}
//                         />
//                       </View>
//                     </View>
//                   ))
//                 ) : (
//                   <Text
//                     style={{
//                       fontFamily: "Gaegu_400Regular",
//                       textAlign: "center",
//                     }}
//                   >
//                     데이터가 아직 없어요!
//                   </Text>
//                 )}
//                 <View style={[styles.totalFooter, { borderTopColor: T.ink }]}>
//                   <Text style={[styles.totalFooterText, { color: T.ink }]}>
//                     총 {periodStats.total} 집중했어요!
//                   </Text>
//                 </View>
//               </View>
//             </View>
//             <Text style={[styles.subTitle, { color: T.ink, marginBottom: 15 }]}>
//               완료한 할 일
//             </Text>
//             <View
//               style={[
//                 styles.doneCard,
//                 {
//                   borderColor: T.ink,
//                   backgroundColor: "rgba(255,255,255,0.5)",
//                 },
//               ]}
//             >
//               <View style={styles.doneContent}>
//                 <View style={styles.progressCircleWrapper}>
//                   <Svg width="100" height="100" viewBox="0 0 100 100">
//                     <Circle
//                       cx="50"
//                       cy="50"
//                       r="40"
//                       stroke="#eee"
//                       strokeWidth="8"
//                       fill="none"
//                     />
//                     <Circle
//                       cx="50"
//                       cy="50"
//                       r="40"
//                       stroke={T.ink}
//                       strokeWidth="8"
//                       fill="none"
//                       strokeDasharray="251.2"
//                       strokeDashoffset={
//                         251.2 - 251.2 * (todayProgress.percent / 100)
//                       }
//                       strokeLinecap="round"
//                       transform="rotate(-90 50 50)"
//                     />
//                   </Svg>
//                   <View style={styles.circleTextOverlay}>
//                     <Text style={[styles.percentText, { color: T.ink }]}>
//                       {todayProgress.percent}%
//                     </Text>
//                     <Text
//                       style={[styles.countText, { color: T.ink, opacity: 0.6 }]}
//                     >
//                       {todayProgress.done} / {todayProgress.total}
//                     </Text>
//                   </View>
//                 </View>
//                 <View style={styles.characterContainer}>
//                   <Svg width="70" height="90" viewBox="0 0 100 120">
//                     <Circle
//                       cx="50"
//                       cy="30"
//                       r="20"
//                       stroke="black"
//                       strokeWidth="2"
//                       fill="none"
//                     />
//                     <Path
//                       d="M45,10 Q50,0 55,10"
//                       stroke="black"
//                       strokeWidth="1.5"
//                       fill="none"
//                     />
//                     <Circle cx="42" cy="28" r="2" fill="black" />
//                     <Circle cx="58" cy="28" r="2" fill="black" />
//                     <Path
//                       d="M40,42 Q50,48 60,42"
//                       stroke="black"
//                       strokeWidth="2"
//                       fill="none"
//                     />
//                     <Path
//                       d="M50,50 L50,90 M50,65 L30,75 M50,65 L70,75 M50,90 L35,115 M50,90 L65,115"
//                       stroke="black"
//                       strokeWidth="2"
//                       fill="none"
//                     />
//                   </Svg>
//                   <View
//                     style={[
//                       styles.speechBubble,
//                       { backgroundColor: T.highlighter, borderColor: T.ink },
//                     ]}
//                   >
//                     <Text style={styles.speechText}>조금만 더!</Text>
//                   </View>
//                 </View>
//               </View>
//               {/* --- 할 일 리스트 섹션 추가 --- */}
//               <View style={styles.sectionMargin}>
//                 <Text style={[styles.subTitle, { color: T.ink }]}>
//                   세부 할 일 현황
//                 </Text>
//                 <View style={[styles.todoListCard, { borderColor: T.ink }]}>
//                   {friendShareTodo ? (
//                     // ✅ 공개 상태일 때
//                     <View style={{ maxHeight: 180 }}>
//                       <ScrollView
//                         showsVerticalScrollIndicator={false}
//                         nestedScrollEnabled={true}
//                       >
//                         {periodStats.todoList?.length > 0 ? (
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
//                                     color: T.ink,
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
//                   ) : (
//                     // 🔒 비공개 상태일 때
//                     <View style={[styles.emptyTodo, { paddingVertical: 30 }]}>
//                       <MaterialIcons
//                         name="lock-outline"
//                         size={28}
//                         color={T.ink}
//                         style={{ opacity: 0.4, marginBottom: 8 }}
//                       />
//                       <Text
//                         style={[
//                           styles.emptyTodoText,
//                           { color: T.ink, textAlign: "center" },
//                         ]}
//                       >
//                         친구가 할 일 목록을{"\n"}공유하고 싶지 않아 해요!
//                       </Text>
//                     </View>
//                   )}
//                 </View>
//               </View>
//             </View>
//           </ScrollView>
//           <TouchableOpacity
//             style={[styles.addBtn, { borderColor: T.ink, marginTop: 10 }]}
//             onPress={() => navigation.goBack()}
//           >
//             <Text style={[styles.addBtnText, { color: T.ink }]}>돌아가기</Text>
//           </TouchableOpacity>
//         </>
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

//   fixedBottomContainer: {
//     paddingHorizontal: 20,
//     paddingTop: 10,
//     paddingBottom: 10,
//   },
//   addBtn: {
//     alignSelf: "center",
//     width: "50%",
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
import { useRoute } from "@react-navigation/native";
import { useEffect, useState } from "react";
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
import Svg, { Circle, Line, Path, Polyline } from "react-native-svg";

// 🔥 Firebase 설정
import { onAuthStateChanged } from "firebase/auth";
import {
  arrayRemove,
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

export default function FriendStat({ navigation }) {
  const route = useRoute();
  const { friendUid, friendName } = route.params || {};
  console.log(friendUid, friendName);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myNickname, setMyNickname] = useState("익명");
  const [statusMsg, setStatusMsg] = useState("");

  const [isShareTodo, setIsShareTodo] = useState(false);
  const [activeTab, setActiveTab] = useState("diary");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [friendShareTodo, setFriendShareTodo] = useState(true);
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
  // const isDark = true;
  let [fontsLoaded] = useFonts({
    Gaegu_400Regular,
    Gaegu_700Bold,
  });

  const T = {
    bg: isDark ? "#121212" : "#fdfdfb",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    highlighter: isDark ? "#fff34d" : "#fff34d", // 다크모드에서 조금 더 진한 노랑
    line: isDark ? "#34495e" : "#e1eaf7",
    paper: isDark ? "#1e1e1e" : "#ffffff",
    cardBg: isDark ? "rgba(255,255,255,0.05)" : "#ffffff", // 카드 배경 다크모드 대응
    yellow: "#ffed4a",
    error: isDark ? "#ff6b6b" : "#ff4d4d",
    success: "#2ecc71",
    warning: "#f39c12",
  };

  useEffect(() => {
    let interval = null;

    // 1. 유저가 있고 'diary' 탭일 때만 실행
    if (user && activeTab === "diary") {
      // 진입 시 즉시 실행
      fetchStatistics();

      // 2. 주기적으로 실행 (예: 60초마다 갱신)
      interval = setInterval(() => {
        console.log("주기적 통계 업데이트 실행 중...");
        fetchStatistics();
      }, 60000); // 60000ms = 1분
    }

    return () => {
      if (interval) {
        clearInterval(interval);
        console.log("통계 업데이트 중지");
      }
    };
  }, [user, activeTab, statsPeriod]); // 이 값들이 바뀔 때마다 타이머를 새로 설정함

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
      const fDoc = doc(db, "users", friendUid);
      const fRef = await getDoc(fDoc);
      const share = fRef.data().isShareTodo;

      setFriendShareTodo(share);

      const routineRef = doc(db, "users", friendUid, "config", "routines");
      const routineSnap = await getDoc(routineRef);
      const masterRoutines = routineSnap.exists()
        ? routineSnap.data().list || []
        : [];

      const q = query(
        collection(db, "users", friendUid, "dailyStats"),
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

        // 1. 내 문서 감시 (친구 UID 리스트를 가져오기 위함)
        const unsubscribeMyDoc = onSnapshot(userDocRef, async (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setMyNickname(data.nickname || "나는 누구인가...!");
            setStatusMsg(data.statusMsg || "무엇을 위해!");
            setIsShareTodo(data.isShareTodo || false);

            const friendUids = data.friends || [];

            if (friendUids.length > 0) {
              const now = new Date();
              const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

              // 2. 🔥 각 UID를 순회하며 개별적으로 데이터 존재 확인
              try {
                const friendDataPromises = friendUids.map(async (fUid) => {
                  // 친구의 메인 문서 참조
                  const fDocRef = doc(db, "users", fUid);
                  const fDocSnap = await getDoc(fDocRef);

                  // 유저가 삭제되었거나 존재하지 않는 경우 (undefined 방지)
                  if (!fDocSnap.exists()) {
                    return null;
                  }

                  const friendBaseData = fDocSnap.data();

                  // 친구의 오늘 통계 문서 참조
                  const statRef = doc(
                    db,
                    "users",
                    fUid,
                    "dailyStats",
                    todayStr,
                  );
                  const statSnap = await getDoc(statRef);
                  const statData = statSnap.data() || {};

                  // 진행률 계산 로직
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

                // 3. 모든 비동기 작업 완료 기다림
                const results = await Promise.all(friendDataPromises);
                console.log(results);
                // 4. 🔥 null(존재하지 않는 유저) 제거 및 정렬
                const validFriends = results
                  .filter((f) => f !== null && f !== undefined)
                  .sort(
                    (a, b) =>
                      (b.isActive ? 1 : 0) - (a.isActive ? 1 : 0) ||
                      b.todayTotal - a.todayTotal,
                  );

                setFriendList(validFriends);

                // [추가] 만약 삭제된 유저가 있다면 내 리스트에서도 정리 (선택 사항)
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

  // Polyline용 포인트들 미리 계산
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
              <View
                onPress={() => setActiveTab("diary")}
                style={[
                  styles.tab,
                  { borderColor: T.ink },
                  activeTab === "diary"
                    ? [styles.activeTab, { backgroundColor: T.highlighter }]
                    : styles.inactiveTab,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color:
                        isDark && activeTab === "diary" ? "#1a1a1a" : T.ink,
                    },
                  ]}
                >
                  {friendName}의 찬란한 기록
                </Text>
              </View>
            </View>
            <View style={[styles.headerLine, { backgroundColor: T.ink }]} />
          </View>
        </View>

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
              <Text style={[styles.statsTitle, { color: T.ink, opacity: 0.7 }]}>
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
                {/* 데이터가 있을 때만 렌더링 */}
                {weeklyData && weeklyData.length > 0 ? (
                  <>
                    <Svg
                      width={width - 60}
                      height="100"
                      viewBox={`0 0 ${chartWidth} 100`}
                    >
                      {/* 가이드 라인 (배경 점선) */}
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

                      {/* 꺾은선 그래프 */}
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

                      {/* 점(Circle) 찍기 */}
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

                    {/* 🔥 X축 라벨: 요일 대신 날짜(MM-DD) 표시 */}
                    <View style={styles.chartLabelRow}>
                      {weeklyData.map((d, i) => {
                        return (
                          <Text
                            key={`label-${i}`}
                            style={[
                              styles.chartLabel,
                              {
                                color: T.ink,
                                fontWeight: d.highlight ? "bold" : "normal",
                                fontSize: 14,
                              },
                            ]}
                          >
                            {d.label}
                          </Text>
                        );
                      })}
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
            <Text style={[styles.subTitle, { color: T.ink, marginBottom: 15 }]}>
              완료한 할 일
            </Text>
            <View
              style={[
                styles.doneCard,
                {
                  borderColor: T.ink,
                  backgroundColor: T.cardBg,
                },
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
                      style={[styles.countText, { color: T.ink, opacity: 0.6 }]}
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
                      { backgroundColor: T.highlighter, borderColor: T.ink },
                    ]}
                  >
                    <Text style={[styles.speechText, { color: "#1a1a1a" }]}>
                      조금만 더!
                    </Text>
                  </View>
                </View>
              </View>
              {/* --- 할 일 리스트 섹션 추가 --- */}
              <View style={styles.sectionMargin}>
                <Text style={[styles.subTitle, { color: T.ink }]}>
                  세부 할 일 현황
                </Text>
                <View
                  style={[
                    styles.todoListCard,
                    { borderColor: T.ink, backgroundColor: T.paper },
                  ]}
                >
                  {friendShareTodo ? (
                    // ✅ 공개 상태일 때
                    <View style={{ maxHeight: 180 }}>
                      <ScrollView
                        showsVerticalScrollIndicator={false}
                        nestedScrollEnabled={true}
                      >
                        {periodStats.todoList?.length > 0 ? (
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
                                      : isDark
                                        ? "#333"
                                        : "#eee",
                                    borderColor: T.ink,
                                  },
                                ]}
                              >
                                {todo.completed && (
                                  <MaterialIcons
                                    name="check"
                                    size={12}
                                    color="#1a1a1a"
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
                                numberOfLines={1}
                                ellipsizeMode="tail"
                              >
                                {todo.text}
                              </Text>

                              {todo.isRoutine && (
                                <View
                                  style={[
                                    styles.routineBadge,
                                    {
                                      backgroundColor: isDark
                                        ? "#333"
                                        : "#f0f0f0",
                                      borderColor: T.line,
                                    },
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.routineBadgeText,
                                      { color: isDark ? "#aaa" : "#888" },
                                    ]}
                                  >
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
                  ) : (
                    // 🔒 비공개 상태일 때
                    <View style={[styles.emptyTodo, { paddingVertical: 30 }]}>
                      <MaterialIcons
                        name="lock-outline"
                        size={28}
                        color={T.ink}
                        style={{ opacity: 0.4, marginBottom: 8 }}
                      />
                      <Text
                        style={[
                          styles.emptyTodoText,
                          { color: T.ink, textAlign: "center" },
                        ]}
                      >
                        친구가 할 일 목록을{"\n"}공유하고 싶지 않아 해요!
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </ScrollView>
          <TouchableOpacity
            style={[
              styles.addBtn,
              {
                backgroundColor: T.bg,
                borderColor: T.ink,
                marginTop: 10,
                marginBottom: 20,
              },
            ]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.addBtnText, { color: T.ink }]}>돌아가기</Text>
          </TouchableOpacity>
        </>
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
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  statusDisplay: { fontFamily: "Gaegu_400Regular", fontSize: 18, flex: 1 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchLabel: { fontFamily: "Gaegu_400Regular", fontSize: 13 },
  titleFixedContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 5,
  },
  sectionTitle: {
    fontFamily: "Gaegu_700Bold",
    fontSize: 18,
    textDecorationLine: "underline",
  },

  fixedBottomContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  addBtn: {
    alignSelf: "center",
    width: "50%",
    borderWidth: 2,
    borderRadius: 50,
    paddingVertical: 10,
    alignItems: "center",
    elevation: 5,
  },
  addBtnText: { fontFamily: "Gaegu_700Bold", fontSize: 18 },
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
  barContainer: { marginTop: 15 },
  barRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  barLabel: { width: 60, fontFamily: "Gaegu_400Regular", fontSize: 16 },
  barTrack: {
    flex: 1,
    height: 24,
    borderWidth: 2,
    borderRadius: 5,
    overflow: "hidden",
    marginHorizontal: 10,
  },
  barFill: { height: "100%" },
  barValue: {
    width: 40,
    fontFamily: "Gaegu_700Bold",
    fontSize: 16,
    textAlign: "right",
  },
  doneCard: {
    borderWidth: 2,
    borderRadius: 15,
    padding: 20,
    marginTop: 0,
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
  chartWrapper: { marginTop: 20, alignItems: "center" },
  chartLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: width - 60,
    marginTop: 10,
  },
  chartLabel: { fontFamily: "Gaegu_400Regular", fontSize: 14 },
  quoteContainer: { marginTop: 40, marginBottom: 60 },
  quoteHeader: {
    fontFamily: "Gaegu_700Bold",
    fontSize: 24,
    borderBottomWidth: 2,
    alignSelf: "flex-start",
    marginBottom: 15,
  },
  quoteBox: { borderWidth: 2, padding: 20, transform: [{ rotate: "-0.5deg" }] },
  quoteText: { fontFamily: "Gaegu_400Regular", fontSize: 19, lineHeight: 28 },
  quoteFooter: {
    textAlign: "right",
    marginTop: 15,
    fontFamily: "Gaegu_400Regular",
    opacity: 0.6,
  },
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
    backgroundColor: "#fff",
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
  subjectCard: {
    borderWidth: 2,
    borderRadius: 15,
    padding: 20,
    marginTop: 15,
    marginBottom: 20,
    transform: [{ rotate: "0.5deg" }],
  },
  subjectRow: {
    marginBottom: 18,
  },
  subjectInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  subjectName: {
    fontFamily: "Gaegu_700Bold",
    fontSize: 20,
  },
  subjectTime: {
    fontFamily: "Gaegu_400Regular",
    fontSize: 16,
    opacity: 0.8,
  },
  subjectBarTrack: {
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  subjectBarFill: {
    height: "100%",
    borderRadius: 6,
    borderRightWidth: 2,
  },
  totalFooter: {
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
  },
  totalFooterText: {
    fontFamily: "Gaegu_700Bold",
    fontSize: 18,
  },
  todoListCard: {
    borderWidth: 2,
    borderRadius: 15,
    padding: 15,
    marginTop: 10,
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
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
  },
  routineBadgeText: {
    fontSize: 10,
    fontFamily: "Gaegu_700Bold",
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
});
