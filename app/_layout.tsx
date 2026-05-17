import { Stack } from "expo-router";

import { useEffect, useState } from "react";

import { initDatabase } from "../src/database/database";

import { loadCurrentUserId } from "../src/services/sessionService";

export default function RootLayout() {

  const [ready, setReady] = useState(false);

  useEffect(() => {

    const prepareApp = async () => {

      try {

        await initDatabase();

        await loadCurrentUserId();

        console.log("Database hazır");

      } catch (err) {

        console.log("Başlangıç hatası:", err);

      } finally {

        setReady(true);

      }

    };

    prepareApp();

  }, []);

  if (!ready) {

    return null;

  }

  return (

    <Stack

      screenOptions={{

        headerShown: false,

        animation: "none",

        gestureEnabled: false,

      }}

    />

  );

}