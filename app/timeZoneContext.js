import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import { createContext, useContext, useEffect, useState } from "react";
import { AppState } from "react-native";

const TimeZoneContext = createContext();

export const TimeZoneProvider = ({ children }) => {
  const [timeZone, setTimeZone] = useState(null);

  // 1. 저장된 시간대 불러오기
  const loadTimeZone = async () => {
    try {
      const saved = await AsyncStorage.getItem("@user_timezone");
      if (saved) setTimeZone(saved);
      else {
        // 저장된 게 없으면 현재 기기 설정 사용
        const initial = Localization.getCalendars()[0].timeZone;
        setTimeZone(initial);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 2. 시간대 업데이트 및 저장
  const updateTimeZone = async (newTZ) => {
    try {
      await AsyncStorage.setItem("@user_timezone", newTZ);
      setTimeZone(newTZ);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadTimeZone();

    // 앱 복귀 시 체크 로직
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        const currentTZ = Localization.getCalendars()[0].timeZone;
        if (currentTZ !== timeZone) {
          updateTimeZone(currentTZ);
        }
      }
    });

    return () => subscription.remove();
  }, [timeZone]);

  return (
    <TimeZoneContext.Provider value={{ timeZone, updateTimeZone }}>
      {children}
    </TimeZoneContext.Provider>
  );
};

// 커스텀 훅 (다른 파일에서 편하게 쓰기 위함)
export const useTimeZone = () => useContext(TimeZoneContext);
