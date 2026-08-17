import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "scan_message",
  title: "Scan message for phishing",
  description:
    "Classify an SMS/chat message (Hinglish, Hindi or English) as phishing, suspicious or safe, and save the result to the signed-in user's scan history.",
  inputSchema: {
    text: z.string().trim().min(1).max(4000).describe("The message text to analyse."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ text }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const { classifyCore } = await import("@/lib/detection.server");
    const result = await classifyCore(text);
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("scans")
      .insert({
        user_id: ctx.getUserId(),
        channel: "sms",
        input_text: text,
        verdict: result.verdict,
        confidence: result.confidence,
        tokens: result.tokens,
        model: result.model,
      })
      .select("id")
      .single();

    if (error) {
      return { content: [{ type: "text", text: `Could not save scan: ${error.message}` }], isError: true };
    }

    const summary = `Verdict: ${result.verdict} (confidence ${(result.confidence * 100).toFixed(0)}%) via ${result.model}. Suspicious signals: ${
      result.tokens.map((t) => t.token).join(", ") || "none"
    }`;
    return {
      content: [{ type: "text", text: summary }],
      structuredContent: {
        scanId: data.id,
        verdict: result.verdict,
        confidence: result.confidence,
        model: result.model,
        tokens: result.tokens,
      },
    };
  },
});
