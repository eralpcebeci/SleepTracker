const API_URL = "http://192.168.110.37:5000";

async function parseResponse(response: Response) {

  const text = await response.text();

  try {

    return text ? JSON.parse(text) : null;

  } catch {

    return null;

  }

}

export async function registerUser(

  fullName: string,

  email: string,

  password: string,

  sleepGoal: number

) {

  try {

    console.log("Register isteği:", `${API_URL}/auth/register`);

    const response = await fetch(`${API_URL}/auth/register`, {

      method: "POST",

      headers: {

        "Content-Type": "application/json",

      },

      body: JSON.stringify({

        fullName,

        email,

        password,

        sleepGoal,

      }),

    });

    const data = await parseResponse(response);

    console.log("Register status:", response.status);

    console.log("Register data:", data);

    if (!response.ok || !data?.success) {

      throw new Error(data?.error || "Kayıt oluşturulamadı.");

    }

    return data;

  } catch (error: any) {

    console.log("registerUser hatası:", error);

    throw new Error(error.message || "Sunucuya bağlanılamadı.");

  }

}

export async function loginUser(email: string, password: string) {

  try {

    const response = await fetch(`${API_URL}/auth/login`, {

      method: "POST",

      headers: {

        "Content-Type": "application/json",

      },

      body: JSON.stringify({ email, password }),

    });

    const data = await parseResponse(response);

    if (!response.ok || !data?.success) {

      return null;

    }

    return data;

  } catch (error) {

    console.log("loginUser fetch hatası:", error);

    throw new Error("Sunucuya bağlanılamadı.");

  }

}

export async function getUserById(userId: number) {

  try {

    const response = await fetch(`${API_URL}/users/${userId}`);

    const data = await parseResponse(response);

    if (!response.ok) {

      throw new Error(data?.error || "Kullanıcı bilgisi alınamadı.");

    }

    return data;

  } catch (error: any) {

    console.log("getUserById hatası:", error);

    throw new Error(error.message || "Kullanıcı bilgisi alınamadı.");

  }

}

export async function updateUserSleepGoal(userId: number, sleepGoal: number) {

  try {

    const response = await fetch(`${API_URL}/users/${userId}/sleep-goal`, {

      method: "PATCH",

      headers: {

        "Content-Type": "application/json",

      },

      body: JSON.stringify({

        sleepGoal,

      }),

    });

    const data = await parseResponse(response);

    if (!response.ok) {

      throw new Error(data?.error || "Uyku hedefi güncellenemedi.");

    }

    return data;

  } catch (error: any) {

    console.log("updateUserSleepGoal hatası:", error);

    throw new Error(error.message || "Uyku hedefi güncellenemedi.");

  }

}

export async function updateUserPassword(

  userId: number,

  currentPassword: string,

  newPassword: string

) {

  try {

    const response = await fetch(`${API_URL}/users/${userId}/password`, {

      method: "PATCH",

      headers: {

        "Content-Type": "application/json",

      },

      body: JSON.stringify({

        currentPassword,

        newPassword,

      }),

    });

    const data = await parseResponse(response);

    if (!response.ok) {

      throw new Error(data?.error || "Şifre güncellenemedi.");

    }

    return data;

  } catch (error: any) {

    console.log("updateUserPassword hatası:", error);

    throw new Error(error.message || "Şifre güncellenemedi.");

  }

}

export async function verifyLoginCode(userId: number, code: string) {

  try {

    const response = await fetch(`${API_URL}/auth/verify-login-code`, {

      method: "POST",

      headers: {

        "Content-Type": "application/json",

      },

      body: JSON.stringify({

        userId,

        code,

      }),

    });

    const data = await parseResponse(response);

    if (!response.ok || !data?.success) {

      throw new Error(data?.error || "Doğrulama kodu hatalı.");

    }

    return data.user;

  } catch (error: any) {

    throw new Error(error.message || "Kod doğrulanamadı.");

  }

}