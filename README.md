# ClauseGuard AI — Dark-Pattern & Subscription Assassin

ClauseGuard AI is an adversarial subscription assassin that uncovers dark patterns, hidden auto-renewals, and cancellation traps using n8n, Olostep, and Gemini 2.5 Flash.

> Built for **Homingo Hack Days 2026** (Theme: *"Build AI that real people use"*) with a **Zero-Local-Footprint** cloud architecture.

---

## Problem Statement

When users sign up for online SaaS tools, OTT platforms, apps, or free trials, they rarely read lengthy Terms & Conditions, Pricing, Refund, and Cancellation pages. As a result, consumers lose money to hidden auto-renewals, strict non-refundable clauses, 50% early-termination fees, and hostile cancellation flows (dark patterns).

## Solution Overview

Paste any website URL (homepage, pricing page, or legal terms) into ClauseGuard AI:
1. **Auto-Discovery:** Olostep Maps (`/v1/maps`) automatically discovers hidden `/terms`, `/pricing`, `/refund`, and `/cancel` pages on the domain.
2. **Clean Extraction:** Olostep Scrapes (`/v1/scrapes`) renders JavaScript-heavy pages and extracts clean Markdown clauses for the top 4 priority URLs.
3. **Adversarial AI Audit:** Google Gemini 2.5 Flash scores dark patterns from **0–100** (`SAFE`, `CAUTION`, `HIGH_TRAP`), extracts verbatim evidence quotes, and summarizes billing, refund, and cancellation rules.
4. **Escape Hatch:** Generates a direct cancellation link, discovered support email, and a one-click copyable / `mailto:`-ready cancellation notice.

---

## System Architecture

```text
+-----------------------------------------------------------------------------------+
|                              CLIENT LAYER (Browser)                               |
|   Static HTML5 + Tailwind CSS (CDN) + Vanilla ES6+ JS (GitHub Pages / file://)    |
|   - Hero Input & Presets   - 45s Progressive Stepper   - Escape Hatch Dashboard   |
+-----------------------------------------|-----------------------------------------+
                                          | POST /webhook/clauseguard-audit
                                          v
+-----------------------------------------------------------------------------------+
|                          ORCHESTRATION LAYER (n8n Cloud)                          |
|                                                                                   |
|  [1. Webhook] -> [2. SSRF Guard] -> [3. Olostep Maps] -> [4. Heuristic URL Filter] |
|                                                                     |             |
|                                                                     v             |
|  [8b. Respond] <- [8a. Sanitizer] <- [7. Gemini 2.5] <- [6. Context] <- [5. Scrape]|
+--------------------------------------|----------------------|---------------------+
                                       |                      |
                                       v                      v
                        +-------------------+   +---------------------------+
                        |    Olostep API    |   | Google Gemini 2.5 Flash   |
                        | - /v1/maps        |   | - responseSchema JSON     |
                        | - /v1/scrapes     |   | - Anti-injection <tags>   |
                        +-------------------+   +---------------------------+
```

---

## AI Tools, Models & APIs Used

- **n8n Cloud** — Serverless webhook orchestration & 8-stage workflow pipeline (`n8n-workflow.json`)
- **Olostep API (`/v1/maps` & `/v1/scrapes`)** — Automated legal/pricing URL discovery and JS-rendered Markdown extraction
- **Google Gemini 2.5 Flash API** — Low-latency adversarial legal clause auditing with strict `responseSchema` JSON enforcement
- **Tailwind CSS (CDN) & Lucide Icons (CDN)** — Zero-build responsive dark-mode UI
- **GitHub Pages** — Static frontend hosting (also works directly via `file://` or Render Static Sites)

---

## Quick Start

1. **Preview Instantly (Zero Setup / Demo Mock Mode):**
   - Open `index.html` directly in any modern browser (`file://`).
   - **Demo Mock Mode** is enabled automatically when `N8N_WEBHOOK_URL` is unconfigured, allowing you to test all 3 presets (`Linear`, `Adobe`, `LinkedIn`) with 0 MB local server overhead.
2. **Connect Live Cloud Pipeline:**
   - Follow [DEPLOYMENT.md](./DEPLOYMENT.md) to import `n8n-workflow.json` into n8n Cloud, set `OLOSTEP_API_KEY` (promo code `HMNG5KL`) and `GEMINI_API_KEY`, and paste your Production Webhook URL into `app.js`.
