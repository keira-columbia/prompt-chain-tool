const MODEL = "gemini-3.1-flash-lite";
const models = [...new Set([MODEL, "gemini-flash-lite-latest", process.env.GEMINI_MODEL].filter(Boolean))];

export async function runPromptStep(instruction, input) {
  if (!process.env.GEMINI_API_KEY) throw new Error("Gemini API key is missing.");

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: instruction }] },
    contents: [{ role: "user", parts: [{ text: input }] }],
    generationConfig: { temperature: 0.7 },
  });

  let lastError;
  for (const model of models) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body,
        signal: AbortSignal.timeout(6500),
      });
      if (!response.ok) {
        lastError = `Gemini request failed (${response.status}).`;
        if (![408, 429, 500, 502, 503, 504].includes(response.status)) throw new Error(lastError);
        continue;
      }
      const data = await response.json();
      const candidate = data.candidates?.[0];
      const text = candidate?.content?.parts?.filter((part) => !part.thought).map((part) => part.text || "").join("").trim();
      if (text && candidate.finishReason === "STOP") return text;
      throw new Error("Gemini did not return a complete text response.");
    } catch (error) {
      if (error.name !== "TimeoutError" && error.name !== "AbortError" && !(error instanceof TypeError)) throw error;
      lastError = "Gemini did not respond in time.";
    }
  }
  throw new Error(`${lastError || "Gemini is unavailable."} Please try again in a moment.`);
}
