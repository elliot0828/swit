import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { registerRootComponent } from "expo";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

// Firebase 설정 및 화면들 불러오기
import TabNavigator from "./app/_layout"; // 기존 탭바
import { auth } from "./app/firebaseConfig";
import FindPwd from "./app/screen/findpwd";
import Join from "./app/screen/join";
import Login from "./app/screen/login"; // 로그인 화면
import Start from "./app/screen/start"; // 시작 화면
import { TimeZoneProvider } from "./app/timeZoneContext";

const Stack = createStackNavigator();

// 1. 로그인하지 않은 사용자가 보게 될 화면들 (Stack)
function AuthStack() {
  return (
    <TimeZoneProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Start" component={Start} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Join" component={Join} />
        <Stack.Screen name="FindPwd" component={FindPwd} />
      </Stack.Navigator>
    </TimeZoneProvider>
  );
}

function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // useEffect(() => {
  //   // 2. 앱 실행 시 Firebase가 로그인 세션을 확인합니다.
  //   const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
  //     setUser(currentUser); // 세션이 있으면 user에 정보 담김
  //     setLoading(false); // 확인 완료 후 로딩 종료
  //   });

  //   return unsubscribe;
  // }, []);
  useEffect(() => {
    console.log("🧐 자동 로그인 체크 시작...");

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        console.log("✅ 저장된 유저 세션 발견!");
        console.log("📧 이메일:", currentUser.email);
        console.log("🆔 UID:", currentUser.uid);
        setUser(currentUser);
      } else {
        console.log("❌ 저장된 세션 없음 (로그인 필요)");
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);
  // 3. 확인 중일 때 보여줄 로딩 창 (윔피키드 스타일 배경색 적용)
  if (loading) {
    return (
      <TimeZoneProvider>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#fdfdfb",
          }}
        >
          <ActivityIndicator size="large" color="#f2f20d" />
        </View>
      </TimeZoneProvider>
    );
  }

  return (
    <TimeZoneProvider>
      <NavigationContainer>
        {/* 4. 유저 정보가 있으면 탭바를, 없으면 인증 스택을 보여줍니다. */}
        {user ? <TabNavigator /> : <AuthStack />}
      </NavigationContainer>
    </TimeZoneProvider>
  );
}

registerRootComponent(App);
