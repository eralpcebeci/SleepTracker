import { router, useLocalSearchParams } from "expo-router";

import { useEffect, useState } from "react";

import {
  Animated,

  ScrollView,

  Share,

  StyleSheet,

  Text,

  TouchableOpacity,

  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { formatDuration } from "../src/utils/sleepCalculations";

import { getSleepRecordById } from "../src/services/sleepService";

export default function ResultScreen() {

  const scaleAnim = useState(new Animated.Value(0.8))[0];

  const opacityAnim = useState(new Animated.Value(0))[0];

  const [recordDetail, setRecordDetail] = useState<any>(null);



  useEffect(() => {

    Animated.parallel([

      Animated.spring(scaleAnim, {

        toValue: 1,

        useNativeDriver: true,

      }),

      Animated.timing(opacityAnim, {

        toValue: 1,

        duration: 400,

        useNativeDriver: true,

      }),

    ]).start();

  }, []);

  const { id, durationMinutes, qualityScore, energyLevel ,note } = useLocalSearchParams<{

  id?: string;

    durationMinutes: string;

    qualityScore: string;

    energyLevel: string;

    note?: string;

  }>();

  useEffect(() => {

  const fetchRecordDetail = async () => {

    if (!id) return;

    const detail = await getSleepRecordById(Number(id));

    setRecordDetail(detail);

  };

  fetchRecordDetail();

}, [id]);

  const duration = Number(durationMinutes || 0);

  const score = Number(qualityScore || 0);

  let comment = "Uyku düzenin geliştirilebilir.";

  let firstBadge = "Takip edilmeli";

  let secondBadge = "Geliştirilebilir";

  if (score >= 85) {

    comment =

      "Uyku süren ideal aralıkta. Bugün odaklanma ve günlük tempo açısından daha dengeli görünüyorsun.";

    firstBadge = "Düzenli";

    secondBadge = "Kaliteli uyku";

  } else if (score >= 65) {

    comment =

      "Enerji seviyen orta düzeyde. Biraz daha düzenli uyku ile günlük performansını artırabilirsin.";

    firstBadge = "Orta seviye";

    secondBadge = "İyileştirilebilir";

  } else {

    comment =

      "Uyku süren düşük görünüyor. Daha erken yatmak ve düzenli uyku hedefi oluşturmak faydalı olabilir.";

    firstBadge = "Düşük süre";

    secondBadge = "Dikkat edilmeli";

  }

const handleShare = async () => {

  const cleanNote =

    typeof note === "string"

      ? note.replace(/'\s*:\s*""\}/g, "").trim()

      : "";

  const shareText = `Uyku Sonucum 🌙

Toplam Süre: ${formatDuration(duration)}

Uyku Skoru: ${score}/100

Enerji Seviyesi: ${energyLevel || "--"}${

    cleanNote ? `

Not: ${cleanNote}` : ""

  }

${comment}

SleepTrack ile oluşturuldu.`;

  await Share.share({

    message: shareText,

  });

};


  return (

    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>

      <View style={styles.container}>

        <ScrollView

          showsVerticalScrollIndicator={false}

          contentContainerStyle={styles.scrollContent}

        >

          <View style={styles.headerRow}>

            <TouchableOpacity

              onPress={() => router.back()}

              style={styles.backButton}

            >

              <Text style={styles.backText}>←</Text>

            </TouchableOpacity>

          </View>

          <Text style={styles.title}>Uyku Sonucu</Text>

          <Text style={styles.subtitle}>

            Girdiğin veriye göre günlük enerji analizin oluşturuldu.

          </Text>

          <Animated.View

            style={[

              styles.resultCircle,

              {

                transform: [{ scale: scaleAnim }],

                opacity: opacityAnim,

              },

            ]}

          >

            <Text style={styles.circleLabel}>Toplam Süre</Text>

            <Text style={styles.circleDuration}>{formatDuration(duration)}</Text>

            <Text style={styles.circleScore}>Skor: {score}/100</Text>

          </Animated.View>

          <View style={styles.infoCard}>

            <Text style={styles.cardTitle}>Enerji Seviyesi</Text>

            <Text style={styles.energyText}>{energyLevel || "--"}</Text>

            <Text style={styles.cardDescription}>

              Bugünkü enerji tahminin uyku süren ve skoruna göre hesaplandı.

            </Text>

          </View>

              {recordDetail ? (

  <View style={styles.infoCard}>

    <Text style={styles.cardTitle}>Ortam ve Hava Bilgisi</Text>

    <Text style={styles.metaText}>

      Şehir: {recordDetail.city || "Belirtilmedi"}

    </Text>

    <Text style={styles.metaText}>

      Yatılan Yer: {recordDetail.sleep_location || "Belirtilmedi"}

    </Text>

    <Text style={styles.metaText}>

      Hava:{" "}

      {recordDetail.weather_temperature

        ? `${recordDetail.weather_temperature}°C`

        : "Alınamadı"}

    </Text>

    <Text style={styles.metaText}>

      Durum: {recordDetail.weather_condition || "Alınamadı"}

    </Text>

  </View>

) : null}

{recordDetail?.ai_comment ? (

  <View style={styles.infoCard}>

    <Text style={styles.cardTitle}>AI Uyku Yorumu</Text>

    <Text style={styles.cardDescription}>{recordDetail.ai_comment}</Text>

  </View>

) : null}
          

          <View style={styles.infoCard}>

            <Text style={styles.cardTitle}>Sistem Yorumu</Text>

            <Text style={styles.cardDescription}>{comment}</Text>

            <View style={styles.badgeRow}>

              <View style={styles.successBadge}>

                <Text style={styles.successBadgeText}>{firstBadge}</Text>

              </View>

              <View style={styles.successBadge}>

                <Text style={styles.successBadgeText}>{secondBadge}</Text>

              </View>

            </View>

          </View>
{id && (

  <TouchableOpacity

    style={styles.editButton}

    onPress={() =>

      router.push({

        pathname: "/edit-sleep" as any,

        params: { id },

      })

    }

  >

    <Text style={styles.editButtonText}>Kaydı Düzenle</Text>

  </TouchableOpacity>

)}
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>

            <Text style={styles.shareButtonText}>Sonucu Paylaş</Text>

          </TouchableOpacity>

          <TouchableOpacity

            style={styles.button}

            onPress={() => router.replace("/dashboard" as any)}

          >

            <Text style={styles.buttonText}>Tamam</Text>

          </TouchableOpacity>

        </ScrollView>

      </View>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  editButton: {

  height: 54,

  borderRadius: 18,

  backgroundColor: "#EEF2FF",

  borderWidth: 1,

  borderColor: "#CDD4FB",

  justifyContent: "center",

  alignItems: "center",

  marginBottom: 12,

},

editButtonText: {

  color: "#6674F7",

  fontSize: 16,

  fontWeight: "800",

},

  safeArea: {

    flex: 1,

    backgroundColor: "#EEF2FF",

  },

  container: {

    flex: 1,

    backgroundColor: "#EEF2FF",

    paddingHorizontal: 16,

    paddingTop: 8,

  },

  scrollContent: {

    paddingBottom: 24,

  },

  headerRow: {

    height: 50,

    justifyContent: "center",

    marginBottom: 4,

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

  title: {

    fontSize: 32,

    fontWeight: "800",

    color: "#182033",

    marginBottom: 8,

  },

  subtitle: {

    fontSize: 15,

    color: "#6B7280",

    lineHeight: 22,

    marginBottom: 20,

  },

  resultCircle: {

    width: 200,

    height: 200,

    borderRadius: 100,

    backgroundColor: "#6674F7",

    alignSelf: "center",

    justifyContent: "center",

    alignItems: "center",

    marginBottom: 24,

    shadowColor: "#6674F7",

    shadowOpacity: 0.45,

    shadowRadius: 30,

    shadowOffset: { width: 0, height: 15 },

    elevation: 8,

  },

  circleLabel: {

    color: "#EEF2FF",

    fontSize: 14,

    marginBottom: 8,

    textAlign: "center",

  },

  circleDuration: {

    color: "#FFFFFF",

    fontSize: 38,

    fontWeight: "900",

    letterSpacing: 0.5,

    marginBottom: 6,

    textAlign: "center",

  },

  circleScore: {

    color: "#EEF2FF",

    fontSize: 15,

    fontWeight: "600",

    textAlign: "center",

  },

  infoCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    padding: 18,

    marginBottom: 14,

    shadowColor: "#1F2A44",

    shadowOpacity: 0.06,

    shadowRadius: 14,

    shadowOffset: { width: 0, height: 6 },

    elevation: 3,

  },

  cardTitle: {

    fontSize: 16,

    fontWeight: "800",

    color: "#182033",

    marginBottom: 10,

  },

  energyText: {

    fontSize: 24,

    fontWeight: "800",

    color: "#182033",

    marginBottom: 8,

  },

  cardDescription: {

    fontSize: 15,

    color: "#6B7280",

    lineHeight: 22,

  },
  metaText: {

  fontSize: 15,

  color: "#6B7280",

  lineHeight: 24,

  fontWeight: "600",

},

  badgeRow: {

    flexDirection: "row",

    gap: 10,

    marginTop: 14,

    flexWrap: "wrap",

  },

  successBadge: {

    backgroundColor: "#E9FBF1",

    borderRadius: 999,

    paddingVertical: 10,

    paddingHorizontal: 16,

  },

  successBadgeText: {

    color: "#20B26B",

    fontWeight: "800",

    fontSize: 13,

  },

  shareButton: {

    height: 54,

    borderRadius: 18,

    backgroundColor: "#FFFFFF",

    borderWidth: 1,

    borderColor: "#CDD4FB",

    justifyContent: "center",

    alignItems: "center",

    marginTop: 6,

    marginBottom: 12,

  },

  shareButtonText: {

    color: "#6674F7",

    fontSize: 16,

    fontWeight: "800",

  },

  button: {

    height: 58,

    borderRadius: 20,

    backgroundColor: "#6674F7",

    justifyContent: "center",

    alignItems: "center",

    marginBottom: 16,

  },

  buttonText: {

    color: "#FFFFFF",

    fontSize: 18,

    fontWeight: "800",

  },

});