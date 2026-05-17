import { router, useLocalSearchParams } from "expo-router";

import { useState } from "react";

import {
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

import { verifyLoginCode } from "../src/services/authService";

import { setCurrentUserId } from "../src/services/sessionService";

export default function VerifyLoginScreen() {

  const { userId, email } = useLocalSearchParams();

  const [code, setCode] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const handleVerify = async () => {

    try {

      setErrorMessage("");

      if (!code.trim()) {

        setErrorMessage("Lütfen doğrulama kodunu gir.");

        return;

      }

      const user = await verifyLoginCode(Number(userId), code.trim());

      await setCurrentUserId(user.id);

      router.replace("/dashboard" as any);

    } catch (error: any) {

      setErrorMessage(error.message || "Kod doğrulanamadı.");

    }

  };

  return (

    <KeyboardAvoidingView

      style={styles.container}

      behavior={Platform.OS === "ios" ? "padding" : "height"}

    >

      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>

        <ScrollView

          contentContainerStyle={styles.scrollContainer}

          keyboardShouldPersistTaps="always"

          showsVerticalScrollIndicator={false}

        >

          <View style={styles.card}>

            <Text style={styles.title}>Doğrulama Kodu</Text>

            <Text style={styles.subtitle}>

              {email} adresine gönderilen 6 haneli kodu gir.

            </Text>

            <TextInput

              style={styles.input}

              value={code}

              onChangeText={(text) => {

                setCode(text);

                setErrorMessage("");

              }}

              placeholder="000000"

              placeholderTextColor="#A0A7B5"

              keyboardType="number-pad"

              maxLength={6}

            />

            {errorMessage ? (

              <View style={styles.errorBox}>

                <Text style={styles.errorText}>{errorMessage}</Text>

              </View>

            ) : null}

            <TouchableOpacity style={styles.primaryButton} onPress={handleVerify}>

              <Text style={styles.primaryButtonText}>Doğrula ve Devam Et</Text>

            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.replace("/" as any)}>

              <Text style={styles.backText}>Giriş ekranına dön</Text>

            </TouchableOpacity>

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

    paddingHorizontal: 24,

    paddingVertical: 24,

  },

  card: {

    backgroundColor: "#FFFFFF",

    borderRadius: 28,

    padding: 22,

    shadowColor: "#1F2A44",

    shadowOpacity: 0.08,

    shadowRadius: 20,

    shadowOffset: { width: 0, height: 8 },

    elevation: 4,

  },

  title: {

    fontSize: 30,

    fontWeight: "900",

    color: "#182033",

    textAlign: "center",

    marginBottom: 10,

  },

  subtitle: {

    fontSize: 16,

    color: "#6B7280",

    textAlign: "center",

    lineHeight: 24,

    marginBottom: 24,

  },

  input: {

    height: 62,

    borderRadius: 18,

    borderWidth: 1,

    borderColor: "#E2E8F0",

    backgroundColor: "#F8FAFC",

    paddingHorizontal: 18,

    fontSize: 24,

    fontWeight: "800",

    color: "#111827",

    textAlign: "center",

    letterSpacing: 4,

    marginBottom: 16,

  },

  errorBox: {

    backgroundColor: "#FFE8EA",

    borderRadius: 14,

    padding: 12,

    marginBottom: 14,

    borderWidth: 1,

    borderColor: "#FFCDD2",

  },

  errorText: {

    color: "#D32F2F",

    fontWeight: "700",

    fontSize: 14,

  },

  primaryButton: {

    height: 58,

    borderRadius: 20,

    backgroundColor: "#6674F7",

    justifyContent: "center",

    alignItems: "center",

    marginBottom: 18,

  },

  primaryButtonText: {

    color: "#FFFFFF",

    fontSize: 17,

    fontWeight: "800",

  },

  backText: {

    textAlign: "center",

    color: "#6674F7",

    fontSize: 15,

    fontWeight: "800",

  },

});