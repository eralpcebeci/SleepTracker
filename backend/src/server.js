require("dotenv").config();

const express = require("express");

const cors = require("cors");

const pool = require("./db");

const nodemailer = require("nodemailer");

const mailTransporter = nodemailer.createTransport({

  service: "gmail",

  auth: {

    user: process.env.MAIL_USER,

    pass: process.env.MAIL_PASS,

  },

});

function generateOtpCode() {

  return Math.floor(100000 + Math.random() * 900000).toString();

}

async function getWeatherByCity(city) {

  try {

    if (!city) {

      return {

        temperature: null,

        condition: null,

      };

    }

    const geoResponse = await fetch(

      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(

        city

      )}&count=1&language=tr&format=json`

    );

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {

      return {

        temperature: null,

        condition: "Şehir bulunamadı",

      };

    }

    const { latitude, longitude } = geoData.results[0];

    const weatherResponse = await fetch(

      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`

    );

    const weatherData = await weatherResponse.json();

    return {

      temperature: weatherData.current_weather?.temperature ?? null,

      condition: `Hava kodu: ${weatherData.current_weather?.weathercode}`,

    };

  } catch (error) {

    console.log("Hava durumu hatası:", error);

    return {

      temperature: null,

      condition: "Hava durumu alınamadı",

    };

  }

}

function generateAiComment({

  durationMinutes,

  qualityScore,

  energyLevel,

  city,

  sleepLocation,

  weatherTemperature,

}) {

  const hour = Math.floor(durationMinutes / 60);

  const tempText =

    weatherTemperature !== null && weatherTemperature !== undefined

      ? `${weatherTemperature}°C`

      : "hava durumu bilgisi alınamadı";

  if (qualityScore >= 85) {

    return `${city || "Seçilen şehir"} konumunda, ${

      sleepLocation || "belirtilen ortamda"

    } yaklaşık ${hour} saat uyudun. ${tempText} hava koşullarına rağmen uyku skorun yüksek. Bu kayıt genel olarak kaliteli ve dengeli bir uykuya işaret ediyor.`;

  }

  if (qualityScore >= 65) {

    return `${city || "Seçilen şehir"} konumunda, ${

      sleepLocation || "belirtilen ortamda"

    } uyku süren orta seviyede. ${tempText} hava koşulları ve uyuduğun ortam uyku kaliteni etkiliyor olabilir. Daha düzenli saatlerde uyumak faydalı olabilir.`;

  }

  return `${city || "Seçilen şehir"} konumunda, ${

    sleepLocation || "belirtilen ortamda"

  } uyku skorun düşük görünüyor. ${tempText} hava koşulları, ortam değişikliği veya yetersiz uyku süresi günlük enerji seviyeni olumsuz etkileyebilir.`;

}

const app = express();

app.use(cors());

app.use(express.json());

async function initTables() {

  await pool.query(`

    CREATE TABLE IF NOT EXISTS users (

      id SERIAL PRIMARY KEY,

      full_name TEXT NOT NULL,

      email TEXT UNIQUE NOT NULL,

      password TEXT NOT NULL,

      sleep_goal INTEGER DEFAULT 7,

      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

    );

  `);

  await pool.query(`

  CREATE TABLE IF NOT EXISTS verification_codes (

    id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

    email TEXT NOT NULL,

    code TEXT NOT NULL,

    expires_at TIMESTAMP NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

  );

`);

  await pool.query(`

    CREATE TABLE IF NOT EXISTS sleep_records (

      id SERIAL PRIMARY KEY,

      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

      sleep_start TEXT NOT NULL,

      sleep_end TEXT NOT NULL,

      duration_minutes INTEGER NOT NULL,

      quality_score INTEGER NOT NULL,

      energy_level TEXT NOT NULL,

      note TEXT,

      city TEXT,

      sleep_location TEXT,

      weather_temperature TEXT,

      weather_condition TEXT,

      ai_comment TEXT,

      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

    );

  `);

  console.log("PostgreSQL tabloları hazır");

}

app.get("/", (req, res) => {

  res.json({

    message: "SleepTracker API çalışıyor 🚀",

  });

});

app.get("/test-db", async (req, res) => {

  try {

    const result = await pool.query("SELECT NOW()");

    res.json({

      success: true,

      time: result.rows[0],

    });

  } catch (error) {

    res.status(500).json({

      success: false,

      error: error.message,

    });

  }

});

