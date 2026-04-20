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