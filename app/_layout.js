// import { MaterialIcons } from "@expo/vector-icons";
// import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// import { createStackNavigator } from "@react-navigation/stack";
// import { onAuthStateChanged } from "firebase/auth";
// import React, { useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Platform,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   useColorScheme,
//   View,
// } from "react-native";

// // 🔥 dayjs 설정 추가
// import dayjs from "dayjs";
// import "dayjs/locale/ko";
// import timezone from "dayjs/plugin/timezone";
// import utc from "dayjs/plugin/utc";

// import { auth } from "./firebaseConfig";
// import { useTimeZone } from "./timeZoneContext";

// // 화면들
// import Buddy from "./screen/buddy";
// import Calendar from "./screen/calendar";
// import FindPwd from "./screen/findpwd";
// import FriendStat from "./screen/friendstat";
// import GoalSetting from "./screen/goalsetting";
// import Join from "./screen/join";
// import Login from "./screen/login";
// import Main from "./screen/main";
// import Setting from "./screen/setting";
// import Start from "./screen/start";
// import Todo from "./screen/todo";
// // 🔥 dayjs 플러그인 초기화
// dayjs.extend(utc);
// dayjs.extend(timezone);
// dayjs.locale("ko");

// const Stack = createStackNavigator();
// const Tab = createBottomTabNavigator();

// // 1️⃣ 커스텀 탭바
// const CustomTabBar = ({ state, descriptors, navigation }) => {
//   const { timeZone } = useTimeZone();

//   // 🔥 타임존에 맞춘 오늘 날짜 정보를 컴포넌트 내부에서 계산 (안전함)
//   const today = timeZone
//     ? dayjs().tz(timeZone).format("YYYY-MM-DD")
//     : dayjs().format("YYYY-MM-DD");
//   const dayName = timeZone
//     ? dayjs().tz(timeZone).format("ddd")
//     : dayjs().format("ddd");

//   const colorScheme = useColorScheme();
//   //const isDark = colorScheme === "dark";
//   const isDark = true;
//   const T = {
//     navBg: isDark ? "#1e1e1e" : "#ffffff",
//     ink: isDark ? "#ffffff" : "#1a1a1a",
//     yellow: "#ffed4a",
//   };

//   const visibleRoutes = state.routes.filter(
//     (route) => route.name !== "Calendar",
//   );

//   return (
//     <View
//       style={[
//         styles.navContainer,
//         { backgroundColor: T.navBg, borderTopColor: T.ink },
//       ]}
//     >
//       {visibleRoutes.map((route, index) => {
//         const isFocused =
//           state.index === state.routes.findIndex((r) => r.name === route.name);

//         const labels = ["할 일", "홈", "기록"];
//         const icons = ["list", "home", "bar-chart"];

//         const onPress = () => {
//           const event = navigation.emit({
//             type: "tabPress",
//             target: route.key,
//           });
//           if (!isFocused && !event.defaultPrevented) {
//             navigation.navigate(route.name);
//           }
//         };

//         return (
//           <TouchableOpacity
//             key={route.key} // index 대신 고유한 route.key 권장
//             onPress={onPress}
//             style={styles.navItem}
//           >
//             <View
//               style={[
//                 styles.iconBox,
//                 { borderColor: T.ink },
//                 isFocused && {
//                   backgroundColor: T.yellow,

//                   elevation: 5,
//                 },
//               ]}
//             >
//               <MaterialIcons name={icons[index]} size={24} color={T.ink} />
//             </View>
//             <Text
//               style={[
//                 styles.navLabel,
//                 { color: T.ink, opacity: isFocused ? 1 : 0.5 },
//               ]}
//             >
//               {labels[index]}
//             </Text>
//           </TouchableOpacity>
//         );
//       })}
//     </View>
//   );
// };

// // 2️⃣ 메인 탭 네비게이터
// const TabNavigator = () => {
//   return (
//     <Tab.Navigator
//       initialRouteName="홈"
//       tabBar={(props) => <CustomTabBar {...props} />}
//       screenOptions={{ headerShown: false }}
//     >
//       <Tab.Screen name="할 일" component={Todo} />
//       <Tab.Screen name="홈" component={Main} />
//       <Tab.Screen name="소셜" component={Buddy} />
//     </Tab.Navigator>
//   );
// };

// // 3️⃣ 최종 레이아웃
// export default function TabNavigatorContainer() {
//   const [isLoading, setIsLoading] = useState(true);
//   const [user, setUser] = useState(null);

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
//       setUser(currentUser);
//       setIsLoading(false);
//     });
//     return unsubscribe;
//   }, []);

//   if (isLoading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#f2f20d" />
//       </View>
//     );
//   }

//   return (
//     <Stack.Navigator screenOptions={{ headerShown: false }}>
//       {user ? (
//         <>
//           <Stack.Screen name="MainTabs" component={TabNavigator} />
//           <Stack.Screen name="FriendStat" component={FriendStat} />
//           <Stack.Screen name="Setting" component={Setting} />
//           <Stack.Screen name="Calendar" component={Calendar} />
//           <Stack.Screen name="GoalSetting" component={GoalSetting} />
//         </>
//       ) : (
//         <>
//           <Stack.Screen name="Start" component={Start} />
//           <Stack.Screen name="Login" component={Login} />
//           <Stack.Screen name="Join" component={Join} />
//           <Stack.Screen name="FindPwd" component={FindPwd} />
//           <Stack.Screen name="GoalSetting" component={GoalSetting} />
//         </>
//       )}
//     </Stack.Navigator>
//   );
// }

