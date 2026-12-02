import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = "gemini-3.5-flash-lite";

/**
 * Generates a short description in Brazilian Portuguese and a standardized filename
 * (e.g., Lyr_M57, CVn_M106, Cas_NGC7635) for astronomical images using Google Gemini
 * with Google Search grounding enabled.
 * @param {Buffer} imageBuffer - Binary image buffer.
 * @param {string} [mimeType="image/png"] - Image MIME type.
 * @returns {Promise<{ description: string, filename: string | null }>} Generated description and optional filename.
 */
export default async function generateDescriptionWithGemini(imageBuffer, mimeType = "image/png") {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the environment.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = [
    "Analise a imagem e retorne um JSON com exatamente duas chaves: \"description\" e \"filename\".",
    "Para \"description\": escreva uma descrição curta e fluida em português do Brasil (no máximo 2 ou 3 frases), sem formatação markdown nem asteriscos (**). Se for um objeto astronômico, informe o nome do objeto, o nome original oficial da constelação em latim (ex: Canes Venatici, Cassiopeia, Orion, Dorado — sem traduzir para o português), o catálogo (ex: NGC, IC, Messier, LHA), a distância aproximada em anos-luz, o telescópio e, se identificável, o espectro/banda (ex: luz visível, infravermelho, raios X) e a câmera/instrumento utilizado (ex: NIRCam, WFC3, ACIS).",
    "Para \"filename\": se for um objeto astronômico identificável, retorne no formato SiglaIAU_Catalogo (ex: Lyr_M57, CVn_M106, Cas_NGC7635, sem espaços e sem extensão). Se não for um objeto astronômico ou não for possível identificar, retorne null."
  ].join(" ");

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          inlineData: {
            data: imageBuffer.toString("base64"),
            mimeType,
          },
        },
        prompt,
      ],
      config: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text?.trim() || "{}";
    const parsed = JSON.parse(rawText);

    const description = parsed.description?.trim() || "Alt-text unavailable.";
    const filename = typeof parsed.filename === "string"
      ? parsed.filename.replace(/[^a-zA-Z0-9_-]/g, "")
      : null;

    return { description, filename: filename || null };
  } catch (error) {
    console.error("Error generating alt-text:", error.message);
    throw new Error("Failed to generate alt-text from Gemini.");
  }
}
