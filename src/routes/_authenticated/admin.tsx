import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAllScans } from "@/lib/detection.functions";
import { VerdictBadge, type Verdict } from "@/components/verdict-badge";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminPage,
  head: () => ({
    meta: [
      { title: "Admin Console — Hackaholics" },
      { name: "description", content: "Admin view of recent phishing and vishing scans across all users." },
      { property: "og:title", content: "Admin Console — Hackaholics" },
      { property: "og:description", content: "Admin view of recent scans across all users." },
      { property: "og:url", content: "https://hackaholics-detector.lovable.app/admin" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://hackaholics-detector.lovable.app/admin" }],
  }),
});

function AdminPage() {
  const fn = useServerFn(listAllScans);
  const { data, isLoading, error } = useQuery({ queryKey: ["scans", "all"], queryFn: () => fn(), retry: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-primary" /> Admin
        </h1>
        <p className="text-muted-foreground mt-1">Recent scans across all users.</p>
      </div>
      {error && <div className="card-surface p-6 text-phishing">You don't have admin access.</div>}
      {isLoading && <div className="text-sm text-muted-foreground">Loading…</div>}
      {data && (
        <div className="card-surface overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Verdict</th>
                <th className="px-4 py-3">Model</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.id} className="border-t border-border/60">
                  <td className="px-4 py-3 text-muted-foreground">{new Date(s.created_at).toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-xs">{s.user_id.slice(0, 8)}…</td>
                  <td className="px-4 py-3">{s.channel}</td>
                  <td className="px-4 py-3"><VerdictBadge verdict={s.verdict as Verdict} confidence={Number(s.confidence)} /></td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{s.model ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
