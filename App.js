import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  StatusBar
} from "react-native";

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
  const [page, setPage] = useState("home");
  const [office, setOffice] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [records, setRecords] = useState([]);

  const saveRecord = () => {
    if (!name.trim() || !description.trim()) {
      Alert.alert("ማስጠንቀቂያ", "ሁሉንም መረጃ ያስገቡ");
      return;
    }

    setRecords([
      ...records,
      {
        id: Date.now().toString(),
        office,
        name,
        description,
        date: new Date().toLocaleDateString()
      }
    ]);

    setName("");
    setDescription("");
    Alert.alert("ተሳክቷል", "መረጃው ተመዝግቧል");
  };

  const Button = ({ title, onPress }) => (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#073B70" />

      <View style={styles.header}>
        <Text style={styles.logo}>TWDTS</Text>
        <Text style={styles.title}>
          TENTA WOREDA
        </Text>
        <Text style={styles.subtitle}>
          DIGITAL TRANSFORMATION SYSTEM
        </Text>
        <Text style={styles.amharic}>
          የተንታ ወረዳ ዲጂታል ስርዓት
        </Text>
      </View>

      <ScrollView style={styles.content}>
        {page === "home" && (
          <>
            <Text style={styles.heading}>
              እንኳን ወደ ዲጂታል ስርዓታችን በደህና መጡ
            </Text>

            <Button
              title="🏢  መስሪያ ቤቶች"
              onPress={() => setPage("offices")}
            />

            <Button
              title="📋  የመረጃ ምዝገባ"
              onPress={() => setPage("register")}
            />

            <Button
              title="📊  የተመዘገቡ መረጃዎች"
              onPress={() => setPage("records")}
            />

            <View style={styles.info}>
              <Text style={styles.infoTitle}>
                የዲጂታል ለውጥ
              </Text>
              <Text style={styles.infoText}>
                የተንታ ወረዳ መስሪያ ቤቶችን
                አሰራር በቴክኖሎጂ ማዘመን፣
                መረጃን ማደራጀትና የህዝብ
                አገልግሎትን ማሻሻል።
              </Text>
            </View>
          </>
        )}

        {page === "offices" && (
          <>
            <Text style={styles.heading}>
              የወረዳ መስሪያ ቤቶች
            </Text>

            {OFFICES.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.office}
                onPress={() => {
                  setOffice(item);
                  setPage("register");
                }}
              >
                <Text style={styles.officeText}>
                  {index + 1}. {item}
                </Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        {page === "register" && (
          <>
            <Text style={styles.heading}>
              የመረጃ ምዝገባ
            </Text>

            <Text style={styles.label}>መስሪያ ቤት</Text>

            <ScrollView horizontal>
              {OFFICES.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.smallButton,
                    office === item && styles.selected
                  ]}
                  onPress={() => setOffice(item)}
                >
                  <Text style={styles.smallText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>የመረጃ ርዕስ</Text>
            <TextInput
              style={styles.input}
              placeholder="ርዕስ ያስገቡ"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>የመረጃ ዝርዝር</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="ዝርዝር መረጃ ያስገቡ"
              multiline
              value={description}
              onChangeText={setDescription}
            />

            <Button title="መረጃ መዝግብ" onPress={saveRecord} />
          </>
        )}

        {page === "records" && (
          <>
            <Text style={styles.heading}>
              የተመዘገቡ መረጃዎች
            </Text>

            {records.length === 0 && (
              <Text style={styles.infoText}>
                ገና ምንም መረጃ አልተመዘገበም።
              </Text>
            )}

            {records.map(item => (
              <View key={item.id} style={styles.record}>
                <Text style={styles.recordTitle}>
                  {item.office}
                </Text>
                <Text style={styles.label}>
                  {item.name}
                </Text>
                <Text>{item.description}</Text>
                <Text style={styles.date}>{item.date}</Text>
              </View>
            ))}
          </>
        )}

        {page !== "home" && (
          <Button
            title="⬅ ወደ ዋና ገጽ"
            onPress={() => setPage("home")}
          />
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          TWDTS | Tenta Woreda Digital System
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F4F8"
  },
  header: {
    backgroundColor: "#073B70",
    padding: 22,
    alignItems: "center"
  },
  logo: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold"
  },
  title: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold"
  },
  subtitle: {
    color: "#DCEBFA",
    fontSize: 12
  },
  amharic: {
    color: "#FFFFFF",
    fontSize: 17,
    marginTop: 8
  },
  content: {
    flex: 1,
    padding: 15
  },
  heading: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#073B70",
    marginBottom: 18,
    textAlign: "center"
  },
  button: {
    backgroundColor: "#0756A8",
    padding: 16,
    borderRadius: 9,
    marginBottom: 12,
    alignItems: "center"
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold"
  },
  office: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 8,
    marginBottom: 9,
    borderLeftWidth: 4,
    borderLeftColor: "#0756A8"
  },
  officeText: {
    color: "#073B70",
    fontSize: 16,
    fontWeight: "bold"
  },
  label: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 12,
    color: "#073B70"
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CCD5DF",
    borderRadius: 8,
    padding: 13,
    fontSize: 15,
    marginBottom: 10
  },
  multiline: {
    height: 120,
    textAlignVertical: "top"
  },
  smallButton: {
    backgroundColor: "#DCE8F5",
    padding: 10,
    marginRight: 7,
    borderRadius: 7
  },
  selected: {
    backgroundColor: "#0756A8"
  },
  smallText: {
    color: "#073B70"
  },
  info: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 10,
    marginTop: 15
  },
  infoTitle: {
    color: "#0756A8",
    fontSize: 19,
    fontWeight: "bold"
  },
  infoText: {
    fontSize: 15,
    lineHeight: 25,
    color: "#333333",
    marginTop: 8
  },
  record: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 9,
    marginBottom: 12
  },
  recordTitle: {
    color: "#0756A8",
    fontWeight: "bold",
    fontSize: 16
  },
  date: {
    color: "#777777",
    marginTop: 10
  },
  footer: {
    backgroundColor: "#073B70",
    padding: 12,
    alignItems: "center"
  },
  footerText: {
    color: "#FFFFFF",
    fontSize: 11
  }
});
