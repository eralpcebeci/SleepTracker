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
import { registerUser } from "../src/services/authService";

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sleepGoal, setSleepGoal] = useState("");

  const handleRegister = async () => {
    try {
      if (!fullName || !email || !password || !sleepGoal) {
        Alert.alert("Eksik bilgi", "Lütfen tüm alanları doldurunuz.");
        return;
      }

      const parsedSleepGoal = Number(sleepGoal);

      if (isNaN(parsedSleepGoal)) {
        Alert.alert("Geçersiz değer", "Günlük uyku hedefi sayısal bir değer olmalıdır.");
        return;
      }

      const userId = await registerUser(
        fullName,
        email,
        password,
        parsedSleepGoal
      );

      console.log("Kullanıcı oluşturuldu:", userId);
      Alert.alert("Başarılı", "Hesabınız oluşturuldu.");

      router.push("/dashboard");
    } catch (error: any) {
      console.log("Kayıt hatası:", error);

      const errorMessage = String(error?.message || error);

      if (errorMessage.includes("UNIQUE constraint failed: users.email")) {
        Alert.alert(
          "Kayıt Hatası",
          "Bu e-posta adresi ile daha önce kayıt oluşturulmuş."
        );
        return;
      }

      Alert.alert("Hata", "Kayıt oluşturulurken bir sorun oluştu.");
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
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Kayıt Oluştur</Text>
            <Text style={styles.subtitle}>
              Hesabını oluştur ve uyku takibine hemen başla.
            </Text>

            <Text style={styles.label}>Ad Soyad</Text>
            <TextInput
              placeholder="Adınızı ve soyadınızı giriniz"
              placeholderTextColor="#A0A7B5"
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              returnKeyType="next"
            />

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
              returnKeyType="next"
            />

            <Text style={styles.label}>Günlük Uyku Hedefi</Text>
            <TextInput
              placeholder="Günlük uyku hedefinizi giriniz"
              placeholderTextColor="#A0A7B5"
              style={styles.input}
              value={sleepGoal}
              onChangeText={setSleepGoal}
              keyboardType="numeric"
              returnKeyType="done"
            />

            <TouchableOpacity style={styles.primaryButton} onPress={handleRegister}>
              <Text style={styles.primaryButtonText}>Hesap Oluştur</Text>
            </TouchableOpacity>

            <View style={styles.bottomTextRow}>
              <Text style={styles.bottomText}>Zaten hesabın var mı? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.linkText}>Giriş Yap</Text>
              </TouchableOpacity>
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
    paddingVertical: 24,
  },
  phoneCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    paddingHorizontal: 24,
    paddingVertical: 30,
    shadowColor: "#1F2A44",
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  backButtonText: {
    fontSize: 22,
    color: "#374151",
    fontWeight: "600",
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#182033",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    lineHeight: 24,
    marginBottom: 26,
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