import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import { router } from "expo-router";

import { useEffect, useState } from "react";

import { getCurrentUserId } from "../src/services/sessionService";

import {
  Dimensions,

  Modal,

  Platform,

  ScrollView,

  StyleSheet,

  Text,

  TouchableOpacity,

  View,
} from "react-native";

import { BarChart } from "react-native-chart-kit";

import { SafeAreaView } from "react-native-safe-area-context";

import { getAllSleepRecords } from "../src/services/sleepService";

const screenWidth = Dimensions.get("window").width;

type RangeType = "7" | "30" | "all";

export default function AnalyzeScreen() {

  const [records, setRecords] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const [selectedRange, setSelectedRange] = useState<RangeType>("7");

  const [selectedDate, setSelectedDate] = useState(new Date());

  const [datePickerVisible, setDatePickerVisible] = useState(false);

  useEffect(() => {

  const fetchData = async () => {

    const userId = getCurrentUserId();

    if (!userId) {

      router.replace("/" as any);

      return;

    }

    const data = await getAllSleepRecords(userId);

    setRecords(data || []);

    setLoading(false);

  };

  fetchData();

}, []);

  if (loading) {

    return (

      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>

        <View style={styles.container} />

      </SafeAreaView>

    );

  }

  const getDateKey = (dateInput: string | Date) => {

    const date = new Date(dateInput);

    return date.toISOString().split("T")[0];

  };

  const getDay = (dateStr: string) => {

    const days = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

    return days[new Date(dateStr).getDay()];

  };

  const timeToMinutes = (time: string) => {

    const [hour, minute] = time.split(":").map(Number);

    return hour * 60 + minute;

  };

  const formatDuration = (minutes: number) => {

    const h = Math.floor(minutes / 60);

    const m = minutes % 60;

    return `${h}s ${m}dk`;

  };

  const formatSelectedDate = (date: Date) => {

    return date.toLocaleDateString("tr-TR", {

      day: "2-digit",

      month: "2-digit",

      year: "numeric",

    });

  };

  const selectedDateKey = getDateKey(selectedDate);

  const sortedRecords = [...records].sort(

    (a, b) =>

      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()

  );

  const selectedEnd = new Date(selectedDate);

  selectedEnd.setHours(23, 59, 59, 999);

  const selectedStart = new Date(selectedDate);

  if (selectedRange === "7") {

    selectedStart.setDate(selectedStart.getDate() - 6);

  } else if (selectedRange === "30") {

    selectedStart.setDate(selectedStart.getDate() - 29);

  } else {

    selectedStart.setFullYear(2000);

  }

  selectedStart.setHours(0, 0, 0, 0);

  const filteredRecords = sortedRecords.filter((record) => {

    const recordDate = new Date(record.created_at);

    return recordDate >= selectedStart && recordDate <= selectedEnd;

  });

  const groupedByDay = filteredRecords.reduce((acc: any[], record) => {

    const dateKey = getDateKey(record.created_at);

    const existingDay = acc.find((item) => item.dateKey === dateKey);

    if (existingDay) {

      existingDay.duration_minutes += record.duration_minutes;

      existingDay.best_score = Math.max(

        existingDay.best_score,

        record.quality_score

      );

    } else {

      acc.push({

        dateKey,

        created_at: record.created_at,

        duration_minutes: record.duration_minutes,

        best_score: record.quality_score,

      });

    }

    return acc;

  }, []);

  const durations = groupedByDay.map((item) => {

    const cappedMinutes = Math.min(item.duration_minutes, 24 * 60);

    const hours = cappedMinutes / 60;

    return Math.round(hours * 10) / 10;

  });

  const labels = groupedByDay.map((item) => getDay(item.created_at));

  const chartWidth = Math.max(screenWidth - 56, labels.length * 58);

  const avg =

    groupedByDay.length > 0

      ? Math.floor(

          groupedByDay.reduce((sum, item) => {

            const cappedMinutes = Math.min(item.duration_minutes, 24 * 60);

            return sum + cappedMinutes;

          }, 0) / groupedByDay.length

        )

      : 0;

  const best =

    filteredRecords.length > 0

      ? Math.max(...filteredRecords.map((r) => r.quality_score))

      : 0;

  let comment = "Uyku düzenin stabil görünüyor.";

  let badge1 = "Dengeli";

  let badge2 = "Stabil";

  const last3 = groupedByDay.slice(-3);

  if (groupedByDay.length === 0) {

    comment =

      "Seçili aralıkta yeterli uyku kaydı yok. Analiz oluşturmak için kayıt eklemelisin.";

    badge1 = "Veri yok";

    badge2 = "Kayıt ekle";

  } else if (last3.length >= 3) {

    const first = last3[0].duration_minutes;

    const middle = last3[1].duration_minutes;

    const last = last3[2].duration_minutes;

    if (first > middle && middle > last) {

      comment =

        "Seçili aralıkta günlük uyku süren azalma eğiliminde. Bu durum enerji seviyeni düşürebilir.";

      badge1 = "Düşüş trendi";

      badge2 = "Dikkat edilmeli";

    } else if (first < middle && middle < last) {

      comment =

        "Seçili aralıkta günlük uyku süren artış eğiliminde. Uyku düzenin toparlanıyor.";

      badge1 = "İyileşme var";

      badge2 = "Düzen toparlanıyor";

    } else if (avg < 6 * 60) {

      comment =

        "Seçili aralıktaki ortalaman 6 saatin altında. Daha düzenli uyku performansını artırabilir.";

      badge1 = "Ortalama düşük";

      badge2 = "Geliştirilebilir";

    } else {

      comment =

        "Seçili aralıktaki uyku süren genel olarak kabul edilebilir seviyede.";

      badge1 = "Dengeli";

      badge2 = "Takip et";

    }

  }

  const selectedDayRecords = sortedRecords.filter(

    (record) => getDateKey(record.created_at) === selectedDateKey

  );

  const sleepBlocks = selectedDayRecords.flatMap((record) => {

    const start = timeToMinutes(record.sleep_start);

    const end = timeToMinutes(record.sleep_end);

    if (end > start) {

      return [{ start, end }];

    }

    return [

      { start, end: 24 * 60 },

      { start: 0, end },

    ];

  });

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {

    if (date) {

      setSelectedDate(date);

    }

    if (Platform.OS === "android") {

      setDatePickerVisible(false);

    }

  };

  return (

    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>

      <View style={styles.container}>

        <ScrollView

          style={styles.contentScroll}

          contentContainerStyle={styles.contentContainer}

          showsVerticalScrollIndicator={false}

        >

          <View style={styles.headerBlock}>

            <Text style={styles.title}>Analiz</Text>

            <Text style={styles.subtitle}>

              Seçtiğin tarihe göre günlük, haftalık ve aylık uyku düzenini incele.

            </Text>

          </View>

          <TouchableOpacity

            style={styles.dateButton}

            onPress={() => setDatePickerVisible(true)}

          >

            <Text style={styles.dateLabel}>Seçilen Tarih</Text>

            <Text style={styles.dateValue}>{formatSelectedDate(selectedDate)}</Text>

          </TouchableOpacity>

          <View style={styles.filterRow}>

            <TouchableOpacity

              style={[

                styles.filterButton,

                selectedRange === "7" && styles.activeFilterButton,

              ]}

              onPress={() => setSelectedRange("7")}

            >

              <Text

                style={[

                  styles.filterText,

                  selectedRange === "7" && styles.activeFilterText,

                ]}

              >

                7 Gün

              </Text>

            </TouchableOpacity>

            <TouchableOpacity

              style={[

                styles.filterButton,

                selectedRange === "30" && styles.activeFilterButton,

              ]}

              onPress={() => setSelectedRange("30")}

            >

              <Text

                style={[

                  styles.filterText,

                  selectedRange === "30" && styles.activeFilterText,

                ]}

              >

                30 Gün

              </Text>

            </TouchableOpacity>

            <TouchableOpacity

              style={[

                styles.filterButton,

                selectedRange === "all" && styles.activeFilterButton,

              ]}

              onPress={() => setSelectedRange("all")}

            >

              <Text

                style={[

                  styles.filterText,

                  selectedRange === "all" && styles.activeFilterText,

                ]}

              >

                Tümü

              </Text>

            </TouchableOpacity>

          </View>

          <View style={styles.chartCard}>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>

              <BarChart

                data={{

                  labels: labels.length ? labels : ["-"],

                  datasets: [{ data: durations.length ? durations : [0] }],

                }}

                width={chartWidth}

                height={220}

                fromZero

                yAxisLabel=""

                yAxisSuffix="s"

                withInnerLines={false}

                showValuesOnTopOfBars={false}

                segments={6}

                chartConfig={{

                  backgroundGradientFrom: "#FFFFFF",

                  backgroundGradientTo: "#FFFFFF",

                  decimalPlaces: 1,

                  color: (opacity = 1) => `rgba(102, 116, 247, ${opacity})`,

                  labelColor: () => "#6B7280",

                  propsForLabels: {

                    fontSize: 12,

                  },

                  propsForBackgroundLines: {

                    stroke: "#EEF2FF",

                  },

                }}

                style={styles.chart}

              />

            </ScrollView>

          </View>

          <View style={styles.statsRow}>

            <View style={styles.statBox}>

              <Text style={styles.statTitle}>Ortalama Süre</Text>

              <Text style={styles.statValue}>{formatDuration(avg)}</Text>

            </View>

            <View style={styles.statBox}>

              <Text style={styles.statTitle}>En İyi Skor</Text>

              <Text style={styles.statValue}>{best}</Text>

            </View>

          </View>

          <View style={styles.dailyCard}>

            <Text style={styles.dailyTitle}>Günlük Uyku Dağılımı</Text>

            <Text style={styles.dailySubtitle}>

              Seçilen gün içinde hangi saat aralıklarında uyuduğunu gösterir.

            </Text>

            <View style={styles.timeline}>

              {sleepBlocks.length === 0 ? (

                <Text style={styles.emptyTimelineText}>

                  Bu tarihte uyku kaydı yok.

                </Text>

              ) : (

                sleepBlocks.map((block, index) => {

                  const left = (block.start / 1440) * 100;

                  const width = ((block.end - block.start) / 1440) * 100;

                  return (

                    <View

                      key={index}

                      style={[

                        styles.sleepBlock,

                        {

                          left: `${left}%`,

                          width: `${width}%`,

                        },

                      ]}

                    />

                  );

                })

              )}

            </View>

            <View style={styles.timelineLabels}>

              <Text style={styles.timelineLabel}>00</Text>

              <Text style={styles.timelineLabel}>06</Text>

              <Text style={styles.timelineLabel}>12</Text>

              <Text style={styles.timelineLabel}>18</Text>

              <Text style={styles.timelineLabel}>24</Text>

            </View>

            {selectedDayRecords.map((record) => (

              <View key={record.id} style={styles.dailyRecordRow}>

                <Text style={styles.dailyRecordText}>

                  {record.sleep_start} - {record.sleep_end}

                </Text>

                <Text style={styles.dailyRecordScore}>

                  {formatDuration(record.duration_minutes)}

                </Text>

              </View>

            ))}

          </View>

          <View style={styles.commentCard}>

            <Text style={styles.commentTitle}>Analiz Yorumu</Text>

            <Text style={styles.commentText}>{comment}</Text>

            <View style={styles.badgeRow}>

              <View style={styles.blueBadge}>

                <Text style={styles.blueText}>{badge1}</Text>

              </View>

              <View style={styles.orangeBadge}>

                <Text style={styles.orangeText}>{badge2}</Text>

              </View>

            </View>

          </View>

        </ScrollView>

        <View style={styles.bottomNav}>

          <TouchableOpacity onPress={() => router.replace("/dashboard" as any)}>

            <Text style={styles.navText}>Ana Sayfa</Text>

          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace("/history" as any)}>

            <Text style={styles.navText}>Geçmiş</Text>

          </TouchableOpacity>

          <Text style={styles.activeNav}>Analiz</Text>

          <TouchableOpacity onPress={() => router.replace("/profile" as any)}>

            <Text style={styles.navText}>Profil</Text>

          </TouchableOpacity>

        </View>

      </View>

      <Modal visible={datePickerVisible} transparent animationType="slide">

        <View style={styles.modalOverlay}>

          <View style={styles.modalCard}>

            <View style={styles.modalHeader}>

              <TouchableOpacity onPress={() => setDatePickerVisible(false)}>

                <Text style={styles.modalDone}>Tamam</Text>

              </TouchableOpacity>

            </View>

            <DateTimePicker

              value={selectedDate}

              mode="date"

              display={Platform.OS === "ios" ? "spinner" : "default"}

              onChange={handleDateChange}

              maximumDate={new Date()}

              style={styles.datePicker}

              themeVariant="light"

            />

          </View>

        </View>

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

  contentScroll: {

    flex: 1,

  },

  contentContainer: {

    paddingBottom: 18,

  },

  headerBlock: {

    height: 94,

    justifyContent: "center",

    marginBottom: 8,

  },

  title: {

    fontSize: 38,

    fontWeight: "900",

    color: "#182033",

    marginBottom: 8,

  },

  subtitle: {

    fontSize: 16,

    color: "#6B7280",

    lineHeight: 24,

  },

  dateButton: {

    backgroundColor: "#FFFFFF",

    borderRadius: 20,

    padding: 16,

    marginBottom: 12,

    borderWidth: 1,

    borderColor: "#E8ECF5",

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

  },

  dateLabel: {

    color: "#6B7280",

    fontWeight: "700",

  },

  dateValue: {

    color: "#182033",

    fontWeight: "900",

    fontSize: 16,

  },

  filterRow: {

    flexDirection: "row",

    backgroundColor: "#FFFFFF",

    borderRadius: 999,

    padding: 6,

    marginBottom: 16,

    borderWidth: 1,

    borderColor: "#E8ECF5",

  },

  filterButton: {

    flex: 1,

    paddingVertical: 10,

    borderRadius: 999,

    alignItems: "center",

  },

  activeFilterButton: {

    backgroundColor: "#6674F7",

  },

  filterText: {

    color: "#7B8494",

    fontWeight: "800",

  },

  activeFilterText: {

    color: "#FFFFFF",

  },

  chartCard: {

    height: 250,

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    paddingVertical: 14,

    paddingHorizontal: 8,

    marginBottom: 16,

    overflow: "hidden",

    borderWidth: 1,

    borderColor: "#E8ECF5",

  },

  chart: {

    borderRadius: 20,

  },

  statsRow: {

    flexDirection: "row",

    gap: 12,

    marginBottom: 16,

  },

  statBox: {

    flex: 1,

    backgroundColor: "#FFFFFF",

    borderRadius: 20,

    padding: 16,

    borderWidth: 1,

    borderColor: "#E8ECF5",

  },

  statTitle: {

    color: "#394150",

    fontSize: 14,

    marginBottom: 10,

  },

  statValue: {

    fontSize: 24,

    fontWeight: "900",

    color: "#182033",

  },

  dailyCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    padding: 18,

    borderWidth: 1,

    borderColor: "#E8ECF5",

    marginBottom: 16,

  },

  dailyTitle: {

    fontSize: 18,

    fontWeight: "900",

    color: "#182033",

    marginBottom: 6,

  },

  dailySubtitle: {

    color: "#6B7280",

    fontSize: 14,

    lineHeight: 21,

    marginBottom: 18,

  },

  timeline: {

    height: 34,

    borderRadius: 999,

    backgroundColor: "#EEF2FF",

    overflow: "hidden",

    position: "relative",

    marginBottom: 8,

  },

  sleepBlock: {

    position: "absolute",

    top: 0,

    bottom: 0,

    backgroundColor: "#6674F7",

    borderRadius: 999,

  },

  emptyTimelineText: {

    textAlign: "center",

    color: "#7B8494",

    marginTop: 8,

    fontWeight: "700",

  },

  timelineLabels: {

    flexDirection: "row",

    justifyContent: "space-between",

    marginBottom: 12,

  },

  timelineLabel: {

    color: "#6B7280",

    fontSize: 12,

    fontWeight: "700",

  },

  dailyRecordRow: {

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    paddingVertical: 10,

    borderTopWidth: 1,

    borderTopColor: "#EEF2FF",

  },

  dailyRecordText: {

    flex: 1,

    fontWeight: "800",

    color: "#182033",

    fontSize: 15,

  },

  dailyRecordScore: {

    color: "#6674F7",

    fontWeight: "900",

    fontSize: 15,

    marginLeft: 12,

  },

  commentCard: {

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    padding: 18,

    borderWidth: 1,

    borderColor: "#E8ECF5",

    marginBottom: 8,

  },

  commentTitle: {

    fontSize: 18,

    fontWeight: "900",

    color: "#182033",

    marginBottom: 10,

  },

  commentText: {

    color: "#6B7280",

    fontSize: 15,

    lineHeight: 23,

    marginBottom: 14,

  },

  badgeRow: {

    flexDirection: "row",

    gap: 10,

    flexWrap: "wrap",

  },

  blueBadge: {

    backgroundColor: "#EEF2FF",

    borderRadius: 999,

    paddingVertical: 10,

    paddingHorizontal: 14,

  },

  blueText: {

    color: "#6674F7",

    fontWeight: "800",

  },

  orangeBadge: {

    backgroundColor: "#FFF4DD",

    borderRadius: 999,

    paddingVertical: 10,

    paddingHorizontal: 14,

  },

  orangeText: {

    color: "#D99A1A",

    fontWeight: "800",

  },

  bottomNav: {

    marginTop: 12,

    flexDirection: "row",

    justifyContent: "space-around",

    alignItems: "center",

    borderWidth: 1,

    borderColor: "#E6EAF2",

    borderRadius: 999,

    paddingVertical: 16,

    backgroundColor: "#FFFFFF",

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

    backgroundColor: "rgba(24,32,51,0.35)",

    justifyContent: "flex-end",

  },

  modalCard: {

    backgroundColor: "#FFFFFF",

    borderTopLeftRadius: 24,

    borderTopRightRadius: 24,

    paddingBottom: 24,

    minHeight: 320,

  },

  modalHeader: {

    alignItems: "flex-end",

    padding: 18,

  },

  modalDone: {

    color: "#6674F7",

    fontSize: 17,

    fontWeight: "900",

  },

  datePicker: {

    alignSelf: "center",

  },

});