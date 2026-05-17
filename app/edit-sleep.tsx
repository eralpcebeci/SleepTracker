import { useEffect, useState } from "react";

import {
  Alert,

  Modal,

  Platform,

  ScrollView,

  StyleSheet,

  Text,

  TextInput,

  TouchableOpacity,

  View,
} from "react-native";

import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import { router, useLocalSearchParams } from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import { LinearGradient } from "expo-linear-gradient";

import { getCurrentUserId } from "../src/services/sessionService";

import {
  getSleepRecordById,
  getTotalSleepMinutesByDate,
  updateSleepRecord,
} from "../src/services/sleepService";

import {
  calculateSleepDuration,

  calculateSleepScore,

  formatDuration,

  getEnergyLevel,
} from "../src/utils/sleepCalculations";

export default function EditSleepScreen() {

  const { id } = useLocalSearchParams<{ id: string }>();

  const [sleepStart, setSleepStart] = useState<Date | null>(null);

  const [sleepEnd, setSleepEnd] = useState<Date | null>(null);

  const [note, setNote] = useState("");

  const [pickerType, setPickerType] = useState<"start" | "end" | null>(null);

  const [tempPickerValue, setTempPickerValue] = useState<Date>(new Date());

  const [loading, setLoading] = useState(true);

  const toDateFromTime = (time: string) => {

    const [hour, minute] = time.split(":").map(Number);

    const date = new Date();

    date.setHours(hour);

    date.setMinutes(minute);

    date.setSeconds(0);

    date.setMilliseconds(0);

    return date;

  };

  const formatTime = (date: Date | null) => {

    if (!date) return "";

    const hours = String(date.getHours()).padStart(2, "0");

    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${hours}:${minutes}`;

  };

  useEffect(() => {

    const loadRecord = async () => {

      try {

        const record = await getSleepRecordById(Number(id));

        if (!record) {

          Alert.alert("Hata", "Kayıt bulunamadı.");

          router.back();

          return;

        }

        setSleepStart(toDateFromTime(record.sleep_start));

        setSleepEnd(toDateFromTime(record.sleep_end));

        setNote(record.note || "");

      } catch (error) {

        console.log("Kayıt yükleme hatası:", error);

        Alert.alert("Hata", "Kayıt yüklenirken bir sorun oluştu.");

        router.back();

      } finally {

        setLoading(false);

      }

    };

    loadRecord();

  }, [id]);

  const sleepStartText = formatTime(sleepStart);

  const sleepEndText = formatTime(sleepEnd);

  const durationMinutes =

    sleepStart && sleepEnd

      ? calculateSleepDuration(sleepStartText, sleepEndText)

      : 0;

  const qualityScore =

    durationMinutes > 0 ? calculateSleepScore(durationMinutes) : 0;

  const energyLevel = qualityScore > 0 ? getEnergyLevel(qualityScore) : "";

  const handlePickerChange = (

    event: DateTimePickerEvent,

    selectedDate?: Date

  ) => {

    if (!selectedDate) return;

    setTempPickerValue(new Date(selectedDate));

  };

  const handleConfirmPicker = () => {

    if (pickerType === "start") {

      setSleepStart(tempPickerValue);

    }

    if (pickerType === "end") {

      setSleepEnd(tempPickerValue);

    }

    setPickerType(null);

  };

  const handleSave = async () => {

    try {

      if (!sleepStart || !sleepEnd) {

        Alert.alert("Eksik bilgi", "Lütfen yatış ve kalkış saatini seçiniz.");

        return;

      }

      if (durationMinutes <= 0) {

        Alert.alert("Geçersiz kayıt", "Uyku süresi hesaplanamadı.");

        return;

      }

      if (durationMinutes > 24 * 60) {

        Alert.alert(

          "Geçersiz kayıt",

          "Tek bir uyku kaydı 24 saati geçemez."

        );

        return;

      }

      const userId = getCurrentUserId();

      if (!userId) {

        router.replace("/" as any);

        return;

      }

      const todayKey = new Date().toISOString().split("T")[0];

      const existingMinutes = await getTotalSleepMinutesByDate(

        userId,

        todayKey

      );

      if (existingMinutes + durationMinutes > 24 * 60) {

        Alert.alert(

          "Geçersiz kayıt",

          "Aynı gün içinde toplam uyku süresi 24 saati geçemez."

        );

        return;

      }

      await updateSleepRecord(

        Number(id),

        sleepStartText,

        sleepEndText,

        durationMinutes,

        qualityScore,

        energyLevel,

        note

      );

      Alert.alert("Başarılı", "Uyku kaydı güncellendi.");

      router.replace("/history" as any);

    } catch (error) {

      console.log("Güncelleme hatası:", error);

      Alert.alert("Hata", "Uyku kaydı güncellenirken bir sorun oluştu.");

    }

  };

  if (loading) {

    return (

      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>

        <View style={styles.container} />

      </SafeAreaView>

    );

  }

  return (

    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>

      <ScrollView

        style={styles.container}

        contentContainerStyle={styles.scrollContent}

        showsVerticalScrollIndicator={false}

      >

        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>

          <Text style={styles.backButtonText}>←</Text>

        </TouchableOpacity>

        <Text style={styles.title}>Uyku Kaydını Düzenle</Text>

        <Text style={styles.subtitle}>

          Seçili uyku kaydının saatlerini ve notunu güncelleyebilirsin.

        </Text>

        <Text style={styles.label}>Yatış Saati</Text>

        <TouchableOpacity

          style={styles.timeButton}

          onPress={() => {

            setTempPickerValue(sleepStart || new Date());

            setPickerType("start");

          }}

        >

          <Text style={styles.timeText}>{sleepStartText}</Text>

        </TouchableOpacity>

        <Text style={styles.label}>Kalkış Saati</Text>

        <TouchableOpacity

          style={styles.timeButton}

          onPress={() => {

            setTempPickerValue(sleepEnd || new Date());

            setPickerType("end");

          }}

        >

          <Text style={styles.timeText}>{sleepEndText}</Text>

        </TouchableOpacity>

        <Text style={styles.label}>Uyku Notu</Text>

        <TextInput

          placeholder="Uyku notunu güncelle"

          placeholderTextColor="#A0A7B5"

          style={[styles.input, styles.textarea]}

          value={note}

          onChangeText={setNote}

          multiline

        />

        <View style={styles.liveCard}>

          <Text style={styles.liveTitle}>Güncel Hesaplama</Text>

          <View style={styles.liveRow}>

            <View style={styles.liveBox}>

              <Text style={styles.liveLabel}>Süre</Text>

              <Text style={styles.liveValue}>

                {durationMinutes > 0 ? formatDuration(durationMinutes) : "--"}

              </Text>

            </View>

            <View style={styles.liveBox}>

              <Text style={styles.liveLabel}>Tahmini Skor</Text>

              <Text style={styles.liveValue}>

                {qualityScore > 0 ? qualityScore : "--"}

              </Text>

            </View>

          </View>

        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleSave}>

          <LinearGradient

            colors={["#6674F7", "#7482FF"]}

            start={{ x: 0, y: 0 }}

            end={{ x: 1, y: 1 }}

            style={styles.primaryButtonGradient}

          >

            <Text style={styles.primaryButtonText}>Değişiklikleri Kaydet</Text>

          </LinearGradient>

        </TouchableOpacity>

      </ScrollView>

      <Modal visible={pickerType !== null} transparent animationType="slide">

        <View style={styles.modalOverlay}>

          <View style={styles.modalCard}>

            <View style={styles.modalHeader}>

              <TouchableOpacity onPress={handleConfirmPicker}>

                <Text style={styles.modalDone}>Tamam</Text>

              </TouchableOpacity>

            </View>

            <View style={styles.pickerWrapper}>

              <DateTimePicker

                value={tempPickerValue}

                mode="time"

                is24Hour

                display={Platform.OS === "ios" ? "spinner" : "default"}

                onChange={handlePickerChange}

                style={styles.picker}

                themeVariant="light"

              />

            </View>

          </View>

        </View>

      </Modal>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  safeArea: {

    flex: 1,

    backgroundColor: "#FFFFFF",

  },

  container: {

    flex: 1,

    backgroundColor: "#FFFFFF",

    paddingHorizontal: 20,

    paddingTop: 12,

  },

  scrollContent: {

    paddingBottom: 30,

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

  timeButton: {

    minHeight: 58,

    borderRadius: 18,

    borderWidth: 1,

    borderColor: "#DCE3EE",

    backgroundColor: "#F8FAFC",

    paddingHorizontal: 18,

    justifyContent: "center",

    marginBottom: 18,

  },

  timeText: {

    fontSize: 16,

    color: "#111827",

  },

  input: {

    minHeight: 58,

    borderRadius: 18,

    borderWidth: 1,

    borderColor: "#DCE3EE",

    backgroundColor: "#F8FAFC",

    paddingHorizontal: 18,

    paddingVertical: 14,

    fontSize: 16,

    color: "#111827",

    marginBottom: 18,

  },

  textarea: {

    minHeight: 100,

    textAlignVertical: "top",

  },

  liveCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 20,

    padding: 18,

    marginBottom: 18,

    borderWidth: 1,

    borderColor: "#E8ECF5",

  },

  liveTitle: {

    fontSize: 16,

    fontWeight: "800",

    color: "#182033",

    marginBottom: 12,

  },

  liveRow: {

    flexDirection: "row",

    gap: 12,

  },

  liveBox: {

    flex: 1,

    backgroundColor: "#F8FAFC",

    borderRadius: 16,

    padding: 14,

    borderWidth: 1,

    borderColor: "#E8ECF5",

  },

  liveLabel: {

    fontSize: 13,

    color: "#6B7280",

    marginBottom: 8,

  },

  liveValue: {

    fontSize: 22,

    fontWeight: "800",

    color: "#182033",

  },

  primaryButton: {

    borderRadius: 20,

    overflow: "hidden",

  },

  primaryButtonGradient: {

    height: 58,

    justifyContent: "center",

    alignItems: "center",

    borderRadius: 20,

  },

  primaryButtonText: {

    color: "#FFFFFF",

    fontSize: 18,

    fontWeight: "800",

  },

  modalOverlay: {

    flex: 1,

    backgroundColor: "rgba(0,0,0,0.30)",

    justifyContent: "flex-end",

  },

  modalCard: {

    backgroundColor: "#FFFFFF",

    borderTopLeftRadius: 24,

    borderTopRightRadius: 24,

    paddingBottom: 24,

    minHeight: 300,

    borderWidth: 1,

    borderColor: "#E5E7EB",

  },

  modalHeader: {

    alignItems: "flex-end",

    paddingHorizontal: 20,

    paddingTop: 16,

    paddingBottom: 8,

  },

  modalDone: {

    color: "#6674F7",

    fontSize: 17,

    fontWeight: "800",

  },

  pickerWrapper: {

    alignItems: "center",

    justifyContent: "center",

    minHeight: 220,

    backgroundColor: "#FFFFFF",

    paddingHorizontal: 12,

  },

  picker: {

    width: 320,

    height: 180,

  },

});