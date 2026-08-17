import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "scan_stats",
  title: "Scan statistics",
  description:
    "Summarise the signed-in user's scan history: totals, verdict breakdown and SMS vs voice channel split.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("scans")
      .select("verdict, channel, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) {
      return { content: [{ type: "text", text: `Could not load stats: ${error.message}` }], isError: true };
    }
    const rows = data ?? [];
    const count = (key: "verdict" | "channel") =>
      rows.reduce<Record<string, number>>((acc, r) => {
        const v = String(r[key]);
        acc[v] = (acc[v] ?? 0) + 1;
        return acc;
      }, {});
    const stats = {
      total: rows.length,
      byVerdict: count("verdict"),
      byChannel: count("channel"),
      lastScanAt: rows[0]?.created_at ?? null,
    };
    return {
      content: [{ type: "text", text: JSON.stringify(stats, null, 2) }],
      structuredContent: stats,
    };
  },
});
