import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_scans",
  title: "List my scans",
  description: "List the signed-in user's most recent phishing/vishing scans, newest first.",
  inputSchema: {
    limit: z.number().int().min(1).max(100).default(20).describe("How many scans to return."),
    verdict: z
      .enum(["phishing", "suspicious", "safe"])
      .optional()
      .describe("Optional verdict filter."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit, verdict }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("scans")
      .select("id, channel, input_text, transcript, verdict, confidence, model, created_at")
      .order("created_at", { ascending: false })
      .limit(limit ?? 20);
    if (verdict) query = query.eq("verdict", verdict);

    const { data, error } = await query;
    if (error) {
      return { content: [{ type: "text", text: `Could not load scans: ${error.message}` }], isError: true };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
      structuredContent: { scans: data ?? [] },
    };
  },
});
