// import { NavigationContainer } from "@react-navigation/native";
// import { createStackNavigator } from "@react-navigation/stack";
// import { registerRootComponent } from "expo";
// import { onAuthStateChanged } from "firebase/auth";
// import { doc, getDoc } from "firebase/firestore"; // 🔥 추가
// import { useEffect, useState } from "react";
// import { ActivityIndicator, View } from "react-native";

// // Firebase 설정 및 화면들 불러오기
// import TabNavigator from "./app/_layout";
// import { auth, db } from "./app/firebaseConfig"; // 🔥 db 추가
// import FindPwd from "./app/screen/findpwd";
// import GoalSetting from "./app/screen/goalsetting"; // 🔥 추가
// import Join from "./app/screen/join";
// import Login from "./app/screen/login";
// import Start from "./app/screen/start";
// import { TimeZoneProvider } from "./app/timeZoneContext";

// const Stack = createStackNavigator();

// // 1. 로그인하지 않은 사용자가 보게 될 화면들
// function AuthStack() {
//   return (
//     <Stack.Navigator screenOptions={{ headerShown: false }}>
//       <Stack.Screen name="Start" component={Start} />
//       <Stack.Screen name="Login" component={Login} />
//       <Stack.Screen name="Join" component={Join} />
//       <Stack.Screen name="FindPwd" component={FindPwd} />
//     </Stack.Navigator>
//   );
// }

// // 2. 가입은 했지만 목표 설정이 없는 유저를 위한 임시 스택
// function GoalStack() {
//   return (
//     <Stack.Navigator screenOptions={{ headerShown: false }}>
//       <Stack.Screen name="GoalSetting" component={GoalSetting} />
//     </Stack.Navigator>
//   );
// }

// function App() {
//   const [loading, setLoading] = useState(true);
//   const [user, setUser] = useState(null);
//   const [hasGoal, setHasGoal] = useState(false); // 🔥 목표 설정 여부 상태

//   useEffect(() => {
//     console.log("🧐 세션 및 목표 체크 시작...");

//     const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
//       if (currentUser) {
//         setUser(currentUser);

//         // 🔥 핵심: Firestore에서 goal 데이터가 있는지 확인
//         try {
//           const userRef = doc(db, "users", currentUser.uid);
//           const userSnap = await getDoc(userRef);

//           if (userSnap.exists() && userSnap.data().goal) {
//             setHasGoal(true);
//           } else {
//             setHasGoal(false);
//           }
//         } catch (error) {
//           console.log("목표 확인 중 에러:", error);
//           setHasGoal(false);
//         }
//       } else {
//         setUser(null);
//         setHasGoal(false);
//       }
//       setLoading(false);
//     });

//     return unsubscribe;
//   }, []);

//   if (loading) {
//     return (
//       <TimeZoneProvider>
//         <View
//           style={{
//             flex: 1,
//             justifyContent: "center",
//             alignItems: "center",
//             backgroundColor: "#fdfdfb",
//           }}
//         >
//           <ActivityIndicator size="large" color="#f2f20d" />
//         </View>
//       </TimeZoneProvider>
//     );
//   }

//   return (
//     <TimeZoneProvider>
//       <NavigationContainer>
//         {/* 1. 로그인 안 됨 -> AuthStack (시작화면)
//             2. 로그인 됨 & 목표 있음 -> TabNavigator (홈)
//             3. 로그인 됨 & 목표 없음 -> GoalStack (목표설정)
//         */}
//         {!user ? <AuthStack /> : hasGoal ? <TabNavigator /> : <GoalStack />}
//       </NavigationContainer>
//     </TimeZoneProvider>
//   );
// }

// registerRootComponent(App);
// import { NavigationContainer } from "@react-navigation/native";
// import { createStackNavigator } from "@react-navigation/stack";
// import { registerRootComponent } from "expo";
// import { onAuthStateChanged } from "firebase/auth";
// import { useEffect, useState } from "react";
// import { ActivityIndicator, View } from "react-native";

// // Firebase 설정 및 화면들 불러오기
// import TabNavigator from "./app/_layout"; // 기존 탭바
// import { auth } from "./app/firebaseConfig";
// import FindPwd from "./app/screen/findpwd";
// import FirstGoalSetting from "./app/screen/firstgoalsetting";
// import Join from "./app/screen/join";
// import Login from "./app/screen/login"; // 로그인 화면
// import Start from "./app/screen/start"; // 시작 화면
// import { TimeZoneProvider } from "./app/timeZoneContext";

// const Stack = createStackNavigator();

// // 1. 로그인하지 않은 사용자가 보게 될 화면들 (Stack)
// function AuthStack() {
//   return (
//     <TimeZoneProvider>
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         <Stack.Screen name="Start" component={Start} />
//         <Stack.Screen name="Login" component={Login} />
//         <Stack.Screen name="Join" component={Join} />
//         <Stack.Screen name="FindPwd" component={FindPwd} />
//         <Stack.Screen name="FirstGoalSetting" component={FirstGoalSetting} />
//       </Stack.Navigator>
//     </TimeZoneProvider>
//   );
// }

// function App() {
//   const [loading, setLoading] = useState(true);
//   const [user, setUser] = useState(null);

//   // useEffect(() => {
//   //   // 2. 앱 실행 시 Firebase가 로그인 세션을 확인합니다.
//   //   const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
//   //     setUser(currentUser); // 세션이 있으면 user에 정보 담김
//   //     setLoading(false); // 확인 완료 후 로딩 종료
//   //   });

//   //   return unsubscribe;
//   // }, []);
//   useEffect(() => {
//     console.log("🧐 자동 로그인 체크 시작...");

//     const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
//       if (currentUser) {
//         console.log("✅ 저장된 유저 세션 발견!");
//         console.log("📧 이메일:", currentUser.email);
//         console.log("🆔 UID:", currentUser.uid);
//         setUser(currentUser);
//       } else {
//         console.log("❌ 저장된 세션 없음 (로그인 필요)");
//         setUser(null);
//       }
//       setLoading(false);
//     });

//     return unsubscribe;
//   }, []);
//   // 3. 확인 중일 때 보여줄 로딩 창 (윔피키드 스타일 배경색 적용)
//   if (loading) {
//     return (
//       <TimeZoneProvider>
//         <View
//           style={{
//             flex: 1,
//             justifyContent: "center",
//             alignItems: "center",
//             backgroundColor: "#fdfdfb",
//           }}
//         >
//           <ActivityIndicator size="large" color="#f2f20d" />
//         </View>
//       </TimeZoneProvider>
//     );
//   }

//   return (
//     <TimeZoneProvider>
//       <NavigationContainer>
//         {/* 4. 유저 정보가 있으면 탭바를, 없으면 인증 스택을 보여줍니다. */}
//         {user ? <TabNavigator /> : <AuthStack />}
//       </NavigationContainer>
//     </TimeZoneProvider>
//   );
// }

// registerRootComponent(App);
import { NavigationContainer } from "@react-navigation/native";
import { registerRootComponent } from "expo";
import RootLayout from "./app/_layout"; // 모든 네비게이션이 들어있는 layout
import { TimeZoneProvider } from "./app/timeZoneContext";

function App() {
  return (
    <TimeZoneProvider>
      <NavigationContainer>
        {/* 모든 로그인 체크와 화면 분기는 여기서 관리함 */}
        <RootLayout />
      </NavigationContainer>
    </TimeZoneProvider>
  );
}

registerRootComponent(App);
