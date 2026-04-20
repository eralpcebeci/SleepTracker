import { Stack } from "expo-router";
import { useEffect } from "react";
import { initDatabase } from "../src/database/database";

export default function RootLayout() {
  useEffect(() => {
    initDatabase()
      .then(() => console.log("Database hazır"))
      .catch((err) => console.log("Database hatası:", err));
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}