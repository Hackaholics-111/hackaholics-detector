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

const URL_REGEX =
  /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-zA-Z0-9-]+\.[a-z]{2,})/gi;

const SUSPICIOUS_DOMAINS = [
  "bit.ly",
  "tinyurl",
  "t.ly",
  "rb.gy",
  "goo.gl",
  "is.gd",
  "cutt.ly",
];

function heuristicClassify(text: string) {
  const lower = text.toLowerCase();

  let score = 0;

  const hits: TokenWeight[] = [];

  // -------------------------
  // Keyword score
  // -------------------------

  for (const keyword of PHISHING_LEXICON) {
    if (lower.includes(keyword.token)) {
      score += keyword.weight;
      hits.push(keyword);
    }
  }

  // -------------------------
  // URL detection
  // -------------------------

  const urls = lower.match(URL_REGEX) || [];

  if (urls.length > 0) {
    score += 0.4;

    hits.push({
      token: "url",
      weight: 0.4,
    });
  }

  // -------------------------
  // Short URL
  // -------------------------

  for (const u of urls) {
    if (SUSPICIOUS_DOMAINS.some((d) => u.includes(d))) {
      score += 0.8;

      hits.push({
        token: "short-url",
        weight: 0.8,
      });
    }
  }

  // -------------------------
  // Many digits
  // -------------------------

  const digits = (lower.match(/\d/g) || []).length;

  if (digits > 8) {
    score += 0.35;

    hits.push({
      token: "many-digits",
      weight: 0.35,
    });
  }

  // -------------------------
  // Multiple URLs
  // -------------------------

  if (urls.length >= 2) {
    score += 0.4;

    hits.push({
      token: "multiple-links",
      weight: 0.4,
    });
  }

  // -------------------------
  // ALL CAPS
  // -------------------------

  const caps = text.match(/[A-Z]/g)?.length || 0;

  if (caps > 20) {
    score += 0.25;

    hits.push({
      token: "uppercase",
      weight: 0.25,
    });
  }

  // -------------------------
  // Entropy
  // -------------------------

  const entropy = calculateEntropy(lower);

  if (entropy > 4.5) {
    score += 0.5;

    hits.push({
      token: "high-entropy",
      weight: 0.5,
    });
  }

  // -------------------------
  // Urgency phrases
  // -------------------------

  const urgency = [
    "act now",
    "limited time",
    "immediately",
    "urgent",
    "verify now",
    "update now",
    "click below",
  ];

  urgency.forEach((x) => {
    if (lower.includes(x)) {
      score += 0.4;

      hits.push({
        token: x,
        weight: 0.4,
      });
    }
  });

  // Normalize score

  const confidence = Math.min(1, score / 4.5);

  let verdict: Verdict = "safe";

  if (confidence >= 0.75) {
    verdict = "phishing";
  } else if (confidence >= 0.40) {
    verdict = "suspicious";
  }

  return {
    verdict,
    confidence: Number(confidence.toFixed(3)),
    tokens: hits.sort((a, b) => b.weight - a.weight).slice(0, 20),
  };
}
