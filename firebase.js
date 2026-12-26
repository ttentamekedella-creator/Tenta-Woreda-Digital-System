import {
  initializeApp,
  getApp,
  getApps
} from "firebase/app";

import {
  getDatabase,
  ref,
  set,
  push,
  update,
  get,
  onValue,
  remove
} from "firebase/database";

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence
} from "firebase/auth";

import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyCW80r-P0kpWQC87f-tYpTr0jfvL9hdSSU",
  authDomain: "takele-wagaw-group-chat-a221d.firebaseapp.com",
  databaseURL: "https://takele-wagaw-group-chat-a221d-default-rtdb.firebaseio.com",
  projectId: "takele-wagaw-group-chat-a221d",
  storageBucket: "takele-wagaw-group-chat-a221d.firebasestorage.app",
  messagingSenderId: "719216216240",
  appId: "1:719216216240:web:21aab161d3628be47c9375",
  measurementId: "G-8JR22CS1D7"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error) {
  if (error.code === "auth/already-initialized") {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

const database = getDatabase(app);

const ROOT = "woredaSystem";

export {
  app,
  auth,
  database,
  ROOT,
  ref,
  set,
  push,
  update,
  get,
  onValue,
  remove
};
