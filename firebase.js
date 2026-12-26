import { initializeApp, getApp, getApps } from "firebase/app";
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
  getAuth
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getReactNativePersistence
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "YOUR_DATABASE_URL",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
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
  auth = getAuth(app);
}

const database = getDatabase(app);

export {
  app,
  auth,
  database,
  ref,
  set,
  push,
  update,
  get,
  onValue,
  remove
};
