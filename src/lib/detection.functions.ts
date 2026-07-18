// src/lib/detection.functions.ts

export type Verdict = "safe" | "suspicious" | "phishing";

export interface TokenWeight {
  token: string;
  weight: number;
}

export interface DetectionResult {
  verdict: Verdict;
  confidence: number;
  tokens: TokenWeight[];
}

const PHISHING_LEXICON: TokenWeight[] = [
  { token: "verify", weight: 0.7 },
  { token: "login", weight: 0.6 },
  { token: "password", weight: 0.7 },
  { token: "update", weight: 0.6 },
  { token: "account", weight: 0.5 },
  { token: "security", weight: 0.6 },
  { token: "bank", weight: 0.7 },
  { token: "wallet", weight: 0.7 },
  { token: "payment", weight: 0.7 },
  { token: "confirm", weight: 0.5 },
  { token: "urgent", weight: 0.8 },
  { token: "immediately", weight: 0.8 },
  { token: "click", weight: 0.5 },
  { token: "reward", weight: 0.7 },
  { token: "prize", weight: 0.7 },
  { token: "suspended", weight: 0.9 },
  { token: "expired", weight: 0.8 },
];

const URL_REGEX = /https?:\/\/[^\s]+|www\.[^\s]+/gi;

const SHORTENER_DOMAINS = [
  "bit.ly",
  "tinyurl.com",
  "t.ly",
  "rb.gy",
  "goo.gl",
  "is.gd",
  "cutt.ly",
];

const SUSPICIOUS_TLDS = [
  ".xyz",
  ".top",
  ".click",
  ".gq",
  ".ml",
  ".cf",
  ".ga",
];

const BRANDS = [
  "paypal",
  "google",
  "apple",
  "microsoft",
  "amazon",
  "facebook",
  "instagram",
  "netflix",
  "bank",
];

function calculateEntropy(text: string): number {
  const freq: Record<string, number> = {};
  for (const c of text) {
    freq[c] = (freq[c] || 0) + 1;
  }

  let entropy = 0;
  for (const c in freq) {
    const p = freq[c] / text.length;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function isIpUrl(url: string): boolean {
  return /\b\d{1,3}(?:\.\d{1,3}){3}\b/.test(url);
}

function hasUnicodeHomograph(text: string): boolean {
  return /[^\u0000-\u007F]/.test(text);
}

function extractUrls(text: string): string[] {
  return text.match(URL_REGEX) || [];
}

export function heuristicClassify(text: string): DetectionResult {
  const lower = text.toLowerCase();
  let score = 0;
  const hits: TokenWeight[] = [];

  // Keyword matching
  for (const keyword of PHISHING_LEXICON) {
    if (lower.includes(keyword.token)) {
      score += keyword.weight;
      hits.push(keyword);
    }
  }

  // URL analysis
  const urls = extractUrls(lower);
  if (urls.length > 0) {
    score += 0.3;
    hits.push({ token: "url", weight: 0.3 });
  }

  for (const url of urls) {
    if (SHORTENER_DOMAINS.some((d) => url.includes(d))) {
      score += 0.8;
      hits.push({ token: "short-url", weight: 0.8 });
    }

    if (isIpUrl(url)) {
      score += 1.0;
      hits.push({ token: "ip-url", weight: 1.0 });
    }

    if (SUSPICIOUS_TLDS.some((tld) => url.endsWith(tld))) {
      score += 0.7;
      hits.push({ token: "suspicious-tld", weight: 0.7 });
    }
  }

  // Brand impersonation
  for (const brand of BRANDS) {
    if (lower.includes(brand)) {
      if (
        lower.includes("verify") ||
        lower.includes("login") ||
        lower.includes("update") ||
        lower.includes("security")
      ) {
        score += 1.2;
        hits.push({ token: `${brand}-impersonation`, weight: 1.2 });
      }
    }
  }

  // Multiple URLs
  if (urls.length >= 2) {
    score += 0.5;
    hits.push({ token: "multiple-links", weight: 0.5 });
  }

  // Digit ratio
  const digits = (lower.match(/\d/g) || []).length;
  if (digits / Math.max(lower.length, 1) > 0.2) {
    score += 0.4;
    hits.push({ token: "many-digits", weight: 0.4 });
  }

  // Uppercase ratio
  const caps = (text.match(/[A-Z]/g) || []).length;
  if (caps / Math.max(text.length, 1) > 0.35) {
    score += 0.3;
    hits.push({ token: "uppercase", weight: 0.3 });
  }

  // Entropy
  const entropy = calculateEntropy(lower);
  if (entropy > 4.2) {
    score += 0.6;
    hits.push({ token: "high-entropy", weight: 0.6 });
  }

  // Unicode homograph
  if (hasUnicodeHomograph(text)) {
    score += 1.0;
    hits.push({ token: "unicode-homograph", weight: 1.0 });
  }

  // Urgency phrases
  const urgency = [
    "act now",
    "limited time",
    "immediately",
    "urgent",
    "verify now",
    "update now",
    "click below",
  ];

  for (const phrase of urgency) {
    if (lower.includes(phrase)) {
      score += 0.5;
      hits.push({ token: phrase, weight: 0.5 });
    }
  }

  // Normalize confidence
  const confidence = Math.min(1, score / 5.5);

  let verdict: Verdict = "safe";
  if (confidence >= 0.75) verdict = "phishing";
  else if (confidence >= 0.4) verdict = "suspicious";

  return {
    verdict,
    confidence: Number(confidence.toFixed(3)),
    tokens: hits.sort((a, b) => b.weight - a.weight).slice(0, 20),
  };
}

// Backward-compatible export
export const classifyCore = heuristicClassify;
