import express from "express";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

// Inisialisasi Google Gemini
const ai = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Client conversational dengan format terbaru Google AI
const client = {};
client.conversational = async function ({ model, inputs }) {
  try {
    const genModel = ai.getGenerativeModel({ model });

    const result = await genModel.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: inputs }],
        },
      ],
    });

    const reply = result.response.text();
    return { generated_text: reply || "Maaf, AI tidak memberikan jawaban." };
  } catch (err) {
    console.error("❌ Error in conversational():", err);
    return { generated_text: "Terjadi kesalahan saat menghubungi AI." };
  }
};

/**
 * Endpoint API chat
 */
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    const msgLower = message.toLowerCase();

    const profileData = JSON.parse(
      fs.readFileSync(
        path.join(__dirname, "..", "public", "profile.json"),
        "utf-8"
      )
    );

    if (!message || message.trim().length < 2) {
      return res.json({
        reply: "Tolong tulis pertanyaan yang lebih jelas ya.",
      });
    }

    const forbiddenWords = [
      "politik",
      "agama",
      "porn",
      "sex",
      "narkoba",
      "suicide",
      "bom",
      "pemerintah",
    ];
    if (forbiddenWords.some((word) => msgLower.includes(word))) {
      return res.json({
        reply:
          "Aku hanya bisa menjawab seputar Munggar Fajar Muharram dan portofolionya. Mau tanya tentang project atau skill-nya?",
      });
    }

    const context = `
Kamu adalah IgarBot, asisten portofolio pribadi milik ${profileData.name}, dia biasa dipanggil Igar.
Kamu hanya boleh menjawab tentang profil, skill, atau project milik Munggar Fajar Muharram.
Jika user bertanya hal di luar konteks, tolak dengan sopan.
Gunakan gaya bahasa yang profesional tapi ramah, dan selalu akurat berdasarkan data berikut:

Tentang: ${profileData.about}
Skill: ${profileData.skills.join(", ")}
Project:
${profileData.projects
  .map(
    (p) =>
      `- ${p.name}: ${p.desc} (peran: ${p.role}, tech: ${p.tech.join(", ")})`
  )
  .join("\n")}
`;

    const output = await client.conversational({
      model: "gemini-2.0-flash", // aman dan cepat
      inputs: `${context}\nUser: ${message}\nIgarBot:`,
    });

    res.json({ reply: output.generated_text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: "Terjadi error di server." });
  }
});

app.listen(3000, () =>
  console.log("Server running at http://localhost:3000")
);
