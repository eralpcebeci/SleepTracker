import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_ID_KEY = "currentUserId";

let currentUserId: number | null = null;

export async function setCurrentUserId(userId: number) {

  currentUserId = userId;

  await AsyncStorage.setItem(USER_ID_KEY, String(userId));

}

export function getCurrentUserId() {

  return currentUserId;

}

export async function loadCurrentUserId() {

  const storedId = await AsyncStorage.getItem(USER_ID_KEY);

  if (storedId) {

    currentUserId = Number(storedId);

    return currentUserId;

  }

  currentUserId = null;

  return null;

}

export async function clearCurrentUserId() {

  currentUserId = null;

  await AsyncStorage.removeItem(USER_ID_KEY);

}