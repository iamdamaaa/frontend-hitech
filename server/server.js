import express from "express";
import { GoogleGenAI } from "@google/genai";
import { mockAI } from "./mock.js";
import { SYSTEM_INSTRUCTION } from "./context.js";

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3001;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const MOCK = process.env.MOCK_AI === "true";

if (!MOCK && !process.env.GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY belum diisi di server/.env (atau set MOCK_AI=true)");
}

// API key hanya dibaca di server, tidak pernah dikirim ke browser
const ai = MOCK ? mockAI : new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.get("/api/health", (req, res) => {
  res.json({ ok: true, mock: MOCK });
});

app.post("/api/chat", async (req, res) => {
  // 1. Validasi input: jangan percaya data dari browser
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 500) {
    return res.status(400).json({ error: "Pesan wajib diisi, maksimal 500 karakter." });
  }
  const previousId = typeof req.body.previousId === "string" ? req.body.previousId : undefined;

  try {
    const interaction = await ai.interactions.create(
      {
        model: MODEL,
        system_instruction: SYSTEM_INSTRUCTION, // dikirim di setiap request
        input: message,
        previous_interaction_id: previousId, // menyambung ke jawaban sebelumnya
      },
      { timeout: 15000, maxRetries: 0 }, // 2. Batasi waktu tunggu
    );
    res.json({ reply: interaction.output_text ?? "", id: interaction.id });
  } catch (err) {
    // 3. Detail teknis cukup di log server, user dapat pesan yang ramah
    console.error("[Gemini]", err.name, err.status ?? "", err.message);
    const { status, error } = toClientError(err);
    res.status(status).json({ error });
  }
});

function toClientError(err) {
  if (err.name === "APIConnectionTimeoutError") {
    return { status: 504, error: "AI terlalu lama menjawab. Coba lagi." };
  }
  if (err.status === 429) {
    return { status: 429, error: "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi." };
  }
  if (err.status === 401 || err.status === 403) {
    return { status: 500, error: "Layanan AI belum dikonfigurasi dengan benar." };
  }
  return { status: 502, error: "Layanan AI sedang bermasalah. Coba lagi nanti." };
}

app.listen(PORT, () => {
  console.log(`Server AI jalan di http://localhost:${PORT}${MOCK ? " (MOCK)" : ""}`);
});