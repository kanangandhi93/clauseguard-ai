# ClauseGuard AI — Dark-Pattern & Subscription Assassin

![ClauseGuard AI Banner](./assets/banner.jpg)

ClauseGuard AI is an autonomous dark-pattern and subscription auditor that crawls hidden legal/pricing pages, detects auto-renewal and cancellation traps with verbatim quotes, calculates a 0–100 Risk Score, and generates a one-click cancellation email ("Escape Hatch").

> **Built for Homingo Hack Days 2026** (*Theme: "Build AI that real people use"*) with a **Zero-Local-Footprint** (100% cloud/serverless execution) architecture.

---

## Demo & Live Links

- **Live Web App:** https://kanangandhi93.github.io/clauseguard-ai/
- **Demo Video:** https://youtu.be/8vtmiZuTv-A
- **Blog Post (Dev.to):** https://dev.to/kanan_gandhi_9fc2fd434713/building-clauseguard-ai-a-zero-local-footprint-dark-pattern-subscription-auditor-with-n8n-28mk
- **GitHub Repository:** https://github.com/kanangandhi93/clauseguard-ai

---

## Problem Statement & Solution Overview

### The Problem
Consumers routinely sign up for SaaS tools, OTT platforms, apps, and free trials without reading lengthy Terms & Conditions, Pricing, Refund, and Cancellation pages—leading to unexpected auto-renewals, hidden early-termination fees, and hostile cancellation flows (dark patterns).

### The Solution
Paste any website or pricing URL into **ClauseGuard AI**:
1. **Auto-Discovery:** Crawls and prioritizes up to 4 high-signal legal & pricing pages (`/terms`, `/pricing`, `/refund`, `/cancel`) automatically via **Olostep Maps** (`/v1/maps`) and link heuristics.
2. **JS-Rendered Extraction:** Scrapes live, JavaScript-rendered pages into clean Markdown via **Olostep Scrapes** (`/v1/scrapes`).
3. **Adversarial AI Audit:** Analyzes the scraped clauses using **Google Gemini Flash** with strict `responseSchema` JSON enforcement, calculates a **0–100 Risk Score** (`SAFE`, `CAUTION`, `HIGH_TRAP`), and surfaces verbatim `evidence_quote` proof.
4. **One-Click Escape Hatch:** Extracts the direct cancellation URL and support email, and drafts an editable, one-click copyable / `mailto:`-ready cancellation notice.
5. **Zero-Local-Footprint:** Runs 100% in the cloud/serverless with zero local build servers, Docker containers, or databases required.

---

## System Architecture

![ClauseGuard AI Technical Architecture](./assets/architecture.png)

```text
+-----------------------------------------------------------------------------------+
|                              CLIENT LAYER (Browser)                               |
|   Static HTML5 + Tailwind CSS (CDN) + Vanilla ES6+ JS (GitHub Pages / file://)    |
|   - Hero Input & Presets   - 45s Progressive Stepper   - Escape Hatch Dashboard   |
+-----------------------------------------|-----------------------------------------+
                                          | POST (JSON: { target_url, plan_tier })
                                          v
+-----------------------------------------------------------------------------------+
|                ORCHESTRATION LAYER (n8n Cloud / Cloudflare Workers)               |
|                                                                                   |
|  [1. Webhook] -> [2. SSRF Guard] -> [3. Olostep Maps] -> [4. Heuristic URL Filter] |
|                                                                     |             |
|                                                                     v             |
|  [8b. Respond] <- [8a. Sanitizer] <- [7. Gemini Flash] <- [6. Context] <- [5. Scrape]|
+--------------------------------------|----------------------|---------------------+
                                       |                      |
                                       v                      v
                        +-------------------+   +---------------------------+
                        |    Olostep API    |   |  Google Gemini Flash API  |
                        | - /v1/maps        |   | - responseSchema JSON     |
                        | - /v1/scrapes     |   | - Anti-injection <tags>   |
                        +-------------------+   +---------------------------+
```

---

## Why ClauseGuard AI vs. Generic AI Chatbots (ChatGPT / Gemini)?

