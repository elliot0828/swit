import * as LiveActivity from "expo-live-activity";

export const startStudyActivity = (subjectTitle) => {
  console.log("--- LiveActivity 시작 시도 ---");

  // iOS 네이티브 브릿지는 '초' 단위를 가장 안정적으로 인식합니다.
  const startTimeInSeconds = Math.floor(Date.now() / 1000);

  //   const state = {
  //     title: subjectTitle,
  //     subtitle: "열공 중 🔥",
  //     // 💡 핵심 수정: progressBar 객체로 감싸고 그 안에 elapsedTimer를 넣어야 합니다.
  //     progressBar: {
  //       elapsedTimer: {
  //         startDate: startTimeInSeconds,
  //       },
  //     },
  //   };
  const state = {
    title: subjectTitle,
    subtitle: "열공 중 🔥",
    // 💡 JSON 구조에 맞춰 키 이름을 변경합니다.
    elapsedTimerStartDateInMilliseconds: startTimeInSeconds * 1000,
    timerEndDateInMilliseconds: null,
    progress: null,
    imageName: "study_icon", // 아이콘이 없다면 무시되거나 기본값이 들어갑/니다.
    dynamicIslandImageName: "study_icon",
  };
  const config = {
    // backgroundColor: "#FFF9E6",
    // progressViewTint: "#FFD700",
    // titleColor: "#4B3F00",
    // subtitleColor: "#7A6B00",
    backgroundColor: "#FFFFFF",
    titleColor: "#000000",
    subtitleColor: "#333333",
    progressViewTint: "#4CAF50",
    progressViewLabelColor: "#FFFFFF",
    deepLinkUrl: "/dashboard",
    timerType: "circular",
    padding: { horizontal: 20, top: 16, bottom: 16 },
    imagePosition: "right",
    imageAlign: "center",
    imageSize: { height: "50%", width: "50%" }, // number (pt) or percentage of the image container, if empty by default is 64pt.
    contentFit: "cover",
    // digital은 숫자형 타이머를 의미합니다.
  };

  try {
    const id = LiveActivity.startActivity(state, config);
    console.log("✅ Live Activity 시작 성공 ID:", id);
    return id;
  } catch (e) {
    console.error("❌ LiveActivity 시작 에러:", e);
    return null;
  }
};
export const stopStudyActivity = (activityId) => {
  if (!activityId) return;

  try {
    // 💡 두 번째 인자로 종료 시 보여줄 최종 상태를 명확히 전달합니다.
    LiveActivity.stopActivity(activityId, {
      title: "공부 종료",
      subtitle: "오늘도 수고했어요!",
      // 타이머를 멈추기 위해 빈 객체라도 전달하는 것이 안전합니다.
      progressBar: {
        elapsedTimer: {
          startDate: Date.now(),
        },
      },
    });
    console.log("✅ Live Activity 삭제 명령 전송 완료");
  } catch (e) {
    console.error("❌ 종료 중 네이티브 에러:", e);
  }
};
