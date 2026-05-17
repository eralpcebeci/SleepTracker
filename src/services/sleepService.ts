const API_URL = "http://192.168.110.37:5000";

export async function createSleepRecord(

  userId: number,

  sleepStart: string,

  sleepEnd: string,

  durationMinutes: number,

  qualityScore: number,

  energyLevel: string,

  note?: string,

  city?: string,

  sleepLocation?: string

) {

  const response = await fetch(`${API_URL}/sleep-records`, {

    method: "POST",

    headers: {

      "Content-Type": "application/json",

    },

    body: JSON.stringify({

      userId,

      sleepStart,

      sleepEnd,

      durationMinutes,

      qualityScore,

      energyLevel,

      note,

      city,

      sleepLocation,

    }),

  });

  const data = await response.json();

  if (!response.ok) {

    throw new Error(data.error || "Uyku kaydı oluşturulamadı.");

  }

  return data.id;

}

export async function getLastSleepRecord(userId: number) {

  const response = await fetch(

    `${API_URL}/sleep-records/last/${userId}`

  );

  const data = await response.json();

  return data;

}

export async function getAllSleepRecords(userId: number) {

  const response = await fetch(

    `${API_URL}/sleep-records/user/${userId}`

  );

  const data = await response.json();

  return data;

}

export async function getSleepRecordById(recordId: number) {

  const response = await fetch(

    `${API_URL}/sleep-records/${recordId}`

  );

  const data = await response.json();

  return data;

}

export async function updateSleepRecord(

  recordId: number,

  sleepStart: string,

  sleepEnd: string,

  durationMinutes: number,

  qualityScore: number,

  energyLevel: string,

  note?: string

) {

  const response = await fetch(

    `${API_URL}/sleep-records/${recordId}`,

    {

      method: "PUT",

      headers: {

        "Content-Type": "application/json",

      },

      body: JSON.stringify({

        sleepStart,

        sleepEnd,

        durationMinutes,

        qualityScore,

        energyLevel,

        note,

      }),

    }

  );

  const data = await response.json();

  if (!response.ok) {

    throw new Error(data.error || "Kayıt güncellenemedi.");

  }

  return data;

}

export async function deleteSleepRecord(recordId: number) {

  const response = await fetch(

    `${API_URL}/sleep-records/${recordId}`,

    {

      method: "DELETE",

    }

  );

  if (!response.ok) {

    throw new Error("Kayıt silinemedi.");

  }

  return true;

}

export async function getTotalSleepMinutesByDate(

  userId: number,

  date: string

) {

  const response = await fetch(

    `${API_URL}/sleep-records/total/${userId}/${date}`

  );

  const data = await response.json();

  return data.totalMinutes || 0;

}