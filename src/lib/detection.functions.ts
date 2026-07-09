import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type TokenWeight = { token: string; weight: number };
export type Verdict = "phishing" | "suspicious" | "safe";

export type ClassifyResult = {
  scanId: string;
  verdict: Verdict;
  confidence: number;
  tokens: TokenWeight[];
  model: string;
  transcript?: string | null;
};

const PHISHING_LEXICON: { token: string; weight: number }[] = [
  { token: "otp", weight: 0.9 },
  { token: "kyc", weight: 0.85 },
  { token: "bank", weight: 0.4 },
  { token: "account", weight: 0.4 },
  { token: "block", weight: 0.6 },
  { token: "blocked", weight: 0.7 },
  { token: "suspend", weight: 0.75 },
  { token: "verify", weight: 0.7 },
  { token: "verification", weight: 0.7 },
  { token: "urgent", weight: 0.8 },
  { token: "immediately", weight: 0.7 },
  { token: "click", weight: 0.55 },
  { token: "link", weight: 0.5 },
  { token: "http", weight: 0.6 },
  { token: "https", weight: 0.55 },
  { token: "bit.ly", weight: 0.9 },
  { token: "prize", weight: 0.8 },
  { token: "winner", weight: 0.85 },
  { token: "lottery", weight: 0.9 },
  { token: "reward", weight: 0.7 },
  { token: "cashback", weight: 0.65 },
  { token: "aadhaar", weight: 0.85 },
  { token: "aadhar", weight: 0.85 },
  { token: "pan", weight: 0.75 },
  { token: "upi", weight: 0.75 },
  { token: "paytm", weight: 0.6 },
  { token: "refund", weight: 0.7 },
  { token: "password", weight: 0.85 },
  { token: "pin", weight: 0.7 },
  { token: "credit", weight: 0.5 },
  { token: "debit", weight: 0.5 },
  { token: "card", weight: 0.45 },
  { token: "expire", weight: 0.75 },
  { token: "expired", weight: 0.75 },
  { token: "turant", weight: 0.75 },
  { token: "abhi", weight: 0.55 },
  { token: "band", weight: 0.65 },
  { token: "hoga", weight: 0.4 },
  { token: "karo", weight: 0.35 },
  { token: "kijiye", weight: 0.4 },
  { token: "khata", weight: 0.55 },
  { token: "paisa", weight: 0.5 },
  { token: "inaam", weight: 0.85 },
  { token: "jeet", weight: 0.8 },
  { token: "call", weight: 0.35 },
  { token: "customer", weight: 0.35 },
  { token: "care", weight: 0.35 },
];

function heuristicClassify(text: string): { verdict: Verdict; confidence: number; tokens: TokenWeight[] } {
  const lower = text.toLowerCase();
  const words = lower.split(/\W+/).filter(Boolean);
  const hits: TokenWeight[] = [];
  let score = 0;
  for (const w of words) {
    const found = PHISHING_LEXICON.find((x) => x.token === w || (x.token.includes(".") && lower.includes(x.token)));
    if (found) {
      hits.push({ token: w, weight: found.weight });
      score += found.weight;
    }
  }
  const norm = Math.min(1, score / 3);
  let verdict: Verdict = "safe";
  if (norm >= 0.7) verdict = "phishing";
  else if (norm >= 0.35) verdict = "suspicious";
  return { verdict, confidence: Number(norm.toFixed(2)), tokens: hits.slice(0, 15) };
}

async function callHfEndpoint(text: string): Promise<{ verdict: Verdict; confidence: number; model: string } | null> {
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
    // Expected shape: [[{label, score}, ...]] or [{label, score}, ...]
    const flat = Array.isArray(data) && Array.isArray((data as unknown[])[0])
      ? (data as { label: string; score: number }[][])[0]
      : (data as { label: string; score: number }[]);
    if (!Array.isArray(flat) || flat.length === 0) return null;
    const top = [...flat].sort((a, b) => b.score - a.score)[0];
    const label = top.label.toLowerCase();
    let verdict: Verdict = "safe";
    if (label.includes("phish") || label === "label_1" || label === "1") verdict = "phishing";
    else if (label.includes("suspic")) verdict = "suspicious";
    else verdict = "safe";
    return { verdict, confidence: Number(top.score.toFixed(3)), model: "hf-endpoint" };
  } catch (e) {
    console.warn("HF endpoint error:", e);
    return null;
  }
}

async function classifyCore(text: string) {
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

export const classifyText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { text: string }) => z.object({ text: z.string().min(1).max(4000) }).parse(d))
  .handler(async ({ data, context }): Promise<ClassifyResult> => {
    const result = await classifyCore(data.text);
    const { data: row, error } = await context.supabase
      .from("scans")
      .insert({
        user_id: context.userId,
        channel: "sms",
        input_text: data.text,
        verdict: result.verdict,
        confidence: result.confidence,
        tokens: result.tokens,
        model: result.model,
      })
      .select("id")
      .single();
    if (error) {
      console.error("[classifyText insert]", error);
      throw new Error("An internal error occurred");
    }
    return {
      scanId: row.id,
      verdict: result.verdict,
      confidence: result.confidence,
      tokens: result.tokens,
      model: result.model,
      transcript: null,
    };
  });

export const transcribeAndClassify = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { audioBase64: string; mimeType: string }) =>
    z.object({
      audioBase64: z.string().min(10).max(20_000_000),
      mimeType: z.string().min(3).max(100),
    }).parse(d),
  )
  .handler(async ({ data, context }): Promise<ClassifyResult> => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("LOVABLE_API_KEY not configured");

    // Decode base64 → Uint8Array for the multipart file part
    const bin = atob(data.audioBase64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    // Pick an extension matching the real container so the model can decode it
    const mimeMain = data.mimeType.split(";")[0].trim().toLowerCase();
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
    const ext = extMap[mimeMain] ?? "webm";

    const form = new FormData();
    form.append("model", "openai/gpt-4o-transcribe");
    form.append("file", new Blob([bytes], { type: mimeMain }), `recording.${ext}`);

    const res = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` }, // let fetch set multipart boundary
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

    const result = await classifyCore(transcript);
    const { data: row, error } = await context.supabase
      .from("scans")
      .insert({
        user_id: context.userId,
        channel: "voice",
        input_text: null,
        transcript,
        verdict: result.verdict,
        confidence: result.confidence,
        tokens: result.tokens,
        model: result.model,
      })
      .select("id")
      .single();
    if (error) {
      console.error("[transcribeAndClassify insert]", error);
      throw new Error("An internal error occurred");
    }

    return {
      scanId: row.id,
      verdict: result.verdict,
      confidence: result.confidence,
      tokens: result.tokens,
      model: result.model,
      transcript,
    };
  });

export const listMyScans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("scans")
      .select("id, channel, input_text, transcript, verdict, confidence, model, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      console.error("[listMyScans]", error);
      throw new Error("An internal error occurred");
    }
    return data;
  });

export const getStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("scans")
      .select("verdict, channel, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) {
      console.error("[getStats]", error);
      throw new Error("An internal error occurred");
    }
    return data;
  });

export const listAllScans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");
    const { data, error } = await context.supabase
      .from("scans")
      .select("id, user_id, channel, verdict, confidence, model, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) {
      console.error("[listAllScans]", error);
      throw new Error("An internal error occurred");
    }
    return data;
  });
