import { router, useFocusEffect } from "expo-router";

import { LinearGradient } from "expo-linear-gradient";

import { useCallback, useState } from "react";

import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { getUserById } from "../src/services/authService";

import { getCurrentUserId } from "../src/services/sessionService";

import {
  getAllSleepRecords,

  getLastSleepRecord,
} from "../src/services/sleepService";

export default function DashboardScreen() {

  const [lastRecord, setLastRecord] = useState<any>(null);

  const [records, setRecords] = useState<any[]>([]);

  const [targetHour, setTargetHour] = useState(7);

  useFocusEffect(

    useCallback(() => {

      const fetchData = async () => {

        const userId = getCurrentUserId();

            if (!userId) {

                     router.replace("/" as any);

                return;

}

        const last = await getLastSleepRecord(userId);

        const all = await getAllSleepRecords(userId);

        const user = await getUserById(userId);

        setLastRecord(last);

        setRecords(all || []);

        setTargetHour(user?.sleep_goal || 7);

      };

      fetchData();

    }, [])

  );

  let summaryText = "Henüz veri yok.";

  if (lastRecord) {

    const score = lastRecord.quality_score;

    if (score >= 85) {

      summaryText = "Harika! Uyku düzenin çok iyi gidiyor.";

    } else if (score >= 65) {

      summaryText = "Fena değil. Biraz daha iyi uyuyabilirsin.";

    } else {

      summaryText = "Uyku süren düşük. Daha erken uyumayı dene.";

    }

  }

  const last7Records = records.slice(0, 7);

  const weeklyAverageMinutes =

    last7Records.length > 0

      ? Math.floor(

          last7Records.reduce(

            (sum, item) => sum + item.duration_minutes,

            0

          ) / last7Records.length

        )

      : 0;

  const weeklyAverageHour = weeklyAverageMinutes / 60;

  const progressPercent =

    weeklyAverageHour > 0

      ? Math.min(Math.round((weeklyAverageHour / targetHour) * 100), 100)

      : 0;

  const weeklyAverageText = `${Math.floor(

    weeklyAverageMinutes / 60

  )}.${Math.round((weeklyAverageMinutes % 60) / 6)}`;

  const progressMessage =

    progressPercent >= 100 ? "Hedef tamamlandı" : "Uyku açığı var";

  return (

    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>

      <View style={styles.container}>

        <View style={styles.topRow}>

          <View>

            <Text style={styles.greeting}>Günaydın 👋</Text>

            <Text style={styles.name}>Eralp</Text>

          </View>

          

        </View>

        <LinearGradient

          colors={["#6674F7", "#7482FF"]}

          start={{ x: 0, y: 0 }}

          end={{ x: 1, y: 1 }}

          style={styles.summaryCard}

        >

          <Text style={styles.summaryTitle}>Son Uyku Özeti</Text>

          <Text style={styles.summaryDuration}>

            {lastRecord

              ? `${Math.floor(lastRecord.duration_minutes / 60)}s ${

                  lastRecord.duration_minutes % 60

                }dk`

              : "--"}

          </Text>

          <Text style={styles.summarySubtitle}>{summaryText}</Text>

          <View style={styles.summaryBoxesRow}>

            <View style={styles.summaryMiniBox}>

              <Text style={styles.summaryMiniLabel}>Uyku Skoru</Text>

              <Text style={styles.summaryMiniValue}>

                {lastRecord ? `${lastRecord.quality_score}/100` : "--"}

              </Text>

            </View>

            <View style={styles.summaryMiniBox}>

              <Text style={styles.summaryMiniLabel}>Enerji Tahmini</Text>

              <Text style={styles.summaryMiniValue}>

                {lastRecord ? lastRecord.energy_level : "--"}

              </Text>

            </View>

          </View>

        </LinearGradient>

        <View style={styles.createCard}>

          <Text style={styles.createTitle}>Yeni kayıt oluştur</Text>

          <Text style={styles.createSubtitle}>

            Yeni uyku verini ekleyerek süreni, skorunu ve enerji analizini

            hemen gör.

          </Text>

          <TouchableOpacity

            style={styles.addButton}

            onPress={() => router.replace("/add-sleep" as any)}

          >

            <LinearGradient

              colors={["#6674F7", "#7482FF"]}

              start={{ x: 0, y: 0 }}

              end={{ x: 1, y: 1 }}

              style={styles.addButtonGradient}

            >

              <Text style={styles.addButtonText}>+ Yeni Uyku Ekle</Text>

            </LinearGradient>

          </TouchableOpacity>

        </View>

        <View style={styles.progressCard}>

          <Text style={styles.progressTitle}>Haftalık Hedef İlerlemesi</Text>

          <View style={styles.progressHeaderRow}>

            <Text style={styles.progressSub}>

              {targetHour} saat ortalama hedefi

            </Text>

            <Text style={styles.progressSub}>%{progressPercent}</Text>

          </View>

          <View style={styles.progressBarBg}>

            <View

              style={[

                styles.progressBarFill,

                { width: `${progressPercent}%` },

              ]}

            />

          </View>

          <View style={styles.badgesRow}>

            <View style={styles.blueBadge}>

              <Text style={styles.blueBadgeText}>

                {weeklyAverageText} saat ortalama

              </Text>

            </View>

            <View style={styles.orangeBadge}>

              <Text style={styles.orangeBadgeText}>{progressMessage}</Text>

            </View>

          </View>

        </View>

        <View style={styles.bottomNav}>

          <Text style={styles.activeNav}>Ana Sayfa</Text>

          <TouchableOpacity onPress={() => router.replace("/history" as any)}>

            <Text style={styles.navText}>Geçmiş</Text>

          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace("/analyze" as any)}>

            <Text style={styles.navText}>Analiz</Text>

          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace("/profile" as any)}>

            <Text style={styles.navText}>Profil</Text>

          </TouchableOpacity>

        </View>

      </View>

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

    backgroundColor: "#EEF2FF",

    paddingHorizontal: 16,

    paddingTop: 8,

    paddingBottom: 16,

  },

  topRow: {

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    marginBottom: 20,

  },

  greeting: {

    fontSize: 15,

    color: "#6B7280",

    marginBottom: 2,

  },

  name: {

    fontSize: 28,

    fontWeight: "800",

    color: "#182033",

  },


  summaryCard: {

    borderRadius: 28,

    padding: 18,

    marginBottom: 14,

  },

  summaryTitle: {

    fontSize: 16,

    fontWeight: "700",

    color: "#FFFFFF",

    marginBottom: 10,

  },

  summaryDuration: {

    fontSize: 34,

    fontWeight: "800",

    color: "#FFFFFF",

    marginBottom: 8,

  },

  summarySubtitle: {

    fontSize: 14,

    lineHeight: 22,

    color: "#EEF2FF",

    marginBottom: 18,

  },

  summaryBoxesRow: {

    flexDirection: "row",

    gap: 12,

  },

  summaryMiniBox: {

    flex: 1,

    backgroundColor: "rgba(255,255,255,0.12)",

    borderWidth: 1,

    borderColor: "rgba(255,255,255,0.18)",

    borderRadius: 20,

    padding: 14,

  },

  summaryMiniLabel: {

    fontSize: 14,

    color: "#EEF2FF",

    marginBottom: 8,

  },

  summaryMiniValue: {

    fontSize: 22,

    fontWeight: "800",

    color: "#FFFFFF",

  },

  createCard: {

    borderWidth: 2,

    borderStyle: "dashed",

    borderColor: "#CDD4FB",

    borderRadius: 24,

    padding: 18,

    marginBottom: 14,

    backgroundColor: "#F8F9FF",

  },

  createTitle: {

    fontSize: 16,

    fontWeight: "800",

    color: "#182033",

    marginBottom: 10,

  },

  createSubtitle: {

    fontSize: 14,

    lineHeight: 22,

    color: "#6B7280",

    marginBottom: 18,

  },

  addButton: {

    borderRadius: 20,

    overflow: "hidden",

  },

  addButtonGradient: {

    height: 58,

    justifyContent: "center",

    alignItems: "center",

    borderRadius: 20,

  },

  addButtonText: {

    color: "#FFFFFF",

    fontSize: 18,

    fontWeight: "800",

  },

  progressCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    borderWidth: 1,

    borderColor: "#E8ECF5",

    padding: 18,

  },

  progressTitle: {

    fontSize: 16,

    fontWeight: "800",

    color: "#182033",

    marginBottom: 14,

  },

  progressHeaderRow: {

    flexDirection: "row",

    justifyContent: "space-between",

    marginBottom: 12,

  },

  progressSub: {

    fontSize: 14,

    color: "#6B7280",

  },

  progressBarBg: {

    height: 12,

    borderRadius: 999,

    backgroundColor: "#E7EBF8",

    overflow: "hidden",

    marginBottom: 16,

  },

  progressBarFill: {

    height: "100%",

    backgroundColor: "#6674F7",

    borderRadius: 999,

  },

  badgesRow: {

    flexDirection: "row",

    gap: 12,

  },

  blueBadge: {

    backgroundColor: "#EEF2FF",

    borderRadius: 999,

    paddingVertical: 10,

    paddingHorizontal: 14,

  },

  blueBadgeText: {

    color: "#6674F7",

    fontWeight: "700",

  },

  orangeBadge: {

    backgroundColor: "#FFF4DD",

    borderRadius: 999,

    paddingVertical: 10,

    paddingHorizontal: 14,

  },

  orangeBadgeText: {

    color: "#D99A1A",

    fontWeight: "700",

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

});