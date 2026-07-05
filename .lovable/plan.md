## Hinglish Phishing & Vishing Detection App — Plan

A full web app built on Lovable's stack (React + TanStack Start on Cloudflare Workers, Postgres via Lovable Cloud). AI inference happens over HTTP: your fine-tuned MuRIL/IndicBERT model on a Hugging Face Inference Endpoint for text/SMS classification, and OpenAI Whisper (`openai/gpt-4o-mini-transcribe`) via Lovable AI Gateway for voice.

### Scope adjustments vs your original spec
- FastAPI → replaced by TanStack server functions (TypeScript). Same job (typed API + auth + DB), no Python runtime needed.
- MongoDB → Lovable Cloud Postgres (with RLS). Same data, better fit for this stack.
- JWT auth → Lovable Cloud auth (email/password + Google), which is JWT under the hood.
- PyTorch training / Whisper self-hosting / Docker / Render / GitHub Actions → **out of scope for this build**. Training happens offline (Colab), model pushed to HF Endpoints, app calls it. Deployment is Lovable's Publish. GitHub sync is available separately.

### Features shipped
1. **Auth** — email/password + Google, protected routes.
2. **SMS / text scanner** — paste a message → call HF endpoint → verdict (phishing / safe), confidence, and highlighted suspicious tokens (from model's token-level attributions if the endpoint returns them; otherwise a keyword-overlay fallback).
3. **Voice (vishing) scanner** — upload / record audio → Whisper transcribes → same classifier runs on transcript → verdict + highlights + transcript view.
4. **History** — every scan stored per user in Postgres, browsable and re-openable.
5. **Dashboard & analytics** — totals, phishing rate over time, top suspicious keywords, channel breakdown (SMS vs voice); charts via Recharts.
6. **Admin dashboard** — role-gated (`user_roles` table + `has_role()` RPC), lists all users, aggregate metrics, ability to view any scan.
7. **Explainability panel** — token highlights + model confidence + top contributing features per scan.
8. **README** — setup, how to plug in your HF endpoint, how to retrain the model offline.

### Technical details
- **Routes**: `/`, `/auth`, `/scan/sms`, `/scan/voice`, `/history`, `/history/$id`, `/dashboard`, `/admin`, protected via `_authenticated` layout; `/admin` gated by `has_role('admin')`.
- **Server functions** (`src/lib/*.functions.ts`):
  - `classifyText({ text })` → POSTs to `HF_ENDPOINT_URL` with `HF_API_TOKEN`, normalizes response to `{ label, score, tokens: [{token, weight}] }`, persists a `scans` row.
  - `transcribeAndClassify({ audio })` → uploads audio to `/v1/audio/transcriptions` on Lovable AI Gateway (`openai/gpt-4o-mini-transcribe`, streaming), then calls `classifyText` on the transcript.
  - `listMyScans`, `getScan`, `getDashboardStats`, `getAdminStats`.
- **Audio capture**: Web Audio API → WAV blob (per `ai-speech-to-text` guidance) → uploaded to a server route, forwarded to Gateway.
- **DB schema** (migration with GRANTs + RLS):
  - `profiles(id uuid pk → auth.users, display_name, created_at)` + signup trigger.
  - `app_role` enum + `user_roles(user_id, role)` + `has_role()` security-definer.
  - `scans(id, user_id, channel enum('sms','voice'), input_text, transcript, verdict, confidence, tokens jsonb, created_at)` — RLS: user reads own; admins read all via `has_role`.
- **Secrets requested**: `HF_ENDPOINT_URL`, `HF_API_TOKEN`. `LOVABLE_API_KEY` is auto-provisioned for Whisper.
- **Design**: dark, security-focused theme (deep navy + signal red for danger, mint for safe), single distinctive motif (rounded token pills with weighted background tint for the explainability view). Space Grotesk headings, Inter body.

### Build order
1. Design tokens in `src/styles.css` + root head metadata + landing page.
2. Enable Lovable Cloud, run migration (profiles, roles, scans, RLS, GRANTs, trigger).
3. Auth pages + `_authenticated` layout + sign-in/sign-out affordance in header.
4. `classifyText` server fn + secrets prompt for HF endpoint + SMS scan page with explainability UI.
5. Audio recorder + `/api/transcribe` server route + `transcribeAndClassify` fn + voice scan page.
6. History list + detail pages.
7. Dashboard with Recharts (line, bar, top-keywords).
8. Admin route + role gating + admin dashboard.
9. README with HF endpoint + offline training pointers.

### Out of scope (explicit)
- Model training code, PyTorch, Hugging Face Trainer scripts, Dockerfile, Render config, GitHub Actions workflows, PowerPoint deck. Happy to generate a standalone Colab notebook for MuRIL fine-tuning as a separate artifact under `/mnt/documents/` if you want, but it won't run inside this project.