app.post("/auth/register", async (req, res) => {

  try {

    const { fullName, email, password, sleepGoal } = req.body;

    const existingUser = await pool.query(

      `SELECT id FROM users WHERE email = $1 LIMIT 1`,

      [email]

    );

    if (existingUser.rows.length > 0) {

      return res.status(400).json({

        success: false,

        error: "Bu e-posta adresi zaten kayıtlı.",

      });

    }

    const result = await pool.query(

      `INSERT INTO users (full_name, email, password, sleep_goal)

       VALUES ($1, $2, $3, $4)

       RETURNING *`,

      [fullName, email, password, sleepGoal || 7]

    );

    const user = result.rows[0];

    const code = generateOtpCode();

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await pool.query(

      `INSERT INTO verification_codes (user_id, email, code, expires_at)

       VALUES ($1, $2, $3, $4)`,

      [user.id, user.email, code, expiresAt]

    );

    await mailTransporter.sendMail({

      from: process.env.MAIL_USER,

      to: user.email,

      subject: "SleepTracker Kayıt Doğrulama Kodu",

      text: `SleepTracker kayıt doğrulama kodunuz: ${code}

Bu kod 5 dakika geçerlidir.`,

    });

    res.json({

      success: true,

      requiresVerification: true,

      userId: user.id,

      email: user.email,

      message: "Kayıt doğrulama kodu e-posta adresinize gönderildi.",

    });

  } catch (error) {

    console.log("Register OTP hatası:", error);

    res.status(500).json({

      success: false,

      error: "Kayıt doğrulama kodu gönderilemedi.",

    });

  }

});

app.post("/auth/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    const result = await pool.query(

      `SELECT * FROM users WHERE email = $1 AND password = $2 LIMIT 1`,

      [email, password]

    );

    if (result.rows.length === 0) {

      return res.status(401).json({

        success: false,

        error: "E-posta veya şifre hatalı.",

      });

    }

    const user = result.rows[0];

    const code = generateOtpCode();

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await pool.query(

      `INSERT INTO verification_codes (user_id, email, code, expires_at)

       VALUES ($1, $2, $3, $4)`,

      [user.id, user.email, code, expiresAt]

    );

    await mailTransporter.sendMail({

      from: process.env.MAIL_USER,

      to: user.email,

      subject: "SleepTracker Giriş Doğrulama Kodu",

      text: `SleepTracker giriş doğrulama kodunuz: ${code}

Bu kod 5 dakika geçerlidir.`,

    });

    res.json({

      success: true,

      requiresVerification: true,

      userId: user.id,

      email: user.email,

      message: "Doğrulama kodu e-posta adresinize gönderildi.",

    });

  } catch (error) {

    console.log("Login OTP hatası:", error);

    res.status(500).json({

      success: false,

      error: "Giriş doğrulama kodu gönderilemedi.",

    });

  }

});

app.post("/auth/verify-login-code", async (req, res) => {

  try {

    const { userId, code } = req.body;

    const result = await pool.query(

      `SELECT * FROM verification_codes

       WHERE user_id = $1

       AND code = $2

       AND expires_at > NOW()

       ORDER BY created_at DESC

       LIMIT 1`,

      [userId, code]

    );

    if (result.rows.length === 0) {

      return res.status(400).json({

        success: false,

        error: "Doğrulama kodu hatalı veya süresi dolmuş.",

      });

    }

    await pool.query(

      `DELETE FROM verification_codes WHERE user_id = $1`,

      [userId]

    );

    const userResult = await pool.query(

      `SELECT id, full_name, email, sleep_goal, created_at

       FROM users

       WHERE id = $1`,

      [userId]

    );

    res.json({

      success: true,

      user: userResult.rows[0],

    });

  } catch (error) {

    console.log("Kod doğrulama hatası:", error);

    res.status(500).json({

      success: false,

      error: "Kod doğrulanırken bir hata oluştu.",

    });

  }

});

