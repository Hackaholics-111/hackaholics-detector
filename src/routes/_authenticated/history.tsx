import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMyScans } from "@/lib/detection.functions";
import { VerdictBadge, type Verdict } from "@/components/verdict-badge";
import { History as HistoryIcon, MessageSquare, Mic } from "lucide-react";

export const Route = createFileRoute("/_authenticated/history")({
  component: HistoryPage,
  head: () => ({
    meta: [
      { title: "Scan History — Hackaholics" },
      { name: "description", content: "Review every phishing and vishing scan you've run, newest first." },
      { property: "og:title", content: "Scan History — Hackaholics" },
      { property: "og:description", content: "Review every phishing and vishing scan you've run, newest first." },
      { property: "og:url", content: "https://hackaholics-detector.lovable.app/history" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://hackaholics-detector.lovable.app/history" }],
  }),
});

function HistoryPage() {
  const fn = useServerFn(listMyScans);
  const { data, isLoading } = useQuery({ queryKey: ["scans", "mine"], queryFn: () => fn() });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <HistoryIcon className="h-7 w-7 text-primary" /> History
        </h1>
        <p className="text-muted-foreground mt-1">Every scan you've run, newest first.</p>
      </div>

      {isLoading && <div className="text-sm text-muted-foreground">Loading…</div>}
      {data && data.length === 0 && (
        <div className="card-surface p-10 text-center text-muted-foreground">No scans yet. Try one from the Scan page.</div>
      )}
      <div className="space-y-3">
        {data?.map((s) => {
          const body = s.channel === "voice" ? s.transcript : s.input_text;
          return (
            <div key={s.id} className="card-surface p-4 flex items-start gap-4">
              <div className="mt-1">
                {s.channel === "voice" ? <Mic className="h-4 w-4 text-muted-foreground" /> : <MessageSquare className="h-4 w-4 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <VerdictBadge verdict={s.verdict as Verdict} confidence={Number(s.confidence)} />
                  <span className="text-xs text-muted-foreground">{new Date(s.created_at).toLocaleString()}</span>
                  <span className="text-xs font-mono text-muted-foreground">{s.model ?? "—"}</span>
                </div>
                <p className="mt-2 text-sm line-clamp-2">{body || "(empty)"}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
