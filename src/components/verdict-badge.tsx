import { ShieldCheck, ShieldAlert, ShieldX } from "lucide-react";
import { cn } from "@/lib/utils";

export type Verdict = "safe" | "suspicious" | "phishing";

export function VerdictBadge({ verdict, confidence, className }: { verdict: Verdict; confidence?: number; className?: string }) {
  const map = {
    safe: { Icon: ShieldCheck, label: "Safe", cls: "bg-safe/15 text-safe border-safe/30" },
    suspicious: { Icon: ShieldAlert, label: "Suspicious", cls: "bg-suspicious/15 text-suspicious border-suspicious/30" },
    phishing: { Icon: ShieldX, label: "Phishing", cls: "bg-phishing/15 text-phishing border-phishing/30" },
  } as const;
  const { Icon, label, cls } = map[verdict];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium", cls, className)}>
      <Icon className="h-3.5 w-3.5" />
      {label}
      {typeof confidence === "number" && (
        <span className="opacity-70 font-mono">· {(confidence * 100).toFixed(0)}%</span>
      )}
    </span>
  );
}

export function HighlightedText({ text, tokens }: { text: string; tokens: { token: string; weight: number }[] }) {
  if (!text) return null;
  const set = new Map(tokens.map((t) => [t.token.toLowerCase(), t.weight]));
  const parts = text.split(/(\W+)/);
  return (
    <p className="leading-relaxed text-sm">
      {parts.map((p, i) => {
        const w = set.get(p.toLowerCase());
        if (w) {
          const bg = w >= 0.7 ? "bg-phishing/25 text-phishing" : w >= 0.4 ? "bg-suspicious/25 text-suspicious" : "bg-primary/15 text-primary";
          return (
            <span key={i} className={cn("rounded px-1 py-0.5 mx-px font-medium", bg)}>
              {p}
            </span>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </p>
  );
}
