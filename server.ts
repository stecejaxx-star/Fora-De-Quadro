import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "2mb" }));

  // AI Route
  app.post("/api/gemini", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "Chave GEMINI_API_KEY não configurada no servidor." });
      }

      const { prompt, contextPrompt, history } = req.body || {};
      if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({ error: "Pergunta inválida ou vazia." });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const contents = (Array.isArray(history) ? history : []).map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: String(msg.text || "") }],
      }));

      contents.push({
        role: "user",
        parts: [{ text: prompt.trim() }],
      });

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction:
            (typeof contextPrompt === "string" && contextPrompt.trim()) ||
            "Você é a IA assistente oficial da novela vertical 'Fora De Quadro' (escrito por Kayoo Infinity's, produção SENTIDO SET). Responda de forma clara, precisa e envolvente sobre a trama, os 19 personagens, o cronograma de 72h na chácara, os bastidores e as regras da produção.",
        },
      });

      res.json({ reply: response.text || "Sem resposta disponível no momento." });
    } catch (e: any) {
      console.error("Gemini Server Error:", e);
      res.status(500).json({ error: e?.message || "Erro interno ao consultar a IA." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist/client");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
