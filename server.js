// VCC50000 · Backend de Asesor Principal.ai. La clave de OpenAI vive solo aquí (variable de entorno).
import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import cors from "cors";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const PROMPT_ID = process.env.OPENAI_PRINCIPAL_PROMPT_ID || "pmpt_6a0bba6d1fd4819786666591bafceb9e08591b2d4759ba51";
const PROMPT_VERSION = process.env.OPENAI_PRINCIPAL_PROMPT_VERSION || "1";
const ORIGINS = (process.env.CORS_ORIGIN || "https://vcc5000000.github.io").split(",").map((s) => s.trim());

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 60000, maxRetries: 1 })
  : null;

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(cors({ origin: ORIGINS }));
app.use(express.json({ limit: "20kb" }));

// CORS no bloquea peticiones directas: se rechazan los orígenes no autorizados.
function allowedOrigin(req, res, next) {
  if (ORIGINS.includes("*") || ORIGINS.includes(req.get("origin"))) return next();
  res.status(403).json({ error: "Origen no autorizado." });
}

// 20 mensajes cada 10 minutos por IP y un tope diario total (protegen el costo de la API).
const hits = new Map();
const DAILY_MAX = Number(process.env.DAILY_MAX) || 300;
let day = "", used = 0;
function rateLimit(req, res, next) {
  const now = Date.now(), today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) { day = today; used = 0; }
  if (hits.size > 5000) hits.clear();
  const list = (hits.get(req.ip) || []).filter((t) => now - t < 600000);
  if (list.length >= 20 || used >= DAILY_MAX) return res.status(429).json({ error: "Demasiados mensajes. Intenta más tarde." });
  list.push(now);
  hits.set(req.ip, list);
  used++;
  next();
}

const text = (v) => (typeof v === "string" ? v.trim().slice(0, 2000) : "");

app.get("/health", (req, res) => res.json({ ok: true, configured: Boolean(openai) }));

app.post("/api/asesor-principal", allowedOrigin, rateLimit, async (req, res) => {
  try {
    if (!openai) return res.status(503).json({ error: "El asesor todavía no está configurado." });

    const message = text(req.body?.message);
    if (!message) return res.status(400).json({ error: "El mensaje es obligatorio." });

    const topic = text(req.body?.topic) || message;
    const context = text(req.body?.context);
    const language = req.body?.language === "es" ? "español" : "English";
    const prev = req.body?.previousResponseId;

    const response = await openai.responses.create({
      prompt: { id: PROMPT_ID, version: PROMPT_VERSION, variables: { topic } },
      input:
        `${message}\n\n[Idioma de respuesta: ${language}]` +
        (context ? `\n[Datos del usuario desde la web, solo como contexto]\n${context}` : ""),
      previous_response_id: typeof prev === "string" && /^resp_[A-Za-z0-9]+$/.test(prev) ? prev : undefined,
      max_output_tokens: 2000,
    });

    res.json({ responseId: response.id, reply: response.output_text || "El agente no devolvió texto." });
  } catch (error) {
    console.error("Asesor Principal.ai:", error?.status || "", error?.code || "", error?.message || error);
    res.status(500).json({ error: "El asesor no está disponible en este momento." });
  }
});

// Errores de formato (JSON inválido o muy grande) sin detalles internos.
app.use((error, req, res, next) => res.status(error?.status || 500).json({ error: "Solicitud no válida." }));

app.listen(port, () => console.log(`Asesor Principal.ai listo en el puerto ${port} (configurado: ${Boolean(openai)})`));
