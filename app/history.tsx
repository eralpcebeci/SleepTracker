import { useEffect, useState } from "react";

import { getCurrentUserId } from "../src/services/sessionService";

import {
  Alert,

  ScrollView,

  StyleSheet,

  Text,

  TouchableOpacity,

  View,
} from "react-native";

import { router } from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  deleteSleepRecord,

  getAllSleepRecords,
} from "../src/services/sleepService";

import { formatDuration } from "../src/utils/sleepCalculations";

export default function HistoryScreen() {

  const [records, setRecords] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const fetchRecords = async () => {

  const userId = getCurrentUserId();

  if (!userId) {

    router.replace("/" as any);

    return;

  }

  const data = await getAllSleepRecords(userId);

  setRecords(data as any[]);

  setLoading(false);

};

  useEffect(() => {

    fetchRecords();

  }, []);

  const handleDeleteRecord = (recordId: number) => {

    Alert.alert(

      "Kaydı Sil",

      "Bu uyku kaydını silmek istediğine emin misin?",

      [

        {

          text: "Vazgeç",

          style: "cancel",

        },

        {

          text: "Sil",

          style: "destructive",

          onPress: async () => {

            await deleteSleepRecord(recordId);

            await fetchRecords();

          },

        },

      ]

    );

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

      <View style={styles.container}>

        <View style={styles.topRow}>

          <TouchableOpacity

  onPress={() => router.replace("/dashboard" as any)}

  style={styles.backButton}

>

            <Text style={styles.backText}>←</Text>

          </TouchableOpacity>

          <View style={styles.headerBlock}>

            <Text style={styles.title}>Geçmiş Kayıtlar</Text>

            <Text style={styles.subtitle}>Önceki uyku kayıtlarını incele.</Text>

          </View>

        </View>

        <ScrollView

          style={styles.listArea}

          contentContainerStyle={styles.listContent}

          showsVerticalScrollIndicator={false}

        >

          {records.length === 0 ? (

            <View style={styles.emptyCard}>

              <Text style={styles.emptyTitle}>Henüz kayıt yok</Text>

              <Text style={styles.emptyText}>

                İlk uyku kaydını oluşturduğunda burada listelenecek.

              </Text>

            </View>

          ) : (

            records.map((item) => (

              <TouchableOpacity

                key={item.id}

                style={styles.recordCard}

                onPress={() =>

                  router.push({

                    pathname: "/result" as any,

                    params: {

                      id: String(item.id),

                      durationMinutes: String(item.duration_minutes),

                      qualityScore: String(item.quality_score),

                      energyLevel: String(item.energy_level),

                      note: item.note || "",

                    },

                  })

                }

              >

                <View style={styles.leftArea}>

                  <Text style={styles.recordDate}>

                    {new Date(item.created_at).toLocaleDateString("tr-TR")}

                  </Text>

                  <Text style={styles.recordInfo}>

                    {formatDuration(item.duration_minutes)} • Enerji:{" "}

                    {item.energy_level}

                  </Text>

                  {item.note ? (

                    <Text style={styles.noteText}>Not: {item.note}</Text>

                  ) : null}

                </View>

                <View style={styles.rightArea}>

                  <View style={styles.scoreBadge}>

                    <Text style={styles.scoreText}>{item.quality_score}/100</Text>

                  </View>

                  <TouchableOpacity

                    style={styles.deleteButton}

                    onPress={() => handleDeleteRecord(item.id)}

                  >

                    <Text style={styles.deleteText}>Sil</Text>

                  </TouchableOpacity>

                </View>

              </TouchableOpacity>

            ))

          )}

        </ScrollView>

        <View style={styles.bottomNav}>

          <TouchableOpacity onPress={() => router.replace("/dashboard" as any)}>

            <Text style={styles.navText}>Ana Sayfa</Text>

          </TouchableOpacity>

          <Text style={styles.activeNav}>Geçmiş</Text>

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

    height: 74,

    flexDirection: "row",

    alignItems: "center",

    gap: 14,

    marginBottom: 18,

  },

  backButton: {

    width: 46,

    height: 46,

    borderRadius: 23,

    borderWidth: 1,

    borderColor: "#E5E7EB",

    backgroundColor: "#FFFFFF",

    justifyContent: "center",

    alignItems: "center",

  },

  backText: {

    fontSize: 24,

    color: "#374151",

    fontWeight: "700",

  },

  headerBlock: {

    height: 74,

    justifyContent: "center",

  },

  title: {

    fontSize: 30,

    fontWeight: "800",

    color: "#182033",

  },

  subtitle: {

    fontSize: 15,

    color: "#6B7280",

    marginTop: 4,

  },

  listArea: {

    flex: 1,

  },

  listContent: {

    paddingBottom: 16,

  },

  recordCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 20,

    padding: 18,

    marginBottom: 14,

    borderWidth: 1,

    borderColor: "#E8ECF5",

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    shadowColor: "#1F2A44",

    shadowOpacity: 0.05,

    shadowRadius: 10,

    shadowOffset: { width: 0, height: 4 },

    elevation: 2,

  },

  leftArea: {

    flex: 1,

    paddingRight: 10,

  },

  recordDate: {

    fontSize: 14,

    fontWeight: "600",

    color: "#6B7280",

  },

  recordInfo: {

    fontSize: 16,

    fontWeight: "700",

    color: "#182033",

    marginTop: 3,

  },

  noteText: {

    fontSize: 13,

    color: "#7B8494",

    marginTop: 6,

    lineHeight: 18,

  },

  rightArea: {

    alignItems: "flex-end",

    gap: 8,

  },

  scoreBadge: {

    backgroundColor: "#EEF2FF",

    borderRadius: 999,

    paddingVertical: 8,

    paddingHorizontal: 12,

  },

  scoreText: {

    color: "#6674F7",

    fontWeight: "800",

  },

  deleteButton: {

    backgroundColor: "#FFE8EA",

    borderRadius: 999,

    paddingVertical: 6,

    paddingHorizontal: 12,

  },

  deleteText: {

    color: "#FF5A5F",

    fontWeight: "800",

    fontSize: 12,

  },

  emptyCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    padding: 24,

    borderWidth: 1,

    borderColor: "#E8ECF5",

  },

  emptyTitle: {

    fontSize: 20,

    fontWeight: "800",

    color: "#182033",

    marginBottom: 8,

  },

  emptyText: {

    fontSize: 15,

    color: "#6B7280",

    lineHeight: 22,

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