app.get("/users/:id", async (req, res) => {

  try {

    const result = await pool.query(

      `SELECT id, full_name, email, sleep_goal, created_at

       FROM users

       WHERE id = $1`,

      [req.params.id]

    );

    res.json(result.rows[0] || null);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

app.patch("/users/:id/sleep-goal", async (req, res) => {

  try {

    const { sleepGoal } = req.body;

    const result = await pool.query(

      `UPDATE users

       SET sleep_goal = $1

       WHERE id = $2

       RETURNING id, full_name, email, sleep_goal`,

      [sleepGoal, req.params.id]

    );

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

app.patch("/users/:id/password", async (req, res) => {

  try {

    const { currentPassword, newPassword } = req.body;

    const userResult = await pool.query(

      `SELECT * FROM users WHERE id = $1 AND password = $2`,

      [req.params.id, currentPassword]

    );

    if (userResult.rows.length === 0) {

      return res.status(400).json({

        error: "Mevcut şifre hatalı.",

      });

    }

    await pool.query(

      `UPDATE users SET password = $1 WHERE id = $2`,

      [newPassword, req.params.id]

    );

    res.json({

      success: true,

      message: "Şifre güncellendi.",

    });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

app.post("/sleep-records", async (req, res) => {

  try {

    console.log("GELEN BODY:", req.body);

    const {

      userId,

      sleepStart,

      sleepEnd,

      durationMinutes,

      qualityScore,

      energyLevel,

      note,

      city,

      sleepLocation,

    } = req.body;

    const weather = await getWeatherByCity(city);

    const aiComment = generateAiComment({

      durationMinutes,

      qualityScore,

      energyLevel,

      city,

      sleepLocation,

      weatherTemperature: weather.temperature,

    });

    const result = await pool.query(

      `INSERT INTO sleep_records

       (user_id, sleep_start, sleep_end, duration_minutes, quality_score, energy_level, note, city, sleep_location, weather_temperature, weather_condition, ai_comment)

       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)

       RETURNING *`,

      [

        userId,

        sleepStart,

        sleepEnd,

        durationMinutes,

        qualityScore,

        energyLevel,

        note || "",

        city || "",

        sleepLocation || "",

        weather.temperature !== null ? String(weather.temperature) : "",

        weather.condition || "",

        aiComment,

      ]

    );

    res.json({

      success: true,

      id: result.rows[0].id,

      record: result.rows[0],

    });

  } catch (error) {

    console.log("Uyku kaydı oluşturma hatası:", error);

    res.status(500).json({ error: error.message });

  }

});


app.get("/sleep-records/last/:userId", async (req, res) => {

  try {

    const result = await pool.query(

      `SELECT * FROM sleep_records

       WHERE user_id = $1

       ORDER BY created_at DESC

       LIMIT 1`,

      [req.params.userId]

    );

    res.json(result.rows[0] || null);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});



app.put("/sleep-records/:id", async (req, res) => {

  try {

    const {

      sleepStart,

      sleepEnd,

      durationMinutes,

      qualityScore,

      energyLevel,

      note,

    } = req.body;

    const result = await pool.query(

      `UPDATE sleep_records

       SET sleep_start = $1,

           sleep_end = $2,

           duration_minutes = $3,

           quality_score = $4,

           energy_level = $5,

           note = $6

       WHERE id = $7

       RETURNING *`,

      [

        sleepStart,

        sleepEnd,

        durationMinutes,

        qualityScore,

        energyLevel,

        note || "",

        req.params.id,

      ]

    );

    res.json({

      success: true,

      record: result.rows[0],

    });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

app.delete("/sleep-records/:id", async (req, res) => {

  try {

    await pool.query(

      `DELETE FROM sleep_records WHERE id = $1`,

      [req.params.id]

    );

    res.json({

      success: true,

      message: "Kayıt silindi.",

    });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

app.get("/sleep-records/total/:userId/:date", async (req, res) => {

  try {

    const { userId, date } = req.params;

    const excludeId = req.query.excludeId;

    let query = `

      SELECT COALESCE(SUM(duration_minutes), 0) AS total

      FROM sleep_records

      WHERE user_id = $1

      AND DATE(created_at) = DATE($2)

    `;

    const params = [userId, date];

    if (excludeId) {

      query += ` AND id != $3`;

      params.push(excludeId);

    }

    const result = await pool.query(query, params);

    res.json({

      totalMinutes: Number(result.rows[0].total),

    });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});
app.get("/sleep-records/user/:userId", async (req, res) => {

  try {

    const result = await pool.query(

      `SELECT * FROM sleep_records

       WHERE user_id = $1

       ORDER BY created_at DESC`,

      [req.params.userId]

    );

    res.json(result.rows);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

app.get("/sleep-records/:id", async (req, res) => {

  try {

    const result = await pool.query(

      `SELECT * FROM sleep_records

       WHERE id = $1

       LIMIT 1`,

      [req.params.id]

    );

    res.json(result.rows[0] || null);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

initTables().then(() => {

  app.listen(process.env.PORT, () => {

    console.log(`Server çalışıyor: ${process.env.PORT}`);

  });

  

});