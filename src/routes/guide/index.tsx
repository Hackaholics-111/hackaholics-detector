import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, AlertTriangle, Phone, MessageSquareWarning, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const TITLE = "How to spot SMS and voice phishing scams in Hinglish & English";
const DESCRIPTION =
  "Recognize phishing SMS and vishing calls in Hinglish, Hindi and English: red-flag phrases, social engineering tactics, and what to do next.";
const URL = "https://hackaholics-detector.lovable.app/guide";

export const Route = createFileRoute("/guide/")({
  component: GuidePage,
  head: () => ({
    meta: [
      { title: "How to spot SMS & voice phishing scams — Hackaholics" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL },
      { property: "og:type", content: "article" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITLE,
          description: DESCRIPTION,
          author: { "@type": "Organization", name: "Hackaholics Detection" },
          publisher: { "@type": "Organization", name: "Hackaholics Detection" },
          mainEntityOfPage: URL,
        }),
      },
    ],
  }),
});

function GuidePage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border/60 backdrop-blur-md sticky top-0 z-40 bg-background/70">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <Shield className="h-5 w-5 text-primary" />
            <span>Hackaholics Detection</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/auth"><Button size="sm">Scan a message</Button></Link>
          </nav>
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-6 py-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
          <AlertTriangle className="h-3 w-3 text-primary" />
          Guide · 6 min read
        </div>
        <h1 className="mt-6 text-4xl md:text-5xl font-bold tracking-tight leading-tight">
          {TITLE}
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Scammers targeting Indian users mix Hinglish, Hindi and English to sound familiar and
          urgent. Here's how to recognize the red flags in SMS (phishing) and voice calls
          (vishing) — and what to do the moment you spot one.
        </p>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <MessageSquareWarning className="h-5 w-5 text-primary" /> SMS phishing red flags
          </h2>
          <p className="mt-3 text-muted-foreground">
            A phishing SMS almost always leans on one of three levers: fear, greed, or
            authority. If a message pushes you to click <em>right now</em>, slow down.
          </p>
          <ul className="mt-4 space-y-3">
            {[
              "\"Aapka account block ho gaya hai\" — fake account suspension notices with a link to \"reactivate\".",
              "\"KYC update karein\" — messages claiming your KYC will expire in 24 hours.",
              "\"You have won ₹XX,XXX\" — lottery, gift card or refund windfalls you never applied for.",
              "\"Courier package pending\" — fake delivery notices with a tracking link that isn't the courier's real domain.",
              "Shortened links (bit.ly, tinyurl, or lookalikes like hdfcbank-verify.co) instead of the brand's real domain.",
              "Grammar that mixes Hinglish oddly with formal English, or extra spaces and typos in a supposed bank message.",
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Phone className="h-5 w-5 text-primary" /> Voice phishing (vishing) tactics
          </h2>
          <p className="mt-3 text-muted-foreground">
            Vishing calls use pressure and impersonation. A real bank, telecom or government
            agency will never ask for the items below over the phone.
          </p>
          <ul className="mt-4 space-y-3">
            {[
              "Requests for OTP, CVV, UPI PIN or card PIN — no legitimate agent will ever ask.",
              "\"Sir, aapka SIM 2 ghante mein band ho jayega\" — SIM-block threats to force an app install.",
              "Instructions to install AnyDesk, TeamViewer, QuickSupport or any \"remote support\" app.",
              "Callers who already \"know\" your name and last-4 of your card — data leaks make this easy; it doesn't prove authenticity.",
              "Urgency + secrecy: \"don't tell anyone, don't hang up, stay on the line while you transfer\".",
              "Requests to move money to a \"safe account\" for verification. Banks never do this.",
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Social engineering patterns to recognize</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {[
              { title: "Authority", body: "Impersonates RBI, income tax, police, or a bank's fraud team." },
              { title: "Urgency", body: "\"Aaj hi\", \"within 1 hour\", countdowns, expiring offers." },
              { title: "Fear", body: "Account block, legal case, arrest warrant, KYC failure." },
              { title: "Reward", body: "Refunds, cashback, lottery, job offers, free gifts." },
            ].map((c) => (
              <div key={c.title} className="card-surface p-4">
                <h3 className="font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">What to do if you spot one</h2>
          <ul className="mt-4 space-y-3">
            {[
              "Don't click the link. Don't call the number back. Don't install any app they suggest.",
              "Verify by contacting your bank or provider directly using the number on their official website or the back of your card.",
              "Report SMS scams to 1909 (DND / spam), and financial fraud to the National Cybercrime helpline 1930 or cybercrime.gov.in.",
              "Paste the suspicious message into Hackaholics Detection for an instant verdict with the phrases that triggered it.",
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Go deeper</h2>
          <Link to="/guide/bank-phishing-examples" className="mt-4 block card-surface p-5 hover:border-primary/50 transition">
            <h3 className="font-semibold text-primary">Real vs. fake bank SMS in India: side-by-side examples</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Genuine SBI, HDFC and ICICI alerts compared with the smishing templates that imitate them.
            </p>
          </Link>
        </section>



        <div className="mt-12 card-surface p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Not sure about a message?</h2>
            <p className="mt-1 text-muted-foreground">Paste it into the scanner — get a verdict in seconds.</p>
          </div>
          <Link to="/auth"><Button size="lg">Scan a message</Button></Link>
        </div>
      </article>

      <footer className="border-t border-border/60">
        <div className="mx-auto max-w-4xl px-6 py-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Hackaholics Detection
        </div>
      </footer>
    </div>
  );
}
