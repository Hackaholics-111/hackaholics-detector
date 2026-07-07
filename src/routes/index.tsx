import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, Mic, MessageSquareWarning, BarChart3, Sparkles, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "Hackaholics Detection — Hinglish Phishing Scanner" },
      {
        name: "description",
        content:
          "Detect phishing SMS and vishing calls in Hinglish, Hindi and English. Explainable ML verdicts with highlighted risk phrases.",
      },
      { property: "og:title", content: "Hackaholics Detection — Hinglish Phishing Scanner" },
      {
        property: "og:description",
        content:
          "Scan suspicious SMS and voice notes. Verdicts, confidence scores, and the phrases that tipped it off.",
      },
      { property: "og:url", content: "https://phishguard-ai-protector.lovable.app/" },
      { name: "twitter:title", content: "Hackaholics Detection — Hinglish Phishing Scanner" },
      {
        name: "twitter:description",
        content:
          "Scan suspicious SMS and voice notes in Hinglish/English. Explainable ML verdicts.",
      },
    ],
    links: [{ rel: "canonical", href: "https://phishguard-ai-protector.lovable.app/" }],
  }),
});

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border/60 backdrop-blur-md sticky top-0 z-40 bg-background/70">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <Shield className="h-5 w-5 text-primary" />
            <span>Hackaholics Detection</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/auth"><Button variant="ghost" size="sm">Sign in</Button></Link>
            <Link to="/auth"><Button size="sm">Get started</Button></Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-20 pb-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="h-3 w-3 text-primary" />
            Hinglish + English · SMS + Voice · Explainable
          </div>
          <h1 className="mt-6 text-5xl md:text-6xl font-bold tracking-tight leading-[1.05]">
            Catch phishing and vishing scams <span className="text-primary">before they catch you.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
            Paste an SMS or drop a voice note. Our system transcribes, classifies and explains
            what tipped it off — in Hinglish, Hindi and English.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/auth"><Button size="lg" className="glow">Start scanning</Button></Link>
            <a href="#how"><Button size="lg" variant="outline">How it works</Button></a>
          </div>
        </div>

        <div id="how" className="mt-24 grid gap-6 md:grid-cols-3">
          {[
            { icon: MessageSquareWarning, title: "SMS scanner", desc: "Paste any SMS. Get a verdict with confidence and the phrases that triggered it." },
            { icon: Mic, title: "Voice (vishing)", desc: "Upload a call recording. Whisper transcribes it, then the model classifies intent." },
            { icon: BarChart3, title: "History & analytics", desc: "Every scan is stored. Track trends over time and drill into any past result." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card-surface p-6">
              <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-24 card-surface p-8 flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <div>
            <div className="flex items-center gap-2 text-primary text-sm"><Lock className="h-4 w-4" /> Private by default</div>
            <h2 className="mt-2 text-2xl font-semibold">Your scans stay in your account.</h2>
            <p className="mt-2 text-muted-foreground max-w-xl">Row-level security enforces per-user isolation. Only you (and an admin, if enabled) can see your scan history.</p>
          </div>
          <Link to="/auth"><Button size="lg">Create free account</Button></Link>
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-muted-foreground flex items-center justify-between">
          <span>© {new Date().getFullYear()} Hackaholics Detection</span>
          <span></span>
        </div>
      </footer>
    </div>
  );
}