// const styles = StyleSheet.create({
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#fdfdfb",
//   },
//   navContainer: {
//     flexDirection: "row",
//     borderTopWidth: 2,
//     paddingTop: 12,
//     paddingBottom: Platform.OS === "ios" ? 12 : 12, // iOS 하단 여백 최적화
//     justifyContent: "space-around",
//     alignItems: "center",
//   },
//   navItem: { alignItems: "center", justifyContent: "center" },
//   iconBox: {
//     width: 40,
//     height: 40,
//     borderWidth: 2,
//     borderRadius: 12,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 4,
//     borderBottomRightRadius: 4,
//     borderTopLeftRadius: 14,
//   },
//   navLabel: {
//     marginTop: 2,
//     fontSize: 16,
//     fontWeight: "bold",
//     letterSpacing: 0.5,
//     textTransform: "uppercase",
//     fontFamily: "Gaegu_700Bold", // 폰트 로드 여부 확인 필요
//   },
// });
import { MaterialIcons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { onAuthStateChanged } from "firebase/auth";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

// 🔥 dayjs 설정 추가
import dayjs from "dayjs";
import "dayjs/locale/ko";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

import { auth } from "./firebaseConfig";
import { useTimeZone } from "./timeZoneContext";

// 화면들
import Buddy from "./screen/buddy";
import Calendar from "./screen/calendar";
import FindPwd from "./screen/findpwd";
import FriendStat from "./screen/friendstat";
import GoalSetting from "./screen/goalsetting";
import Join from "./screen/join";
import Login from "./screen/login";
import Main from "./screen/main";
import Setting from "./screen/setting";
import Start from "./screen/start";
import Todo from "./screen/todo";

// 🔥 dayjs 플러그인 초기화
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale("ko");

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// 1️⃣ 커스텀 탭바
const CustomTabBar = ({ state, descriptors, navigation }) => {
  const { timeZone } = useTimeZone();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // 🔥 통합 테마 객체
  const T = {
    navBg: isDark ? "#1e1e1e" : "#ffffff",
    ink: isDark ? "#ffffff" : "#1a1a1a",
    yellow: "#ffed4a",
    border: isDark ? "#333333" : "#1a1a1a",
  };

  const visibleRoutes = state.routes.filter(
    (route) => route.name !== "Calendar",
  );

  return (
    <View
      style={[
        styles.navContainer,
        { backgroundColor: T.navBg, borderTopColor: T.border },
      ]}
    >
      {visibleRoutes.map((route, index) => {
        const isFocused =
          state.index === state.routes.findIndex((r) => r.name === route.name);

        const labels = ["할 일", "홈", "기록"];
        const icons = ["list", "home", "bar-chart"];

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={styles.navItem}
          >
            <View
              style={[
                styles.iconBox,
                { borderColor: T.ink },
                isFocused && {
                  backgroundColor: T.yellow,
                  elevation: 5,
                },
              ]}
            >
              <MaterialIcons
                name={icons[index]}
                size={24}
                color={isFocused && isDark ? "#1a1a1a" : T.ink}
              />
            </View>
            <Text
              style={[
                styles.navLabel,
                { color: T.ink, opacity: isFocused ? 1 : 0.5 },
              ]}
            >
              {labels[index]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// 2️⃣ 메인 탭 네비게이터
const TabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="홈"
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="할 일" component={Todo} />
      <Tab.Screen name="홈" component={Main} />
      <Tab.Screen name="소셜" component={Buddy} />
    </Tab.Navigator>
  );
};

// 3️⃣ 최종 레이아웃
export default function TabNavigatorContainer() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  if (isLoading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: isDark ? "#121212" : "#fdfdfb" },
        ]}
      >
        <ActivityIndicator size="large" color="#ffed4a" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="MainTabs" component={TabNavigator} />
          <Stack.Screen name="FriendStat" component={FriendStat} />
          <Stack.Screen name="Setting" component={Setting} />
          <Stack.Screen name="Calendar" component={Calendar} />
          <Stack.Screen name="GoalSetting" component={GoalSetting} />
        </>
      ) : (
        <>
          <Stack.Screen name="Start" component={Start} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Join" component={Join} />
          <Stack.Screen name="FindPwd" component={FindPwd} />
          <Stack.Screen name="GoalSetting" component={GoalSetting} />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  navContainer: {
    flexDirection: "row",
    borderTopWidth: 2,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 15 : 12, // iOS 하단 세이프 에어리어 고려
    justifyContent: "space-around",
    alignItems: "center",
  },
  navItem: { alignItems: "center", justifyContent: "center" },
  iconBox: {
    width: 40,
    height: 40,
    borderWidth: 2,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
    borderBottomRightRadius: 4,
    borderTopLeftRadius: 14,
  },
  navLabel: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    fontFamily: "Gaegu_700Bold",
  },
});
