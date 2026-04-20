import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function DashboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Günaydın 👋</Text>
      <Text style={styles.name}>Eralp</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Son Uyku Özeti</Text>
        <Text style={styles.duration}>6s 20dk</Text>
        <Text style={styles.info}>Uyku Skoru: 68/100</Text>
        <Text style={styles.info}>Enerji Tahmini: Orta</Text>
      </View>

      <TouchableOpacity style={styles.addButton}>
        <Text style={styles.addButtonText}>+ Yeni Uyku Ekle</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6FB",
    padding: 24,
    justifyContent: "center",
  },
  greeting: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 4,
  },
  name: {
    fontSize: 30,
    fontWeight: "700",
    color: "#1B2430",
    marginBottom: 24,
  },
  card: {
    backgroundColor: "#5B6CFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 16,
    marginBottom: 8,
  },
  duration: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 8,
  },
  info: {
    color: "#EEF2FF",
    fontSize: 14,
    marginBottom: 4,
  },
  addButton: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D9E0F0",
  },
  addButtonText: {
    color: "#1B2430",
    fontSize: 16,
    fontWeight: "700",
  },
});