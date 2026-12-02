# ClauseGuard AI — Deployment & Demo Guide

Follow this guide to deploy the **Zero-Local-Footprint** cloud backend on n8n Cloud, publish the static frontend on GitHub Pages, and record the 2-minute hackathon demo.

---

## 1. n8n Cloud Workflow Setup

1. Log in to your **n8n Cloud** workspace.
2. Click **Add Workflow** → **... (Menu)** → **Import from File** and select `n8n-workflow.json`.
3. Configure **Environment Variables** in n8n Cloud (**Settings → Variables**):
   - `OLOSTEP_API_KEY`: Your Olostep API key (Hackathon promo code: `HMNG5KL`).
   - `GEMINI_API_KEY`: Your Google AI Studio Gemini API key.
4. Open **Node 1 (`Webhook Trigger`)** and verify:
   - Method: `POST`
   - Path: `clauseguard-audit`
   - Response Mode: `Using 'Respond to Webhook' Node`
5. **Activate** the workflow (toggle **Active** ON in the top-right corner).
6. Copy the **Production Webhook URL** (e.g., `https://your-workspace.app.n8n.cloud/webhook/clauseguard-audit`).

---

## 2. Frontend Setup & GitHub Pages Deployment

1. Open `app.js` and replace line 2:
   ```js
   const N8N_WEBHOOK_URL = "https://your-workspace.app.n8n.cloud/webhook/clauseguard-audit";
   ```
2. Push the `clauseguard-ai/` folder contents to a public GitHub repository.
3. In GitHub, go to **Settings → Pages**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` / `/ (root)` (or `/clauseguard-ai` if nested)
   - Click **Save**.
4. Open your published GitHub Pages URL (or open `index.html` directly via `file://`).
5. Ensure the **Demo Mock Mode** toggle in the header is switched **OFF** (`Live Cloud Mode`) when testing against your live n8n webhook.

---

## 3. Security & Reliability Notes

- **SSRF Guard (Node 2):** Automatically blocks `localhost`, `127.0.0.1`, `::1`, `0.0.0.0`, and private IP ranges (`10.*`, `172.16-31.*`, `192.168.*`, `169.254.*`).
- **Graceful Fallback:** If Olostep `/v1/maps` fails or times out, Node 4 falls back to scraping the user's `target_url` directly.
- **Token Guardrail (Node 6):** Truncates combined Markdown to `<= 28,000` characters (~7,000 tokens) to stay well within Gemini 2.5 Flash limits.
- **Prompt Injection Defense (Node 7):** Wraps all scraped text in `<scraped_website_content>` tags with strict system instructions and `responseSchema` enforcement.

---

## 4. 2-Minute Demo Video Script

| Time | Screen Focus | Speaker Script |
| :--- | :--- | :--- |
| **00:00 – 00:20** | Hero UI & Problem Statement | "We've all been trapped by subscriptions that make it impossible to cancel. Meet **ClauseGuard AI** — an automated dark-pattern assassin built for Homingo Hack Days 2026." |
| **00:20 – 00:50** | Click Preset URL + Audit Button | "I'll select a SaaS billing link and click **Audit Subscription Traps**. Watch our 3-step cloud pipeline: Olostep Maps finds hidden Terms and Cancellation pages, Olostep Scrapes extracts JS-rendered Markdown, and Gemini 2.5 Flash audits the clauses." |
| **00:50 – 01:25** | Dashboard Rendered (Score Gauge & 3-Column Grid) | "In under 20 seconds, we get a complete audit. Score: 84 — **HIGH_TRAP**. Gemini uncovered a 50% early-termination fee, automatic renewal at full price, and verbatim legal quotes as proof." |
| **01:25 – 02:00** | Escape Hatch + Copy Email Action | "Best of all, ClauseGuard generates an **Escape Hatch**. One click copies a legally sound cancellation notice pre-addressed to support, or opens it straight in your email app. Zero local memory footprint, zero hidden traps." |
