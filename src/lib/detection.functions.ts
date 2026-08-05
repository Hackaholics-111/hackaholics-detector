import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Verdict, TokenWeight } from "./detection-core";

export type { Verdict, TokenWeight };

export type ClassifyResult = {
  scanId: string;
  verdict: Verdict;
  confidence: number;
  tokens: TokenWeight[];
  model: string;
  transcript?: string | null;
};

export const classifyText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { text: string }) => z.object({ text: z.string().min(1).max(4000) }).parse(d))
  .handler(async ({ data, context }): Promise<ClassifyResult> => {
    const { classifyCore } = await import("./detection.server");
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
    z
      .object({
        audioBase64: z.string().min(10).max(20_000_000),
        mimeType: z.string().min(3).max(100),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<ClassifyResult> => {
    const { classifyCore, transcribeAudio } = await import("./detection.server");
    const transcript = await transcribeAudio(data.audioBase64, data.mimeType);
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
