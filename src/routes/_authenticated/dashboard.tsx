import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getStats } from "@/lib/detection.functions";
import { BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from "recharts";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
  head: () => ({
    meta: [
      { title: "Dashboard — Hackaholics" },
      {
        name: "description",
        content: "Trends and stats across your phishing and vishing scans.",
      },
      { property: "og:title", content: "Dashboard — Hackaholics" },
      { property: "og:description", content: "Your scan history at a glance." },
      { property: "og:url", content: "https://phishguard-ai-protector.lovable.app/dashboard" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://phishguard-ai-protector.lovable.app/dashboard" }],
  }),
});

// Cyber-dark palette (matches src/styles.css tokens)
const COLORS = {
  safe: "oklch(0.78 0.20 155)",       // neon green
  suspicious: "oklch(0.82 0.18 85)",  // amber
  phishing: "oklch(0.65 0.26 20)",    // red
  primary: "oklch(0.82 0.18 195)",    // neon cyan
  accent: "oklch(0.68 0.26 330)",     // magenta
};

const AXIS = "oklch(0.68 0.03 210)";
const GRID = "oklch(0.82 0.18 195 / 0.12)";
const TOOLTIP_STYLE = {
  background: "oklch(0.13 0.015 240)",
  border: "1px solid oklch(0.82 0.18 195 / 0.3)",
  borderRadius: "8px",
  boxShadow: "0 0 20px oklch(0.82 0.18 195 / 0.15)",
  color: "oklch(0.97 0.01 200)",
};


function DashboardPage() {
  const fn = useServerFn(getStats);
  const { data } = useQuery({ queryKey: ["scans", "stats"], queryFn: () => fn() });

  const rows = data ?? [];
  const counts = { safe: 0, suspicious: 0, phishing: 0 } as Record<string, number>;
  const channels = { sms: 0, voice: 0 } as Record<string, number>;
  const byDay = new Map<string, number>();
  for (const r of rows) {
    counts[r.verdict] = (counts[r.verdict] ?? 0) + 1;
    channels[r.channel] = (channels[r.channel] ?? 0) + 1;
    const d = new Date(r.created_at).toISOString().slice(0, 10);
    byDay.set(d, (byDay.get(d) ?? 0) + 1);
  }
  const pie = Object.entries(counts).map(([name, value]) => ({ name, value }));
  const bar = Object.entries(channels).map(([name, value]) => ({ name, value }));
  const line = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-14).map(([date, value]) => ({ date: date.slice(5), value }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-7 w-7 text-primary" /> Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Your scanning activity at a glance.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Total scans" value={rows.length} />
        <Stat label="Phishing" value={counts.phishing} tone="phishing" />
        <Stat label="Suspicious" value={counts.suspicious} tone="suspicious" />
        <Stat label="Safe" value={counts.safe} tone="safe" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Verdict breakdown">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pie} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2} stroke="oklch(0.09 0.01 240)">
                {pie.map((e) => <Cell key={e.name} fill={COLORS[e.name as keyof typeof COLORS]} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ color: AXIS, fontSize: 12, textTransform: "capitalize" }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Channel">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={bar}>
              <defs>
                <linearGradient id="barCyan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.primary} stopOpacity={0.95} />
                  <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
              <XAxis dataKey="name" stroke={AXIS} tick={{ fill: AXIS, fontSize: 12 }} />
              <YAxis stroke={AXIS} tick={{ fill: AXIS, fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "oklch(0.82 0.18 195 / 0.08)" }} />
              <Bar dataKey="value" fill="url(#barCyan)" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Scans over time" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={line}>
              <defs>
                <linearGradient id="lineCyan" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={COLORS.primary} />
                  <stop offset="100%" stopColor={COLORS.accent} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
              <XAxis dataKey="date" stroke={AXIS} tick={{ fill: AXIS, fontSize: 12 }} />
              <YAxis stroke={AXIS} tick={{ fill: AXIS, fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="url(#lineCyan)"
                strokeWidth={2.5}
                dot={{ r: 3, fill: COLORS.primary, stroke: COLORS.primary }}
                activeDot={{ r: 5, fill: COLORS.primary, stroke: "oklch(0.09 0.01 240)", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "safe" | "suspicious" | "phishing" }) {
  const color = tone === "phishing" ? "text-phishing" : tone === "suspicious" ? "text-suspicious" : tone === "safe" ? "text-safe" : "text-foreground";
  return (
    <div className="card-surface p-5">
      <div className="text-xs uppercase text-muted-foreground">{label}</div>
      <div className={`mt-2 text-3xl font-bold font-mono ${color}`}>{value}</div>
    </div>
  );
}

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`card-surface p-5 ${className}`}>
      <div className="text-sm font-semibold mb-3">{title}</div>
      {children}
    </div>
  );
}