| Capability | Generic AI Chatbot | ClauseGuard AI |
| :--- | :--- | :--- |
| **Hidden Page Discovery** | You must manually hunt down and copy-paste `/terms`, `/refund`, `/cancel`, and `/pricing` pages. | Automatically discovers and prioritizes up to 4 legal & pricing pages from a single URL via **Olostep Maps** + link scoring. |
| **Live JS-Rendered Data** | Often relies on stale training memory or fails to render modern React/Next.js pricing pages. | Scrapes live, JS-rendered Markdown via **Olostep Scrapes** and grounds every finding in verbatim `evidence_quote` proof. |
| **Consistent Risk Scoring** | Returns long, unstructured paragraphs that vary with every prompt. | Enforces a strict **JSON `responseSchema`** with a deterministic **0–100 Dark-Pattern Score** (`SAFE`, `CAUTION`, `HIGH_TRAP`). |
| **Prompt-Injection Defense** | Vulnerable to hidden instructions embedded inside scraped web pages. | Isolates untrusted page text inside `<scraped_website_content>` tags with adversarial system directives. |
| **Actionable Escape Hatch** | Stops at summarizing the problem. | Extracts the direct cancellation URL & support email and generates a **1-click copyable / `mailto:`-ready cancellation notice**. |

---

## AI Tools, Models, APIs & Libraries Used

- **Orchestration:** **n8n Cloud** (8-node serverless webhook workflow in `n8n-workflow.json`) & **Cloudflare Workers** (`worker.js` serverless edge deployment)
- **Web Discovery & Scraping:** **Olostep API** (`/v1/maps` for recursive legal/pricing page discovery & `/v1/scrapes` for JS-rendered Markdown extraction)
- **AI Reasoning & Structured Output:** **Google Gemini 2.5 Flash API** (`responseSchema` JSON enforcement & `<scraped_website_content>` XML tag anti-injection guardrails; with `gemini-3.5-flash-lite` / `gemini-flash-lite-latest` fallback in `worker.js`)
- **Frontend & UI Libraries:** Static **HTML5**, **Tailwind CSS (CDN)**, **Lucide Icons (CDN)**, **Vanilla ES6+ JavaScript** (zero heavy build steps)
- **Hosting:** **GitHub Pages** (also compatible with Render Static Sites or direct `file://` execution)
- **Development & Media Tools:** **Antigravity** AI coding agent, **ElevenLabs** (demo voiceover)

---

## Step-by-Step Setup & Installation Guide

### 1. Backend Setup (n8n Cloud)
> **Security Note:** Zero API keys or secrets are hardcoded in this repository. All credentials are stored strictly server-side.

1. Log in to **n8n Cloud** and click **Add Workflow → Import from File**, then select `n8n-workflow.json`.
2. Open **Settings → Variables** (or node header credentials) and configure:
   - `OLOSTEP_API_KEY`: Your Olostep API key (hackathon promo code: `HMNG5KL`).
   - `GEMINI_API_KEY`: Your Google AI Studio Gemini API key.
3. Open **Node 1 (`Webhook Trigger`)** and confirm the path is `clauseguard-audit` with `POST` method.
4. Toggle the workflow **Active** (ON) and copy the **Production Webhook URL**.

*(Alternative: Deploy `worker.js` to Cloudflare Workers and add `OLOSTEP_API_KEY` and `GEMINI_API_KEY` under **Settings → Variables and Secrets**.)*

### 2. Frontend Setup (Local / GitHub Pages / Render Static Sites)
1. Open `app.js` and set `N8N_WEBHOOK_URL` at line 2 to your active n8n Production Webhook URL (or Cloudflare Worker URL):
   ```js
   const N8N_WEBHOOK_URL = "https://your-n8n-instance.app.n8n.cloud/webhook/clauseguard-audit";
   ```
   *(If left unconfigured or toggled on in the UI header, **Demo Mock Mode** lets you preview all presets offline with zero setup.)*
2. **Run Locally:** Double-click `index.html` to open it directly in any browser (`file://`)—no Node.js, npm, or build server required.
3. **Deploy to GitHub Pages / Render Static Sites:** Push the files to GitHub and enable **Settings → Pages → Branch: `main` / `/ (root)`** (or point Render Static Sites to the repository root).
