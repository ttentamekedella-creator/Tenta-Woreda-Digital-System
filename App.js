import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  StatusBar
} from "react-native";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "firebase/auth";

import {
  auth,
  database,
  ROOT,
  ref,
  set,
  push,
  onValue
} from "./firebase";

const ADMIN = "ttentamekedella@gmail.com";

const OFFICES = [
  "ወረዳ አስተዳደር",
  "ጤና ጽሕፈት ቤት",
  "ትምህርት ጽሕፈት ቤት",
  "ግብርና ጽሕፈት ቤት",
  "ፋይናንስ ጽሕፈት ቤት",
  "ንግድ ጽሕፈት ቤት",
  "መሬት አስተዳደር",
  "ሴቶችና ማህበራዊ ጉዳይ",
  "ወጣቶችና ስፖርት",
  "ሰላምና ደህንነት",
  "ፍትህ ጽሕፈት ቤት",
  "ውሃና ኢነርጂ",
  "መንገድ ጽሕፈት ቤት",
  "ሴቶችና ህፃናት",
  "የቀበሌ አስተዳደር"
];

export default function App() {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [staff, setStaff] = useState(null);
  const [employees, setEmployees] = useState({});
  const [records, setRecords] = useState({});

  const [office, setOffice] = useState("");
  const [page, setPage] = useState("home");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const admin = user?.email === ADMIN;

  useEffect(() => {

    return onAuthStateChanged(auth, u => {

      if (u) {

        setUser({
          uid: u.uid,
          email: u.email
        });

      } else {

        setUser(null);
        setStaff(null);
        setEmployees({});
        setOffice("");
        setRecords({});
        setPage("home");
      }

      setLoading(false);
    });

  }, []);

  useEffect(() => {

    if (!user) return;

    return onValue(
      ref(database, `${ROOT}/staff/${user.uid}`),

      snapshot => {
        setStaff(snapshot.val() || null);
      },

      () => {
        Alert.alert(
          "ስህተት",
          "የሠራተኛ መረጃ ፈቃድ አልተገኘም።"
        );
      }
    );

  }, [user]);

  useEffect(() => {

    if (!admin) return;

    return onValue(
      ref(database, `${ROOT}/staff`),

      snapshot => {
        setEmployees(snapshot.val() || {});
      }
    );

  }, [admin]);

  useEffect(() => {

    if (!office || !user) return;

    setRecords({});

    return onValue(
      ref(database, `${ROOT}/records/${office}`),

      snapshot => {
        setRecords(snapshot.val() || {});
      },

      () => {
        Alert.alert(
          "ስህተት",
          "የቢሮ መረጃ የማንበብ ፈቃድ አልተገኘም።"
        );
      }
    );

  }, [office, user]);

  async function login() {

    if (!email.trim() || !password) {
      Alert.alert(
        "ማስጠንቀቂያ",
        "ኢሜይልና የይለፍ ቃል ያስገቡ።"
      );
      return;
    }

    if (register && !name.trim()) {
      Alert.alert(
        "ማስጠንቀቂያ",
        "ሙሉ ስም ያስገቡ።"
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "ማስጠንቀቂያ",
        "የይለፍ ቃል ቢያንስ 6 ፊደላት ይሁን።"
      );
      return;
    }

    if (busy) return;

    setBusy(true);

    try {

      if (register) {

        const credential =
          await createUserWithEmailAndPassword(
            auth,
            email.trim().toLowerCase(),
            password
          );

        await set(
          ref(
            database,
            `${ROOT}/staff/${credential.user.uid}`
          ),
          {
            name: name.trim(),
            email: credential.user.email,
            office: "",
            active: false,
            createdAt: Date.now()
          }
        );

        setName("");
        setPassword("");

        Alert.alert(
          "ተሳክቷል",
          "ተመዝግበዋል። አድሚኑ ቢሮ እስኪመድብልዎ ይጠብቁ።"
        );

      } else {

        await signInWithEmailAndPassword(
          auth,
          email.trim().toLowerCase(),
          password
        );

        setPassword("");
      }

    } catch (e) {

      let message = e.message;

      if (e.code === "auth/email-already-in-use") {
        message = "ይህ ኢሜይል ቀደም ብሎ ተመዝግቧል።";
      }

      if (e.code === "auth/invalid-email") {
        message = "ትክክለኛ ኢሜይል ያስገቡ።";
      }

      if (
        e.code === "auth/invalid-credential" ||
        e.code === "auth/wrong-password" ||
        e.code === "auth/user-not-found"
      ) {
        message = "ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም።";
      }

      if (e.code === "auth/weak-password") {
        message = "የይለፍ ቃሉ ቢያንስ 6 ፊደላት ይሁን።";
      }

      Alert.alert("ስህተት", message);

    } finally {

      setBusy(false);
    }
  }

  function openOffice(selected) {

    if (!admin && staff?.office !== selected) {

      Alert.alert(
        "ፈቃድ የለም",
        "ይህ ቢሮ አልተመደበልዎትም።"
      );

      return;
    }

    setOffice(selected);
    setRecords({});
    setPage("office");
  }

  async function changeOffice(uid, selected) {

    if (!admin) return;

    try {

      await set(
        ref(database, `${ROOT}/staff/${uid}`),
        {
          ...employees[uid],
          office: selected,
          active: true
        }
      );

      Alert.alert(
        "ተሳክቷል",
        "ጽሕፈት ቤቱ ተመድቧል።"
      );

    } catch (e) {

      Alert.alert("ስህተት", e.message);
    }
  }

  async function saveRecord() {

    if (
      !office ||
      !title.trim() ||
      !description.trim()
    ) {
      Alert.alert(
        "ማስጠንቀቂያ",
        "ሁሉንም መረጃ ይሙሉ።"
      );
      return;
    }

    if (busy) return;

    setBusy(true);

    try {

      const r = push(
        ref(database, `${ROOT}/records/${office}`)
      );

      await set(r, {
        title: title.trim(),
        description: description.trim(),
        office: office,
        registeredBy: user.uid,
        createdAt: Date.now()
      });

      setTitle("");
      setDescription("");

      Alert.alert(
        "ተሳክቷል",
        "መረጃው በFirebase ተቀምጧል።"
      );

    } catch (e) {

      Alert.alert("ስህተት", e.message);

    } finally {

      setBusy(false);
    }
  }

  function button(label, action, keyValue) {

    return (
      <TouchableOpacity
        key={keyValue}
        style={styles.button}
        onPress={action}
      >
        <Text style={styles.buttonText}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  function input(
    label,
    value,
    setter,
    secure = false,
    multiline = false
  ) {

    return (
      <TextInput
        style={[
          styles.input,
          multiline && styles.multiline
        ]}
        placeholder={label}
        value={value}
        onChangeText={setter}
        secureTextEntry={secure}
        multiline={multiline}
        placeholderTextColor="#666"
        autoCapitalize="none"
      />
    );
  }

  if (loading) {

    return (
      <View style={styles.center}>
        <Text>እየጫነ ነው...</Text>
      </View>
    );
  }

  if (!user) {

    return (
      <ScrollView
        contentContainerStyle={styles.center}
        keyboardShouldPersistTaps="handled"
      >

        <Text style={styles.logo}>
          TWDTS
        </Text>

        <Text style={styles.heading}>
          TENTA WOREDA
        </Text>

        <Text>
          የተንታ ወረዳ ዲጂታል ስርዓት
        </Text>

        <Text style={styles.heading}>
          {register
            ? "የሠራተኛ ምዝገባ"
            : "ወደ ስርዓቱ ይግቡ"}
        </Text>

        {register &&
          input("ሙሉ ስም", name, setName)}

        {input("ኢሜይል", email, setEmail)}

        {input(
          "የይለፍ ቃል",
          password,
          setPassword,
          true
        )}

        {button(
          busy
            ? "እየሰራ ነው..."
            : register
            ? "ተመዝገብ"
            : "ግባ",
          login
        )}

        {button(
          register
            ? "ወደ መግቢያ"
            : "አዲስ ሠራተኛ ምዝገባ",
          () => {
            setRegister(!register);
            setPassword("");
          }
        )}

      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>

      <StatusBar backgroundColor="#0756A8" />

      <View style={styles.header}>

        <Text style={styles.headerTitle}>
          TWDTS
        </Text>

        <Text style={styles.white}>
          TENTA WOREDA
        </Text>

        <Text style={styles.white}>
          DIGITAL TRANSFORMATION SYSTEM
        </Text>

        <Text style={styles.white}>
          የተንታ ወረዳ ዲጂታል ስርዓት
        </Text>

      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >

        {button(
          "ዋና ገጽ",
          () => setPage("home")
        )}

        {page === "home" && (
          <>

            <Text style={styles.heading}>
              የወረዳ ዲጂታል አገልግሎት
            </Text>

            {office !== "" && (
              <Text style={styles.heading}>
                የተመረጠ ቢሮ፦ {office}
              </Text>
            )}

            {button(
              "ጽሕፈት ቤቶች",
              () => setPage("offices")
            )}

            {button(
              "መረጃ መመዝገቢያ",
              () => {

                if (!office) {

                  Alert.alert("ቢሮ ይምረጡ");

                } else {

                  setPage("registerData");
                }
              }
            )}

            {button(
              "የተመዘገቡ መረጃዎች",
              () => {

                if (!office) {

                  Alert.alert("ቢሮ ይምረጡ");

                } else {

                  setPage("records");
                }
              }
            )}

            {admin && button(
              "የሠራተኞች አስተዳደር",
              () => setPage("staff")
            )}

          </>
        )}

        {page === "offices" && (
          <>

            <Text style={styles.heading}>
              የወረዳ ጽሕፈት ቤቶች
            </Text>

            {!admin && !staff?.office && (
              <Text style={styles.notice}>
                አድሚኑ ቢሮ እስኪመድብልዎ ይጠብቁ።
              </Text>
            )}

            {OFFICES.map(o => (

              <TouchableOpacity
                key={o}
                style={styles.button}
                onPress={() => openOffice(o)}
              >

                <Text style={styles.buttonText}>
                  {o}
                </Text>

              </TouchableOpacity>
            ))}

          </>
        )}

        {page === "office" && (
          <>

            <Text style={styles.heading}>
              {office}
            </Text>

            {button(
              "የዚህ ቢሮ መረጃ መመዝገቢያ",
              () => setPage("registerData")
            )}

            {button(
              "የዚህ ቢሮ የተመዘገቡ መረጃዎች",
              () => setPage("records")
            )}

            {button(
              "ወደ ቢሮዎች ተመለስ",
              () => setPage("offices")
            )}

          </>
        )}

        {page === "registerData" && (
          <>

            <Text style={styles.heading}>
              {office}
            </Text>

            {input(
              "የመረጃው ርዕስ",
              title,
              setTitle
            )}

            {input(
              "ዝርዝር መግለጫ",
              description,
              setDescription,
              false,
              true
            )}

            {button(
              busy
                ? "እየተቀመጠ ነው..."
                : "መረጃውን አስቀምጥ",
              saveRecord
            )}

            {button(
              "ወደ ቢሮው ተመለስ",
              () => setPage("office")
            )}

          </>
        )}

        {page === "records" && (
          <>

            <Text style={styles.heading}>
              {office}
            </Text>

            {Object.keys(records).length === 0 && (
              <Text>
                እስካሁን የተመዘገበ መረጃ የለም።
              </Text>
            )}

            {Object.entries(records)
              .sort(
                ([, a], [, b]) =>
                  (b.createdAt || 0) -
                  (a.createdAt || 0)
              )
              .map(([key, r]) => (

                <View
                  style={styles.card}
                  key={key}
                >

                  <Text style={styles.heading}>
                    {r.title}
                  </Text>

                  <Text>
                    {r.description}
                  </Text>

                  {r.createdAt && (
                    <Text style={styles.date}>
                      {new Date(
                        r.createdAt
                      ).toLocaleString()}
                    </Text>
                  )}

                </View>
              ))}

            {button(
              "ወደ ቢሮው ተመለስ",
              () => setPage("office")
            )}

          </>
        )}

        {page === "staff" && admin && (
          <>

            <Text style={styles.heading}>
              የሠራተኞች አስተዳደር
            </Text>

            {Object.keys(employees).length === 0 && (
              <Text>
                የተመዘገበ ሠራተኛ የለም።
              </Text>
            )}

            {Object.keys(employees).map(uid => {

              const e = employees[uid];

              return (
                <View
                  style={styles.card}
                  key={uid}
                >

                  <Text style={styles.heading}>
                    {e.name}
                  </Text>

                  <Text>{e.email}</Text>

                  <Text style={styles.heading}>
                    {e.office || "ቢሮ አልተመደበም"}
                  </Text>

                  <Text>
                    የሚመደብበትን ቢሮ ይምረጡ
                  </Text>

                  {OFFICES.map(o => (

                    <TouchableOpacity
                      key={o}
                      style={styles.button}
                      onPress={() =>
                        changeOffice(uid, o)
                      }
                    >

                      <Text style={styles.buttonText}>
                        {e.office === o ? "✓ " : ""}
                        {o}
                      </Text>

                    </TouchableOpacity>
                  ))}

                </View>
              );
            })}

          </>
        )}

        {button(
          "ከስርዓቱ ውጣ",
          () => signOut(auth)
        )}

      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F2F6FA"
  },

  header: {
    backgroundColor: "#0756A8",
    padding: 20,
    alignItems: "center"
  },

  headerTitle: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFF"
  },

  white: {
    color: "#FFF",
    textAlign: "center"
  },

  content: {
    padding: 15,
    paddingBottom: 30
  },

  center: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25,
    backgroundColor: "#F2F6FA"
  },

  logo: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#0756A8",
    textAlign: "center"
  },

  heading: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
    color: "#0756A8"
  },

  input: {
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 8,
    padding: 12,
    marginVertical: 6,
    color: "#000"
  },

  multiline: {
    minHeight: 100,
    textAlignVertical: "top"
  },

  button: {
    backgroundColor: "#0756A8",
    padding: 14,
    borderRadius: 8,
    marginVertical: 5
  },

  buttonText: {
    color: "#FFF",
    fontWeight: "bold",
    textAlign: "center"
  },

  card: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 8,
    marginVertical: 8
  },

  notice: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 8,
    color: "#333",
    marginVertical: 8
  },

  date: {
    color: "#666",
    marginTop: 8,
    fontSize: 12
  }

});
