import { getDb } from "../database/database";

// Yeni uyku kaydı oluştur

export async function createSleepRecord(

  userId: number,

  sleepStart: string,

  sleepEnd: string,

  durationMinutes: number,

  qualityScore: number,

  energyLevel: string,

  note?: string

) {

  const db = await getDb();

  const result = await db.runAsync(

    `INSERT INTO sleep_records 

    (user_id, sleep_start, sleep_end, duration_minutes, quality_score, energy_level, note, created_at)

    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,

    [

      userId,

      sleepStart,

      sleepEnd,

      durationMinutes,

      qualityScore,

      energyLevel,

      note || "",

      new Date().toISOString(),

    ]

  );

  return result.lastInsertRowId;

}

// Son uyku kaydını getir

export async function getLastSleepRecord(userId: number) {

  const db = await getDb();

  const result = await db.getFirstAsync(

    `SELECT * FROM sleep_records 

     WHERE user_id = ? 

     ORDER BY created_at DESC 

     LIMIT 1`,

    [userId]

  );

  return result;

}

// Tüm kayıtları getir (ileride lazım olacak - history için)

export async function getAllSleepRecords(userId: number) {

  const db = await getDb();

  const result = await db.getAllAsync(

    `SELECT * FROM sleep_records 

     WHERE user_id = ? 

     ORDER BY created_at DESC`,

    [userId]

  );

  return result;

}

// Uyku kaydını güncelle

export async function updateSleepRecord(

  recordId: number,

  sleepStart: string,

  sleepEnd: string,

  durationMinutes: number,

  qualityScore: number,

  energyLevel: string,

  note?: string

) {

  const db = await getDb();

  await db.runAsync(

    `UPDATE sleep_records

     SET sleep_start = ?,

         sleep_end = ?,

         duration_minutes = ?,

         quality_score = ?,

         energy_level = ?,

         note = ?

     WHERE id = ?`,

    [

      sleepStart,

      sleepEnd,

      durationMinutes,

      qualityScore,

      energyLevel,

      note || "",

      recordId,

    ]

  );

}

// Tek uyku kaydını getir

export async function getSleepRecordById(recordId: number) {

  const db = await getDb();

  const result = await db.getFirstAsync(

    `SELECT * FROM sleep_records

     WHERE id = ?

     LIMIT 1`,

    [recordId]

  );

  return result;

}

// Uyku kaydını sil

export async function deleteSleepRecord(recordId: number) {

  const db = await getDb();

  await db.runAsync(

    `DELETE FROM sleep_records WHERE id = ?`,

    [recordId]

  );

}

// Belirli bir gündeki toplam uyku süresini getir

export async function getTotalSleepMinutesByDate(

  userId: number,

  dateKey: string,

  excludeRecordId?: number

) {

  const db = await getDb();

  let query = `

    SELECT duration_minutes FROM sleep_records

    WHERE user_id = ?

    AND date(created_at) = date(?)

  `;

  const params: any[] = [userId, dateKey];

  if (excludeRecordId) {

    query += ` AND id != ?`;

    params.push(excludeRecordId);

  }

  const records: any[] = await db.getAllAsync(query, params);

  return records.reduce(

    (sum, item) => sum + Number(item.duration_minutes || 0),

    0

  );

}