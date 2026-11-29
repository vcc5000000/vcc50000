import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const PRINCIPAL_PROMPT_ID =
  process.env.OPENAI_PRINCIPAL_PROMPT_ID ||
  "pmpt_6a0bba6d1fd4819786666591bafceb9e08591b2d4759ba51";

const PRINCIPAL_PROMPT_VERSION =
  process.env.OPENAI_PRINCIPAL_PROMPT_VERSION || "1";

app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true,
}));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(__dirname));

// Límite simple por IP: 20 mensajes cada 10 minutos (protege el costo de la API).
app.set("trust proxy", 1);
const hits = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const list = (hits.get(req.ip) || []).filter((t) => now - t < 600000);
  if (list.length >= 20) return res.status(429).json({ error: "Demasiados mensajes. Intenta en unos minutos." });
  list.push(now);
  hits.set(req.ip, list);
  next();
}

app.post("/api/asesor-principal", rateLimit, async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "Falta configurar OPENAI_API_KEY en el archivo .env.",
      });
    }

    const message = String(req.body?.message || "").trim().slice(0, 2000);
    const context = String(req.body?.context || "").trim().slice(0, 2000);
    const language = req.body?.language === "es" ? "español" : "English";
    const topic = String(req.body?.topic || message || "Consulta de inversión").trim().slice(0, 2000);
    const previousResponseId = req.body?.previousResponseId || undefined;

    if (!message) {
      return res.status(400).json({
        error: "El mensaje es obligatorio.",
      });
    }

    const response = await openai.responses.create({
      prompt: {
        id: PRINCIPAL_PROMPT_ID,
        version: PRINCIPAL_PROMPT_VERSION,
        variables: {
          topic,
        },
      },
      input: `${message}\n\n[Idioma de respuesta: ${language}]` +
        (context ? `\n[Datos del usuario desde la web, solo como contexto]\n${context}` : ""),
      previous_response_id: previousResponseId,
    });

    res.json({
      responseId: response.id,
      reply: response.output_text || "El agente no devolvió texto.",
    });
  } catch (error) {
    console.error("Error invoking Asesor Principal.ai:", error);

    res.status(500).json({ error: "El asesor no está disponible en este momento." });
  }
});

app.listen(port, () => {
  console.log(`VCC50000 web running at http://localhost:${port}`);
});
