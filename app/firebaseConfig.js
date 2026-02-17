// import { initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";

// const firebaseConfig = {
//   apiKey: "AIzaSyAmykaYqRz9JtIbPQuK7mQ5KjzuUYg6acU",
//   authDomain: "swit-adc94.firebaseapp.com",
//   projectId: "swit-adc94",
//   storageBucket: "swit-adc94.firebasestorage.app",
//   messagingSenderId: "197245713236",
//   appId: "1:197245713236:ios:1850893d9e3838e710e6c1",
// };

// const app = initializeApp(firebaseConfig);
// export const auth = getAuth(app);
// export const db = getFirestore(app);
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 핵심: 이 두 가지를 추가로 가져와야 합니다.
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { getReactNativePersistence, initializeAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAmykaYqRz9JtIbPQuK7mQ5KjzuUYg6acU",
  authDomain: "swit-adc94.firebaseapp.com",
  projectId: "swit-adc94",
  storageBucket: "swit-adc94.firebasestorage.app",
  messagingSenderId: "197245713236",
  appId: "1:197245713236:ios:1850893d9e3838e710e6c1",
};

const app = initializeApp(firebaseConfig);

// 수정된 Auth 초기화 부분
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

export const db = getFirestore(app);
