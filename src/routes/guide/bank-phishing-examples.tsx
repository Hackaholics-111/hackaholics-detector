import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

const TITLE = "Real vs. fake bank SMS in India: side-by-side examples";
const DESCRIPTION =
  "Compare genuine SBI, HDFC and ICICI SMS alerts with real smishing templates. Spot sender IDs, links and urgency language that give fraud away.";
const URL = "https://hackaholics-detector.lovable.app/guide/bank-phishing-examples";

export const Route = createFileRoute("/guide/bank-phishing-examples")({
  component: BankPhishingExamplesPage,
  head: () => ({
    meta: [
      { title: "Real vs. Fake Bank SMS in India — Examples" },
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
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Guides", item: "https://hackaholics-detector.lovable.app/guide" },
            { "@type": "ListItem", position: 2, name: "Real vs. fake bank SMS", item: URL },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "How do I know if a bank SMS is real in India?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Genuine bank SMS comes from a 6-character alphanumeric sender ID registered under TRAI's DLT rules (for example VM-SBIINB or AD-HDFCBK), never from a 10-digit mobile number. It reports something that already happened, masks your account digits, and does not ask you to click a link to keep the account open.",
              },
            },
            {
              "@type": "Question",
              name: "Do banks ever send links by SMS?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Banks occasionally send links, but only on their own domain (for example onlinesbi.sbi or hdfcbank.com). They never send shortened links or lookalike domains such as sbi-kyc-update.in, and they never ask for OTP, PIN, CVV or card details.",
              },
            },
            {
              "@type": "Question",
              name: "What should I do after receiving a fake bank SMS?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Do not tap the link. Verify by calling the number printed on your card or the bank's official website, report the spam SMS to 1909, and report financial fraud to 1930 or cybercrime.gov.in.",
              },
            },
          ],
        }),
      },
    ],
  }),
});

type Pair = {
  scenario: string;
  real: { sender: string; text: string; why: string[] };
  fake: { sender: string; text: string; why: string[] };
};

const PAIRS: Pair[] = [
  {
    scenario: "SBI — KYC / account status",
    real: {
      sender: "VM-SBIINB",
      text: "Dear Customer, your A/c XXXX3421 is debited by Rs.2,450.00 on 04-08-26 and A/c XXXX9911 credited (IMPS Ref 621...). -SBI",
      why: [
        "Registered DLT sender ID, not a mobile number",
        "Reports a transaction that already happened",
        "Account number masked to last 4 digits",
        "No link, no action demanded",
      ],
    },
    fake: {
      sender: "+91 78XXXXXX21",
      text: "Dear SBI user, aapka account aaj band ho jayega. KYC update karein turant: http://sbi-kyc-verify.in/update",
      why: [
        "Sent from a personal 10-digit number",
        "Deadline pressure — \"aaj\", \"turant\"",
        "Lookalike domain, not onlinesbi.sbi",
        "Threatens closure to force a click",
      ],
    },
  },
  {
    scenario: "HDFC — reward points / cashback",
    real: {
      sender: "AD-HDFCBK",
      text: "You have 3,120 reward points expiring on 30-09-26. Redeem via NetBanking or the HDFC Bank MobileBanking app. -HDFC Bank",
      why: [
        "Points to the official app / NetBanking, not a link",
        "Generous deadline, no countdown",
        "No personal data requested",
      ],
    },
    fake: {
      sender: "BX-HDFCBNK",
      text: "HDFC: Your 3120 reward points worth Rs.3120 expire in 24 hrs. Claim now bit.ly/hdfc-pts and enter card details.",
      why: [
        "Near-miss sender ID (HDFCBNK vs HDFCBK)",
        "Shortened bit.ly link hides the destination",
        "Asks for card details — banks never do",
        "24-hour countdown manufactures panic",
      ],
    },
  },
  {
    scenario: "ICICI — debit card block",
    real: {
      sender: "VK-ICICIB",
      text: "Your Debit Card XX8842 has been blocked as requested on 03-08-26. To reissue, visit any ICICI Bank branch or call the number on our website. -ICICI Bank",
      why: [
        "Confirms an action you initiated",
        "Directs you to a branch or the official site",
        "No inbound number to call back",
      ],
    },
    fake: {
      sender: "+91 90XXXXXX07",
      text: "ICICI ALERT: Unauthorised txn of Rs.49,999 detected. If not you, call 088XXXXXX45 immediately to cancel.",
      why: [
        "Large scary amount to trigger a panic callback",
        "Callback number is a mobile, not a toll-free line",
        "The \"agent\" will ask for OTP or a remote-support app",
        "No masked account reference in the message",
      ],
    },
  },
  {
    scenario: "UPI / refund",
    real: {
      sender: "VM-UPIBNK",
      text: "Rs.500.00 credited to A/c XXXX3421 on 02-08-26 via UPI Ref 8271...(sender: RAHUL K). -Bank",
      why: [
        "Credit notifications never require approval",
        "Includes a verifiable UPI reference",
      ],
    },
    fake: {
      sender: "TX-REFUND",
      text: "Your refund of Rs.4,999 is pending. Approve the collect request in your UPI app to receive money.",
      why: [
        "You never approve a request to *receive* money — approving sends money",
        "Unsolicited refund you did not claim",
        "Generic sender ID unconnected to any bank",
      ],
    },
  },
];

