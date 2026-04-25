import { clearCurrentUserId, getCurrentUserId } from "../src/services/sessionService";

import { router, useFocusEffect } from "expo-router";

import { useCallback, useState } from "react";

import {
  Alert,

  KeyboardAvoidingView,

  Modal,

  Platform,

  ScrollView,

  StyleSheet,

  Text,

  TextInput,

  TouchableOpacity,

  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  getUserById,

  updateUserPassword,

  updateUserSleepGoal,
} from "../src/services/authService";

import { getAllSleepRecords } from "../src/services/sleepService";

export default function ProfileScreen() {

  const [totalRecords, setTotalRecords] = useState(0);

  const [user, setUser] = useState<any>(null);

  const [goalModalVisible, setGoalModalVisible] = useState(false);

  const [passwordModalVisible, setPasswordModalVisible] = useState(false);

  const [sleepGoalInput, setSleepGoalInput] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");

  const [newPassword, setNewPassword] = useState("");

  const [newPasswordAgain, setNewPasswordAgain] = useState("");

  useFocusEffect(

    useCallback(() => {

  const fetchData = async () => {

    const userId = getCurrentUserId();

    if (!userId) {

      router.replace("/" as any);

      return;

    }

    const userData = await getUserById(userId);

    const records = await getAllSleepRecords(userId);

    setUser(userData);

    setSleepGoalInput(String(userData?.sleep_goal || 7));

    setTotalRecords(records?.length || 0);

  };

  fetchData();

}, [])

  );

  const handleUpdateGoal = async () => {

    const goal = Number(sleepGoalInput);

    if (!goal || goal < 1 || goal > 24) {

      Alert.alert("Hata", "Uyku hedefi 1 ile 24 saat arasında olmalıdır.");

      return;

    }

    await updateUserSleepGoal(user.id,goal);

    const updatedUser = await getUserById(1);

    setUser(updatedUser);

    setGoalModalVisible(false);

    Alert.alert("Başarılı", "Uyku hedefin güncellendi.");

  };

  const handleUpdatePassword = async () => {

    if (!currentPassword || !newPassword || !newPasswordAgain) {

      Alert.alert("Eksik bilgi", "Lütfen tüm alanları doldur.");

      return;

    }

    if (newPassword.length < 4) {

      Alert.alert("Hata", "Yeni şifre en az 4 karakter olmalıdır.");

      return;

    }

    if (newPassword !== newPasswordAgain) {

      Alert.alert("Hata", "Yeni şifreler eşleşmiyor.");

      return;

    }

    try {

      await updateUserPassword(user.id, currentPassword, newPassword);

      setCurrentPassword("");

      setNewPassword("");

      setNewPasswordAgain("");

      setPasswordModalVisible(false);

      Alert.alert("Başarılı", "Şifren güncellendi.");

    } catch (error: any) {

      Alert.alert("Hata", error.message || "Şifre güncellenemedi.");

    }

  };

  const handleLogout = async () => {

  await clearCurrentUserId();

  router.replace("/" as any);

};

  return (

    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>

      <View style={styles.container}>

        <Text style={styles.subtitle}>

          Kullanıcı bilgileri ve uygulama tercihleri burada görüntülenir.

        </Text>

        <View style={styles.userRow}>

          <View style={styles.avatar}>

            <Text style={styles.avatarText}>EC</Text>

          </View>

          <View>

            <Text style={styles.userName}>

              {user?.full_name || "Eralp Cebeci"}

            </Text>

            <Text style={styles.userEmail}>

              {user?.email || "eralpcebeci17@gmail.com"}

            </Text>

          </View>

        </View>

        <View style={styles.settingsCard}>

          <TouchableOpacity

            style={styles.settingRow}

            onPress={() => setGoalModalVisible(true)}

          >

            <Text style={styles.settingLabel}>Uyku hedefi</Text>

            <Text style={styles.settingValue}>{user?.sleep_goal || 7} saat</Text>

          </TouchableOpacity>

          <View style={styles.divider} />

          <View style={styles.settingRow}>

            <Text style={styles.settingLabel}>Toplam kayıt</Text>

            <Text style={styles.settingValue}>{totalRecords}</Text>

          </View>

        

        </View>

        <Text style={styles.sectionTitle}>Hesap Ayarları</Text>

        <View style={styles.settingsCard}>

          <TouchableOpacity

            style={styles.settingRow}

            onPress={() => setPasswordModalVisible(true)}

          >

            <Text style={styles.settingLabel}>Şifre değiştir</Text>

            <Text style={styles.arrowText}>→</Text>

          </TouchableOpacity>

        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>

          <Text style={styles.logoutText}>Çıkış Yap</Text>

        </TouchableOpacity>

        <View style={styles.bottomNav}>

          <TouchableOpacity onPress={() => router.replace("/dashboard" as any)}>

            <Text style={styles.navText}>Ana Sayfa</Text>

          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace("/history" as any)}>

            <Text style={styles.navText}>Geçmiş</Text>

          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace("/analyze" as any)}>

            <Text style={styles.navText}>Analiz</Text>

          </TouchableOpacity>

          <Text style={styles.activeNav}>Profil</Text>

        </View>

      </View>

      <Modal visible={goalModalVisible} transparent animationType="fade">

        <View style={styles.modalOverlay}>

          <View style={styles.modalCard}>

            <Text style={styles.modalTitle}>Uyku Hedefini Düzenle</Text>

            <Text style={styles.modalSubtitle}>

              Günlük hedef uyku süreni saat olarak gir.

            </Text>

            <TextInput

              style={styles.input}

              keyboardType="number-pad"

              value={sleepGoalInput}

              onChangeText={setSleepGoalInput}

              placeholder="Örn: 7"

              placeholderTextColor="#A0A7B5"

            />

            <TouchableOpacity

              style={styles.primaryModalButton}

              onPress={handleUpdateGoal}

            >

              <Text style={styles.primaryModalButtonText}>Kaydet</Text>

            </TouchableOpacity>

            <TouchableOpacity

              style={styles.cancelModalButton}

              onPress={() => setGoalModalVisible(false)}

            >

              <Text style={styles.cancelModalButtonText}>Vazgeç</Text>

            </TouchableOpacity>

          </View>

        </View>

      </Modal>

      <Modal visible={passwordModalVisible} transparent animationType="fade">

        <KeyboardAvoidingView

          style={styles.modalOverlay}

          behavior={Platform.OS === "ios" ? "padding" : "height"}

        >

          <ScrollView

            contentContainerStyle={styles.modalScrollContent}

            keyboardShouldPersistTaps="handled"

            showsVerticalScrollIndicator={false}

          >

            <View style={styles.modalCard}>

              <Text style={styles.modalTitle}>Şifre Değiştir</Text>

              <Text style={styles.modalSubtitle}>

                Güvenlik için mevcut şifreni doğrulaman gerekiyor.

              </Text>

              <TextInput

                style={styles.input}

                secureTextEntry

                value={currentPassword}

                onChangeText={setCurrentPassword}

                placeholder="Mevcut şifre"

                placeholderTextColor="#A0A7B5"

              />

              <TextInput

                style={styles.input}

                secureTextEntry

                value={newPassword}

                onChangeText={setNewPassword}

                placeholder="Yeni şifre"

                placeholderTextColor="#A0A7B5"

              />

              <TextInput

                style={styles.input}

                secureTextEntry

                value={newPasswordAgain}

                onChangeText={setNewPasswordAgain}

                placeholder="Yeni şifre tekrar"

                placeholderTextColor="#A0A7B5"

              />

              <TouchableOpacity

                style={styles.primaryModalButton}

                onPress={handleUpdatePassword}

              >

                <Text style={styles.primaryModalButtonText}>

                  Şifreyi Güncelle

                </Text>

              </TouchableOpacity>

              <TouchableOpacity

                style={styles.cancelModalButton}

                onPress={() => setPasswordModalVisible(false)}

              >

                <Text style={styles.cancelModalButtonText}>Vazgeç</Text>

              </TouchableOpacity>

            </View>

          </ScrollView>

        </KeyboardAvoidingView>

      </Modal>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  safeArea: {

    flex: 1,

    backgroundColor: "#EEF2FF",

  },

  container: {

    flex: 1,

    paddingHorizontal: 16,

    paddingTop: 8,

    paddingBottom: 16,

  },

  subtitle: {

    fontSize: 16,

    color: "#6B7280",

    lineHeight: 24,

    marginBottom: 28,

  },

  userRow: {

    flexDirection: "row",

    alignItems: "center",

    marginBottom: 26,

  },

  avatar: {

    width: 72,

    height: 72,

    borderRadius: 22,

    backgroundColor: "#6674F7",

    justifyContent: "center",

    alignItems: "center",

    marginRight: 16,

    shadowColor: "#6674F7",

    shadowOpacity: 0.25,

    shadowRadius: 16,

    shadowOffset: { width: 0, height: 8 },

    elevation: 5,

  },

  avatarText: {

    color: "#FFFFFF",

    fontSize: 26,

    fontWeight: "900",

  },

  userName: {

    fontSize: 22,

    fontWeight: "900",

    color: "#182033",

    marginBottom: 4,

  },

  userEmail: {

    fontSize: 15,

    color: "#6B7280",

  },

  sectionTitle: {

    fontSize: 16,

    fontWeight: "900",

    color: "#182033",

    marginTop: 22,

    marginBottom: 10,

  },

  settingsCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    paddingHorizontal: 18,

    paddingVertical: 6,

    borderWidth: 1,

    borderColor: "#E8ECF5",

    shadowColor: "#1F2A44",

    shadowOpacity: 0.06,

    shadowRadius: 14,

    shadowOffset: { width: 0, height: 6 },

    elevation: 3,

  },

  settingRow: {

    minHeight: 64,

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

  },

  settingLabel: {

    fontSize: 17,

    color: "#182033",

  },

  settingValue: {

    fontSize: 17,

    fontWeight: "900",

    color: "#182033",

  },

  arrowText: {

    fontSize: 22,

    fontWeight: "800",

    color: "#6674F7",

  },

  divider: {

    height: 1,

    backgroundColor: "#E8ECF5",

  },

  logoutButton: {

    height: 58,

    borderRadius: 20,

    backgroundColor: "#FF5A5F",

    justifyContent: "center",

    alignItems: "center",

    marginTop: 22,

  },

  logoutText: {

    color: "#FFFFFF",

    fontSize: 17,

    fontWeight: "900",

  },

  bottomNav: {

    marginTop: "auto",

    flexDirection: "row",

    justifyContent: "space-around",

    alignItems: "center",

    borderWidth: 1,

    borderColor: "#E6EAF2",

    borderRadius: 999,

    paddingVertical: 16,

    backgroundColor: "#FFFFFF",

    shadowColor: "#1F2A44",

    shadowOpacity: 0.06,

    shadowRadius: 12,

    shadowOffset: { width: 0, height: 6 },

    elevation: 3,

  },

  activeNav: {

    color: "#6674F7",

    fontWeight: "800",

    fontSize: 16,

  },

  navText: {

    color: "#7B8494",

    fontWeight: "600",

    fontSize: 16,

  },

  modalOverlay: {

    flex: 1,

    backgroundColor: "rgba(24, 32, 51, 0.35)",

    justifyContent: "center",

  },

  modalScrollContent: {

    flexGrow: 1,

    justifyContent: "center",

    paddingHorizontal: 22,

  },

  modalCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    padding: 20,

    borderWidth: 1,

    borderColor: "#E8ECF5",

  },

  modalTitle: {

    fontSize: 22,

    fontWeight: "900",

    color: "#182033",

    marginBottom: 8,

  },

  modalSubtitle: {

    fontSize: 15,

    color: "#6B7280",

    lineHeight: 22,

    marginBottom: 16,

  },

  input: {

    minHeight: 54,

    borderRadius: 16,

    borderWidth: 1,

    borderColor: "#DCE3EE",

    backgroundColor: "#F8FAFC",

    paddingHorizontal: 16,

    fontSize: 16,

    color: "#111827",

    marginBottom: 12,

  },

  primaryModalButton: {

    height: 54,

    borderRadius: 18,

    backgroundColor: "#6674F7",

    justifyContent: "center",

    alignItems: "center",

    marginTop: 4,

  },

  primaryModalButtonText: {

    color: "#FFFFFF",

    fontSize: 16,

    fontWeight: "900",

  },

  cancelModalButton: {

    height: 50,

    borderRadius: 18,

    justifyContent: "center",

    alignItems: "center",

    marginTop: 8,

  },

  cancelModalButtonText: {

    color: "#7B8494",

    fontSize: 16,

    fontWeight: "800",

  },

});