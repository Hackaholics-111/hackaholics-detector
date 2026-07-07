import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Mic, Square, Upload, MessageSquareWarning } from "lucide-react";
import { toast } from "sonner";
import { classifyText, transcribeAndClassify, type ClassifyResult } from "@/lib/detection.functions";
import { VerdictBadge, HighlightedText } from "@/components/verdict-badge";

export const Route = createFileRoute("/_authenticated/scan")({
  component: ScanPage,
  head: () => ({
    meta: [
      { title: "Scan a message — Hackaholics" },
      {
        name: "description",
        content: "Paste an SMS or record a voice note to get an instant phishing verdict with confidence.",
      },
      { property: "og:title", content: "Scan a message — Hackaholics" },
      {
        property: "og:description",
        content: "Instant phishing and vishing detection with explainable ML verdicts.",
      },
      { property: "og:url", content: "https://phishguard-ai-protector.lovable.app/scan" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://phishguard-ai-protector.lovable.app/scan" }],
  }),
});

function ScanPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <MessageSquareWarning className="h-7 w-7 text-primary" /> Scanner
        </h1>
        <p className="text-muted-foreground mt-1">Paste an SMS or upload/record a voice note. Get an instant verdict.</p>
      </div>

      <Tabs defaultValue="sms" className="w-full">
        <TabsList>
          <TabsTrigger value="sms">SMS / Text</TabsTrigger>
          <TabsTrigger value="voice">Voice</TabsTrigger>
        </TabsList>
        <TabsContent value="sms" className="mt-6"><SmsScanner /></TabsContent>
        <TabsContent value="voice" className="mt-6"><VoiceScanner /></TabsContent>
      </Tabs>
    </div>
  );
}

function ResultCard({ text, result }: { text: string; result: ClassifyResult }) {
  return (
    <div className="card-surface p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <VerdictBadge verdict={result.verdict} confidence={result.confidence} />
        <span className="text-xs font-mono text-muted-foreground">model: {result.model}</span>
      </div>
      <div>
        <div className="text-xs uppercase text-muted-foreground mb-2">Explanation</div>
        <div className="rounded-lg bg-muted/40 p-4">
          <HighlightedText text={text} tokens={result.tokens} />
        </div>
      </div>
      {result.tokens.length > 0 && (
        <div>
          <div className="text-xs uppercase text-muted-foreground mb-2">Signals ({result.tokens.length})</div>
          <div className="flex flex-wrap gap-2">
            {result.tokens.map((t, i) => (
              <span key={i} className="text-xs font-mono rounded border border-border px-2 py-1 bg-background">
                {t.token} <span className="text-muted-foreground">· {t.weight.toFixed(2)}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SmsScanner() {
  const run = useServerFn(classifyText);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ClassifyResult | null>(null);

  const scan = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const r = await run({ data: { text: text.trim() } });
      setResult(r);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 space-y-4">
        <label htmlFor="sms-input" className="block text-sm font-medium">
          Message to scan
        </label>
        <Textarea
          id="sms-input"
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="SMS or message text to scan"
          placeholder="Paste an SMS or WhatsApp message here...
Example: Aapka bank account block ho gaya hai. Turant KYC update kariye: http://bit.ly/xxx"
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => { setText(""); setResult(null); }}>Clear</Button>
          <Button onClick={scan} disabled={loading || !text.trim()}>
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
            Scan message
          </Button>
        </div>
      </div>
      {result && <ResultCard text={text} result={result} />}
    </div>
  );
}

function VoiceScanner() {
  const run = useServerFn(transcribeAndClassify);
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [result, setResult] = useState<ClassifyResult | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const process = async (blob: Blob) => {
    setLoading(true);
    try {
      const b64 = await blobToBase64(blob);
      const r = await run({ data: { audioBase64: b64, mimeType: blob.type || "audio/webm" } });
      setResult(r);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Voice scan failed");
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        process(blob);
      };
      rec.start();
      mediaRef.current = rec;
      setRecording(true);
    } catch {
      toast.error("Microphone permission denied");
    }
  };

  const stopRecording = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) process(f);
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap gap-3">
          {!recording ? (
            <Button onClick={startRecording} disabled={loading}><Mic className="h-4 w-4 mr-2" /> Record</Button>
          ) : (
            <Button variant="destructive" onClick={stopRecording}><Square className="h-4 w-4 mr-2" /> Stop</Button>
          )}
          <label className="inline-flex">
            <input type="file" accept="audio/*" className="hidden" onChange={onFile} disabled={loading} />
            <Button asChild variant="outline"><span><Upload className="h-4 w-4 mr-2" /> Upload audio</span></Button>
          </label>
          {loading && <div className="flex items-center text-sm text-muted-foreground"><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Transcribing & classifying…</div>}
        </div>
        <p className="text-xs text-muted-foreground">Speech is transcribed with Whisper, then classified. Nothing is stored beyond your account history.</p>
      </div>
      {result && (
        <div className="space-y-4">
          <div className="card-surface p-4">
            <div className="text-xs uppercase text-muted-foreground mb-2">Transcript</div>
            <p className="text-sm">{result.transcript}</p>
          </div>
          <ResultCard text={result.transcript ?? ""} result={result} />
        </div>
      )}
    </div>
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result);
      const idx = s.indexOf(",");
      resolve(idx >= 0 ? s.slice(idx + 1) : s);
    };
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
