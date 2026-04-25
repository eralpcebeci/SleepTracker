import { getDb } from "../database/database";

export async function registerUser(
  fullName: string,
  email: string,
  password: string,
  sleepGoal: number
) {
  const db = await getDb();
  const createdAt = new Date().toISOString();

  const result = await db.runAsync(
    `INSERT INTO users (full_name, email, password, sleep_goal, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [fullName, email, password, sleepGoal, createdAt]
  );

  return result.lastInsertRowId;
}

export async function loginUser(email: string, password: string) {
  const db = await getDb();

  const user = await db.getFirstAsync<{
    id: number;
    full_name: string;
    email: string;
    password: string;
    sleep_goal: number;
  }>(
    `SELECT * FROM users WHERE email = ? AND password = ?`,
    [email, password]
  );

  return user ?? null;
}

export async function getUserById(userId: number) {

  const db = await getDb();

  const user = await db.getFirstAsync<{

    id: number;

    full_name: string;

    email: string;

    password: string;

    sleep_goal: number;

  }>(`SELECT * FROM users WHERE id = ? LIMIT 1`, [userId]);

  return user ?? null;

}

export async function updateUserSleepGoal(userId: number, sleepGoal: number) {

  const db = await getDb();

  await db.runAsync(`UPDATE users SET sleep_goal = ? WHERE id = ?`, [

    sleepGoal,

    userId,

  ]);

}

export async function updateUserPassword(

  userId: number,

  currentPassword: string,

  newPassword: string

) {

  const db = await getDb();

  const user = await getUserById(userId);

  if (!user) {

    throw new Error("Kullanıcı bulunamadı.");

  }

  if (user.password !== currentPassword) {

    throw new Error("Mevcut şifre hatalı.");

  }

  await db.runAsync(`UPDATE users SET password = ? WHERE id = ?`, [

    newPassword,

    userId,

  ]);

}