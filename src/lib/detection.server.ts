import { heuristicClassify, type Verdict, type TokenWeight } from "./detection-core";

export type { Verdict, TokenWeight };

async function callHfEndpoint(
  text: string,
): Promise<{ verdict: Verdict; confidence: number; model: string } | null> {
  const url = process.env.HF_ENDPOINT_URL;
  const token = process.env.HF_API_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ inputs: text, options: { wait_for_model: true } }),
    });
    if (!res.ok) {
      console.warn("HF endpoint non-200:", res.status);
      return null;
    }
    const data = (await res.json()) as unknown;
    const flat =
      Array.isArray(data) && Array.isArray((data as unknown[])[0])
        ? (data as { label: string; score: number }[][])[0]
        : (data as { label: string; score: number }[]);
    if (!Array.isArray(flat) || flat.length === 0) return null;
    const top = [...flat].sort((a, b) => b.score - a.score)[0];
    const label = top.label.toLowerCase();
    let verdict: Verdict = "safe";
    if (label.includes("phish") || label === "label_1" || label === "1") verdict = "phishing";
    else if (label.includes("suspic")) verdict = "suspicious";
    return { verdict, confidence: Number(top.score.toFixed(3)), model: "hf-endpoint" };
  } catch (e) {
    console.warn("HF endpoint error:", e);
    return null;
  }
}

export async function classifyCore(text: string) {
  const heuristic = heuristicClassify(text);
  const hf = await callHfEndpoint(text);
  if (hf) {
    return {
      verdict: hf.verdict,
      confidence: hf.confidence,
      tokens: heuristic.tokens,
      model: hf.model,
    };
  }
  return { ...heuristic, model: "heuristic-v1" };
}

export function audioExtension(mimeMain: string): string {
  const extMap: Record<string, string> = {
    "audio/webm": "webm",
    "audio/mp4": "mp4",
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/wav": "wav",
    "audio/wave": "wav",
    "audio/x-wav": "wav",
    "audio/ogg": "ogg",
    "audio/m4a": "m4a",
    "audio/x-m4a": "m4a",
  };
  return extMap[mimeMain] ?? "webm";
}

export async function transcribeAudio(audioBase64: string, mimeType: string): Promise<string> {
  const apiKey = process.env.LOVABLE_API_KEY;
  if (!apiKey) throw new Error("LOVABLE_API_KEY not configured");

  const bin = atob(audioBase64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

  const mimeMain = mimeType.split(";")[0].trim().toLowerCase();
  const form = new FormData();
  form.append("model", "openai/gpt-4o-transcribe");
  form.append("file", new Blob([bytes], { type: mimeMain }), `recording.${audioExtension(mimeMain)}`);

  const res = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("Transcription error:", res.status, errText);
    throw new Error(`Transcription failed: ${res.status} ${errText}`);
  }
  const j = (await res.json()) as { text?: string };
  const transcript = (j.text ?? "").trim();
  if (!transcript) throw new Error("Empty transcript");
  return transcript;
}
