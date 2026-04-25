import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { loginUser } from "../src/services/authService";
import { setCurrentUserId } from "../src/services/sessionService";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        Alert.alert("Eksik bilgi", "Lütfen e-posta ve şifre alanlarını doldurunuz.");
        return;
      }

      const user = await loginUser(email, password);

      if (!user) {
        Alert.alert("Giriş Başarısız", "E-posta veya şifre hatalı.");
        return;
      }

      console.log("Giriş başarılı:", user);

    Alert.alert("Başarılı", "Giriş yapıldı.");



    await setCurrentUserId(user.id);

router.replace("/dashboard");
    } catch (error) {
      console.log("Giriş hatası:", error);
      Alert.alert("Hata", "Giriş yapılırken bir sorun oluştu.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.phoneCard}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>Zz</Text>
            </View>

            <Text style={styles.title}>SleepTrack</Text>
            <Text style={styles.subtitle}>
              Uyku düzenini takip et, günlük enerji seviyeni analiz et.
            </Text>

            <View style={styles.formArea}>
              <Text style={styles.label}>E-posta</Text>
              <TextInput
                placeholder="E-posta adresinizi giriniz"
                placeholderTextColor="#A0A7B5"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="next"
              />

              <Text style={styles.label}>Şifre</Text>
              <TextInput
                placeholder="Şifrenizi giriniz"
                placeholderTextColor="#A0A7B5"
                secureTextEntry
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                returnKeyType="done"
              />

              <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
                <Text style={styles.primaryButtonText}>Giriş Yap</Text>
              </TouchableOpacity>

              <View style={styles.bottomTextRow}>
                <Text style={styles.bottomText}>Hesabın yok mu? </Text>
                <TouchableOpacity onPress={() => router.push("/register")}>
                  <Text style={styles.linkText}>Kayıt Ol</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF2FF",
  },
  scrollContainer: {

  flexGrow: 1,

  justifyContent: "center",

  paddingHorizontal: 16,

  paddingTop: 8,

  paddingBottom: 16,

},
  phoneCard: {

  paddingHorizontal: 8,

  paddingVertical: 8,
},
  logoBox: {
    width: 86,
    height: 86,
    borderRadius: 28,
    backgroundColor: "#6674F7",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#182033",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  formArea: {

  marginTop: 10,

  backgroundColor: "#FFFFFF",

  borderRadius: 28,

  padding: 20,

  shadowColor: "#1F2A44",

  shadowOpacity: 0.08,

  shadowRadius: 20,

  shadowOffset: { width: 0, height: 8 },

  elevation: 4,

},
  label: {
    fontSize: 15,
    fontWeight: "700",
    color: "#394150",
    marginBottom: 10,
  },
  input: {
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 18,
    fontSize: 16,
    color: "#111827",
    marginBottom: 18,
  },
  primaryButton: {
    height: 58,
    borderRadius: 20,
    backgroundColor: "#6674F7",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 22,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  bottomTextRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomText: {
    fontSize: 15,
    color: "#6B7280",
  },
  linkText: {
    fontSize: 15,
    color: "#6674F7",
    fontWeight: "800",
  },
});