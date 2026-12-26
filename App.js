import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, ScrollView,
  TouchableOpacity, Alert, StyleSheet, StatusBar
} from "react-native";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  reload
} from "firebase/auth";

import {
  auth, database, ROOT,
  ref, set, push, onValue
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

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [staff, setStaff] = useState(null);
  const [requests, setRequests] = useState({});
  const [employees, setEmployees] = useState({});
  const [records, setRecords] = useState({});

  const [office, setOffice] = useState("");
  const [page, setPage] = useState("home");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const admin =
    user?.email === ADMIN && user?.emailVerified;

  useEffect(() => {
    return onAuthStateChanged(auth, async u => {
      if (u) {
        try {
          await reload(u);
        } catch {}

        setUser({
          uid: u.uid,
          email: u.email,
          emailVerified: u.emailVerified
        });
      } else {
        setUser(null);
        setStaff(null);
        setOffice("");
        setPage("home");
      }

      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!user?.emailVerified) return;

    return onValue(
      ref(database, `${ROOT}/staff/${user.uid}`),
      s => setStaff(s.val())
    );
  }, [user]);

  useEffect(() => {
    if (!admin) return;

    const a = onValue(
      ref(database, `${ROOT}/requests`),
      s => setRequests(s.val() || {})
    );

    const b = onValue(
      ref(database, `${ROOT}/staff`),
      s => setEmployees(s.val() || {})
    );

    return () => {
      a();
      b();
    };
  }, [admin]);

  useEffect(() => {
    if (!office || !user?.emailVerified) return;

    return onValue(
      ref(database, `${ROOT}/records/${office}`),
      s => setRecords(s.val() || {}),
      () => Alert.alert(
        "ስህተት",
        "የዳታ ፈቃድ አልተገኘም።"
      )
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

    try {
      if (register) {
        if (!name.trim()) {
          Alert.alert(
            "ማስጠንቀቂያ",
            "ሙሉ ስም ያስገቡ።"
          );
          return;
        }

        const credential =
          await createUserWithEmailAndPassword(
            auth,
            email.trim(),
            password
          );

        await set(
          ref(
            database,
            `${ROOT}/requests/${credential.user.uid}`
          ),
          {
            name: name.trim(),
            email: credential.user.email
          }
        );

        await sendEmailVerification(
          credential.user
        );

        Alert.alert(
          "ተመዝግበዋል",
          "የማረጋገጫ ኢሜይል ተልኳል። Gmail ይመልከቱ።"
        );
      } else {
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      }
    } catch (e) {
      Alert.alert("ስህተት", e.message);
    }
  }

  async function resendVerification() {
    try {
      if (!auth.currentUser) {
        Alert.alert(
          "ስህተት",
          "እንደገና ይግቡ።"
        );
        return;
      }

      await sendEmailVerification(
        auth.currentUser
      );

      Alert.alert(
        "ተልኳል",
        "አዲስ የማረጋገጫ ኢሜይል ተልኳል። Gmail እና Spam ይመልከቱ።"
      );
    } catch (e) {
      if (e.code === "auth/too-many-requests") {
        Alert.alert(
          "ማስታወሻ",
          "ብዙ ጊዜ ሞክረዋል። ትንሽ ቆይተው እንደገና ይሞክሩ።"
        );
      } else {
        Alert.alert("ስህተት", e.message);
      }
    }
  }

  async function verify() {
    try {
      if (!auth.currentUser) {
        Alert.alert("ስህተት", "እንደገና ይግቡ።");
        return;
      }

      await reload(auth.currentUser);

      await auth.currentUser.getIdToken(true);

      const current = auth.currentUser;

      setUser({
        uid: current.uid,
        email: current.email,
        emailVerified: current.emailVerified
      });

      if (!current.emailVerified) {
        Alert.alert(
          "ማስታወሻ",
          "ኢሜይሉ ገና አልተረጋገጠም።"
        );
      } else {
        Alert.alert(
          "ተሳክቷል",
          "ኢሜይልዎ ተረጋግጧል።"
        );
      }
    } catch (e) {
      Alert.alert("ስህተት", e.message);
    }
  }

  async function approve(uid, active) {
    try {
      const request = requests[uid];
      const employee = employees[uid];

      const selected =
        employee?.office || OFFICES[0];

      await set(
        ref(database, `${ROOT}/staff/${uid}`),
        {
          name:
            request?.name ||
            employee?.name ||
            "",
          email:
            request?.email ||
            employee?.email ||
            "",
          office: selected,
          active
        }
      );

      Alert.alert(
        "ተሳክቷል",
        active
          ? "ፈቃድ ተሰጥቷል።"
          : "ፈቃድ ተዘግቷል።"
      );
    } catch (e) {
      Alert.alert("ስህተት", e.message);
    }
  }

  async function changeOffice(uid, selected) {
    try {
      await set(
        ref(database, `${ROOT}/staff/${uid}`),
        {
          ...employees[uid],
          office: selected
        }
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

    try {
      const r = push(
        ref(database, `${ROOT}/records/${office}`)
      );

      await set(r, {
        title: title.trim(),
        description: description.trim(),
        office,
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
    }
  }

  function button(label, action) {
    return (
      <TouchableOpacity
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
    secure = false
  ) {
    return (
      <TextInput
        style={styles.input}
        placeholder={label}
        value={value}
        onChangeText={setter}
        secureTextEntry={secure}
        placeholderTextColor="#666"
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
          register ? "ተመዝገብ" : "ግባ",
          login
        )}

        {button(
          register
            ? "ወደ መግቢያ"
            : "አዲስ ሠራተኛ ምዝገባ",
          () => setRegister(!register)
        )}
      </ScrollView>
    );
  }

  if (!user.emailVerified) {
    return (
      <View style={styles.center}>
        <Text style={styles.logo}>
          TWDTS
        </Text>

        <Text style={styles.heading}>
          ኢሜይልዎን ያረጋግጡ
        </Text>

        <Text>{user.email}</Text>

        <Text style={styles.heading}>
          Gmail ውስጥ የተላከልዎትን
          የማረጋገጫ ሊንክ ይጫኑ።
        </Text>

        {button(
          "የማረጋገጫ ኢሜይል እንደገና ላክ",
          resendVerification
        )}

        {button(
          "አረጋግጫለሁ",
          verify
        )}

        {button(
          "ውጣ",
          () => signOut(auth)
        )}
      </View>
    );
  }

  if (!admin && !staff?.active) {
    return (
      <View style={styles.center}>
        <Text style={styles.heading}>
          የአስተዳዳሪ ፈቃድ ይጠብቁ
        </Text>

        <Text>
          የቢሮ ፈቃድ ገና አልተሰጠዎትም።
        </Text>

        {button(
          "ውጣ",
          () => signOut(auth)
        )}
      </View>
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

        {page === "offices" &&
          OFFICES.map(o =>
            (admin || staff?.office === o) &&
            button(o, () => {
              setOffice(o);
              setPage("home");
            })
          )
        }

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
              setDescription
            )}

            {button(
              "መረጃውን አስቀምጥ",
              saveRecord
            )}
          </>
        )}

        {page === "records" && (
          <>
            <Text style={styles.heading}>
              {office}
            </Text>

            {Object.entries(records)
              .sort(
                ([,a], [,b]) =>
                  b.createdAt - a.createdAt
              )
              .map(([key, r]) => (
                <View
                  style={styles.card}
                  key={key}
                >
                  <Text style={styles.heading}>
                    {r.title}
                  </Text>

                  <Text>{r.description}</Text>
                </View>
              ))
            }
          </>
        )}

        {page === "staff" &&
          admin &&
          Object.keys(requests).map(uid => {
            const r = requests[uid];
            const e = employees[uid];

            return (
              <View
                style={styles.card}
                key={uid}
              >
                <Text style={styles.heading}>
                  {r.name}
                </Text>

                <Text>{r.email}</Text>

                <Text>
                  {e?.active
                    ? "ፈቃድ አለው"
                    : "ፈቃድ የለውም"}
                </Text>

                {OFFICES.map(o =>
                  button(
                    (e?.office === o ? "✓ " : "") + o,
                    () =>
                      e
                        ? changeOffice(uid, o)
                        : set(
                            ref(
                              database,
                              `${ROOT}/staff/${uid}`
                            ),
                            {
                              name: r.name,
                              email: r.email,
                              office: o,
                              active: false
                            }
                          )
                  )
                )}

                {button(
                  "ፈቃድ ስጥ",
                  () => approve(uid, true)
                )}

                {button(
                  "ፈቃድ ዝጋ",
                  () => approve(uid, false)
                )}
              </View>
            );
          })
        }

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
    padding: 15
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
  }
});