const RED_FLAGS = [
  "Sender is a 10-digit mobile number instead of a 6-character DLT sender ID",
  "A link that isn't the bank's own domain — shorteners, .in/.xyz lookalikes, or an IP address",
  "Any request for OTP, UPI PIN, CVV, card number or netbanking password",
  "Countdown language: \"within 24 hrs\", \"aaj hi\", \"turant\", \"immediately\"",
  "Full account number shown, or no masked digits at all",
  "Spelling, spacing or Hinglish mixing that a templated bank alert would never contain",
  "An instruction to install AnyDesk, QuickSupport or any remote-access app",
];

const GREEN_FLAGS = [
  "Reports something that already happened rather than demanding an action",
  "Masks your account or card to the last four digits",
  "Comes from the same sender ID as your previous genuine alerts",
  "Sends you to the official app, NetBanking or a branch — never a link in the SMS",
  "Includes a transaction reference you can match in your statement",
];

function BankPhishingExamplesPage() {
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

      <article className="mx-auto max-w-4xl px-6 py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link to="/guide" className="hover:text-foreground">Guides</Link>
          <span className="mx-2">/</span>
          <span>Real vs. fake bank SMS</span>
        </nav>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
          <AlertTriangle className="h-3 w-3 text-primary" />
          Comparison guide · 7 min read
        </div>
        <h1 className="mt-6 text-4xl md:text-5xl font-bold tracking-tight leading-tight">{TITLE}</h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Smishing messages copy the tone of real bank alerts almost perfectly — but they always
          break at least one rule that genuine SBI, HDFC or ICICI SMS follows. Below, four common
          scenarios shown side by side, with the exact tell in each.
        </p>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Side-by-side examples</h2>
          <p className="mt-3 text-muted-foreground">
            Sender IDs and amounts are illustrative composites of patterns reported in India; account
            digits are masked.
          </p>

          <div className="mt-6 space-y-8">
            {PAIRS.map((p) => (
              <div key={p.scenario}>
                <h3 className="font-semibold">{p.scenario}</h3>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <div className="card-surface p-5 border-l-2 border-l-safe">
                    <div className="flex items-center gap-2 text-safe text-sm font-medium">
                      <CheckCircle2 className="h-4 w-4" /> Genuine
                    </div>
                    <div className="mt-3 text-xs font-mono text-muted-foreground">From: {p.real.sender}</div>
                    <p className="mt-2 text-sm font-mono leading-relaxed">{p.real.text}</p>
                    <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                      {p.real.why.map((w) => (
                        <li key={w} className="flex gap-2">
                          <CheckCircle2 className="h-4 w-4 text-safe shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="card-surface p-5 border-l-2 border-l-phishing">
                    <div className="flex items-center gap-2 text-phishing text-sm font-medium">
                      <XCircle className="h-4 w-4" /> Phishing
                    </div>
                    <div className="mt-3 text-xs font-mono text-muted-foreground">From: {p.fake.sender}</div>
                    <p className="mt-2 text-sm font-mono leading-relaxed">{p.fake.text}</p>
                    <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                      {p.fake.why.map((w) => (
                        <li key={w} className="flex gap-2">
                          <XCircle className="h-4 w-4 text-phishing shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold">Red flags</h2>
            <ul className="mt-4 space-y-3">
              {RED_FLAGS.map((line) => (
                <li key={line} className="flex gap-3">
                  <XCircle className="h-5 w-5 text-phishing shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Signs it's genuine</h2>
            <ul className="mt-4 space-y-3">
              {GREEN_FLAGS.map((line) => (
                <li key={line} className="flex gap-3">
                  <CheckCircle2 className="h-5 w-5 text-safe shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-semibold">How Indian bank sender IDs work</h2>
          <p className="mt-3 text-muted-foreground">
            Under TRAI's DLT (Distributed Ledger Technology) rules, every commercial SMS in India must
            come from a registered 6-character header — two letters for the telecom operator and a
            hyphen, then the brand code: <span className="font-mono">VM-SBIINB</span>,{" "}
            <span className="font-mono">AD-HDFCBK</span>, <span className="font-mono">VK-ICICIB</span>.
            A bank alert from a 10-digit mobile number is fraudulent by definition. Scammers work
            around this with near-miss headers, so compare the header against an older, trusted
            message from the same bank in your inbox.
          </p>
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-semibold">If you already tapped the link</h2>
          <ul className="mt-4 space-y-3">
            {[
              "Do not enter anything further; close the page and disconnect from the network if you installed an app.",
              "Block your card or freeze netbanking from the official bank app immediately.",
              "Report financial fraud within the golden hour to 1930 or cybercrime.gov.in — early reports can freeze the transfer.",
              "Report the spam SMS itself to 1909 so the sender header gets blacklisted.",
              "Uninstall any remote-access app (AnyDesk, QuickSupport, TeamViewer) the caller asked you to install.",
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-14 card-surface p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Got a message you can't place?</h2>
            <p className="mt-1 text-muted-foreground">
              Paste it into the scanner — you'll get a verdict plus the exact phrases that triggered it.
            </p>
          </div>
          <Link to="/auth"><Button size="lg">Scan a message</Button></Link>
        </div>

        <p className="mt-8 text-sm text-muted-foreground">
          More background: <Link to="/guide" className="text-primary hover:underline">how to spot SMS and voice phishing scams in Hinglish &amp; English</Link>.
        </p>
      </article>

      <footer className="border-t border-border/60">
        <div className="mx-auto max-w-4xl px-6 py-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Hackaholics Detection
        </div>
      </footer>
    </div>
  );
}
