import { auth, defineMcp } from "@lovable.dev/mcp-js";
import scanMessageTool from "./tools/scan-message";
import listScansTool from "./tools/list-scans";
import scanStatsTool from "./tools/scan-stats";

const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "hackaholic-s-detector",
  title: "Hackaholic's Detector",
  version: "0.1.0",
  instructions:
    "Tools for Hackaholics Detection, a Hinglish/Hindi/English phishing (SMS) and vishing (voice) detector. Use `scan_message` to classify a suspicious message, `list_scans` to browse the signed-in user's scan history, and `scan_stats` for an aggregate summary.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [scanMessageTool, listScansTool, scanStatsTool],
});
