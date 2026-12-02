// Configuration Constant: Live Cloudflare Worker / n8n Webhook URL
const N8N_WEBHOOK_URL = "https://clauseguard-api.kanangandhi91.workers.dev";
const REQUEST_TIMEOUT_MS = 45000;

// DOM Elements
const auditForm = document.getElementById("auditForm");
const targetUrlInput = document.getElementById("targetUrlInput");
const planTierInput = document.getElementById("planTierInput");
const submitBtn = document.getElementById("submitBtn");
const demoModeToggle = document.getElementById("demoModeToggle");
const demoModeLabel = document.getElementById("demoModeLabel");
const mockNoticeBanner = document.getElementById("mockNoticeBanner");
const errorBanner = document.getElementById("errorBanner");
const errorText = document.getElementById("errorText");
const loadingSection = document.getElementById("loadingSection");
const reportSection = document.getElementById("reportSection");
const elapsedTimer = document.getElementById("elapsedTimer");
const newAuditBtn = document.getElementById("newAuditBtn");

const step1El = document.getElementById("step1");
const step2El = document.getElementById("step2");
const step3El = document.getElementById("step3");

const copyEmailBtn = document.getElementById("copyEmailBtn");
const mailtoBtn = document.getElementById("mailtoBtn");
const emailSubjectInput = document.getElementById("emailSubjectInput");
const emailBodyInput = document.getElementById("emailBodyInput");
const toastEl = document.getElementById("toast");
const toastMessageEl = document.getElementById("toastMessage");

let activeController = null;
let stepperIntervals = [];
let timerInterval = null;
let currentSupportEmail = null;

// Initialize Demo Mock Mode automatically if N8N_WEBHOOK_URL is unconfigured
const isWebhookConfigured = () =>
  Boolean(
    N8N_WEBHOOK_URL &&
      N8N_WEBHOOK_URL !== "YOUR_N8N_PRODUCTION_WEBHOOK_URL_HERE" &&
      /^https?:\/\//i.test(N8N_WEBHOOK_URL)
  );

function syncDemoModeUI() {
  const isMock = demoModeToggle.checked;
  mockNoticeBanner.classList.toggle("hidden", !isMock);
  demoModeLabel.textContent = isMock ? "Demo Mock Mode (On)" : "Live Cloud Mode";
}

function init() {
  demoModeToggle.checked = !isWebhookConfigured();
  syncDemoModeUI();

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

demoModeToggle.addEventListener("change", () => {
  if (!demoModeToggle.checked && !isWebhookConfigured()) {
    showError(
      "N8N_WEBHOOK_URL is not configured in app.js yet. Re-enabling Demo Mock Mode or set your n8n webhook URL first."
    );
    demoModeToggle.checked = true;
  } else {
    hideError();
  }
  syncDemoModeUI();
});

// Preset Chips
document.querySelectorAll(".preset-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    targetUrlInput.value = chip.dataset.presetUrl || "";
    planTierInput.value = chip.dataset.presetTier || "";
    hideError();
    targetUrlInput.focus();
  });
});

newAuditBtn.addEventListener("click", () => {
  reportSection.classList.add("hidden");
  targetUrlInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function showError(msg) {
  errorText.textContent = msg;
  errorBanner.classList.remove("hidden");
}

function hideError() {
  errorBanner.classList.add("hidden");
  errorText.textContent = "";
}

function validateHttpUrl(raw) {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return null;
    }
    return u.href;
  } catch {
    return null;
  }
}

// Progressive Stepper Management
function setStepState(stepEl, state) {
  const iconBox = stepEl.querySelector(".step-icon");
  stepEl.classList.remove("opacity-50", "border-cyan-500/50", "border-emerald-500/40", "step-active");
  iconBox.classList.remove("bg-cyan-500/20", "text-cyan-300", "bg-emerald-500/20", "text-emerald-400", "bg-slate-800", "text-slate-400");

  if (state === "pending") {
    stepEl.classList.add("opacity-50");
    iconBox.classList.add("bg-slate-800", "text-slate-400");
  } else if (state === "active") {
    stepEl.classList.add("border-cyan-500/50", "step-active");
    iconBox.classList.add("bg-cyan-500/20", "text-cyan-300");
  } else if (state === "done") {
    stepEl.classList.add("border-emerald-500/40");
    iconBox.classList.add("bg-emerald-500/20", "text-emerald-400");
  }
}

function startLoadingStepper() {
  stopLoadingStepper();
  loadingSection.classList.remove("hidden");
  reportSection.classList.add("hidden");

  setStepState(step1El, "active");
  setStepState(step2El, "pending");
  setStepState(step3El, "pending");

  const startedAt = Date.now();
  elapsedTimer.textContent = "0.0s";

  timerInterval = setInterval(() => {
    const secs = ((Date.now() - startedAt) / 1000).toFixed(1);
    elapsedTimer.textContent = `${secs}s`;
  }, 100);

  stepperIntervals.push(
    setTimeout(() => {
      setStepState(step1El, "done");
      setStepState(step2El, "active");
    }, 4000)
  );

  stepperIntervals.push(
    setTimeout(() => {
      setStepState(step2El, "done");
      setStepState(step3El, "active");
    }, 12000)
  );
}

function stopLoadingStepper() {
  stepperIntervals.forEach(clearTimeout);
  stepperIntervals = [];
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

// Mock Responses for Offline / Unconfigured Demo Mode
function getMockAuditResponse(targetUrl, planTier) {
  const lower = targetUrl.toLowerCase();

  if (lower.includes("linear.app")) {
    return {
      service_name: "Linear",
      audited_urls: [
        "https://linear.app/pricing",
        "https://linear.app/terms",
        "https://linear.app/dpa"
      ],
      dark_pattern_score: 14,
      risk_level: "SAFE",
      tldr_summary: [
        "Transparent per-seat pricing with clear monthly and annual options and no surprise surcharges.",
        "Self-serve cancellation directly from workspace billing settings with no forced sales calls.",
        "Fair proration for seat changes and clear notice before any billing cycle renewal."
      ],
      billing_and_renewal_traps: {
        has_auto_renewal: true,
        trial_to_paid_trap: "Free tier available without credit card; paid upgrades require explicit confirmation.",
        hidden_fees_or_price_hikes: "No hidden administrative fees; pricing changes require advance notice.",
        evidence_quote: "You may cancel your subscription at any time in your Workspace Billing settings prior to the next billing cycle."
      },
      refund_and_lockin: {
        is_refundable: false,
        refund_window_days: null,
        lockin_period: "Monthly or Annual (cancels at end of current period)",
        evidence_quote: "Fees are non-refundable except as required by law, and access continues through the end of the paid term."
      },
      cancellation_friction: {
        difficulty: "EASY_1_CLICK",
        notice_period_required: "Before next billing date",
        steps_to_cancel: [
          "Open Workspace Settings in Linear.",
          "Navigate to Billing & Plans.",
          "Click 'Cancel Subscription' and confirm."
        ]
      },
      escape_hatch: {
        support_email: "support@linear.app",
        cancellation_url: "https://linear.app/settings/billing",
        email_subject: `Subscription Cancellation Request — Linear (${planTier || "Workspace"})`,
        email_body_template: `Hello Linear Support,\n\nPlease confirm cancellation of our ${planTier || "Linear"} subscription and ensure auto-renewal is disabled prior to the next billing cycle.\n\nThank you.`
      }
    };
  }

  if (lower.includes("linkedin.com")) {
    return {
      service_name: "LinkedIn Premium",
      audited_urls: [
        "https://www.linkedin.com/legal/subscription-terms",
        "https://www.linkedin.com/help/linkedin/answer/a545242"
      ],
      dark_pattern_score: 52,
      risk_level: "CAUTION",
      tldr_summary: [
        "Free trials automatically convert into recurring paid subscriptions unless cancelled before trial end.",
        "Subscriptions are generally non-refundable once the renewal charge processes.",
        "Self-serve cancellation is available in Account Settings, though multiple retention prompts appear."
      ],
      billing_and_renewal_traps: {
        has_auto_renewal: true,
        trial_to_paid_trap: "1-month free trial auto-converts to full monthly/annual billing if not cancelled 24 hours prior.",
        hidden_fees_or_price_hikes: "LinkedIn reserves the right to adjust subscription pricing with prior email notice.",
        evidence_quote: "Your subscription will automatically renew at the end of each billing cycle unless you cancel prior to the renewal date."
      },
      refund_and_lockin: {
        is_refundable: false,
        refund_window_days: 0,
        lockin_period: "Billing cycle (Monthly or Annual)",
        evidence_quote: "Subscription fees are non-refundable, except where required by applicable law."
      },
      cancellation_friction: {
        difficulty: "MODERATE_SELF_SERVE",
        notice_period_required: "At least 24 hours before renewal",
        steps_to_cancel: [
          "Click 'Me' > 'Settings & Privacy' > 'Account preferences'.",
          "Select 'Subscriptions & payments' > 'Manage Premium account'.",
          "Click 'Cancel subscription' and complete the retention survey."
        ]
      },
      escape_hatch: {
        support_email: "support@linkedin.com",
        cancellation_url: "https://www.linkedin.com/mypreferences/d/manage-subscription",
        email_subject: `Cancel LinkedIn Premium Subscription (${planTier || "Premium"})`,
        email_body_template: `Hello LinkedIn Support,\n\nI am requesting immediate cancellation of my ${planTier || "LinkedIn Premium"} subscription and disabling of auto-renewal. Please confirm that no further charges will be billed.\n\nThank you.`
      }
    };
  }

  // Default High-Trap SaaS (e.g., Adobe or generic URL)
  let hostname = "Audited Service";
  try {
    hostname = new URL(targetUrl).hostname.replace(/^www\./, "");
  } catch {
    hostname = "Audited Service";
  }

  const isAdobe = lower.includes("adobe.com");
  const serviceName = isAdobe ? "Adobe Creative Cloud" : hostname;

  return {
    service_name: serviceName,
    audited_urls: isAdobe
      ? [
          "https://www.adobe.com/legal/subscription-terms.html",
          "https://helpx.adobe.com/manage-account/using/cancel-subscription.html"
        ]
      : [targetUrl, `${targetUrl.replace(/\/$/, "")}/terms`, `${targetUrl.replace(/\/$/, "")}/pricing`],
    dark_pattern_score: 84,
    risk_level: "HIGH_TRAP",
    tldr_summary: [
      "Annual-paid-monthly plans carry a steep 50% early termination fee on the remaining contract balance.",
      "Auto-renewal activates automatically at standard retail rates after promotional first-year pricing expires.",
      "Cancellation after the 14-day window triggers retention offers and requires navigating multi-step support flows."
    ],
    billing_and_renewal_traps: {
      has_auto_renewal: true,
      trial_to_paid_trap: "Promotional introductory pricing jumps to full standard rate automatically upon renewal.",
      hidden_fees_or_price_hikes: "Early termination fee equal to 50% of remaining annual obligation if cancelled mid-term.",
      evidence_quote: "If you cancel after 14 days, your service will continue until the end of that month's billing period, and you will be charged an early termination fee of 50% of your remaining contract obligation."
    },
    refund_and_lockin: {
      is_refundable: true,
      refund_window_days: 14,
      lockin_period: "12-Month Annual Commitment (even when billed monthly)",
      evidence_quote: "Full refund available only if cancelled within 14 calendar days of initial purchase."
    },
    cancellation_friction: {
      difficulty: "HARD_EMAIL_OR_CHAT",
      notice_period_required: "Before renewal date (or 14 days for full refund)",
      steps_to_cancel: [
        "Sign in to your Account Management portal and open 'Plans'.",
        "Click 'Manage Plan' and select 'Cancel your plan'.",
        "Bypass multiple retention discount screens or contact live chat support to waive early termination fees."
      ]
    },
    escape_hatch: {
      support_email: isAdobe ? "customercare@adobe.com" : `support@${hostname}`,
      cancellation_url: isAdobe
        ? "https://account.adobe.com/plans"
        : `${targetUrl.replace(/\/$/, "")}/settings/billing`,
      email_subject: `Formal Cancellation & Auto-Renewal Opt-Out — ${serviceName} (${planTier || "Subscription"})`,
      email_body_template: `Hello ${serviceName} Support Team,\n\nI am writing to formally cancel my ${planTier || "subscription"} effective immediately and revoke authorization for any future automatic renewals.\n\nPlease confirm cancellation in writing and verify that no early termination or renewal charges will be applied.\n\nThank you.`
    }
  };
}

// Form Submit Handler
auditForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideError();

  const validUrl = validateHttpUrl(targetUrlInput.value);
  if (!validUrl) {
    showError("Please enter a valid HTTP/HTTPS URL (e.g., https://linear.app/pricing).");
    return;
  }

  const planTier = planTierInput.value.trim().slice(0, 50);

  if (activeController) {
    activeController.abort();
  }
  activeController = new AbortController();
  const timeoutId = setTimeout(() => activeController.abort(), REQUEST_TIMEOUT_MS);

  submitBtn.disabled = true;
  startLoadingStepper();

  try {
    let data;

    if (demoModeToggle.checked) {
      // Simulate realistic cloud latency in Demo Mock Mode
      await new Promise((resolve) => setTimeout(resolve, 1400));
      data = getMockAuditResponse(validUrl, planTier);
    } else {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_url: validUrl, plan_tier: planTier }),
        signal: activeController.signal
      });

      if (!response.ok) {
        let errDetail = `Cloud pipeline returned HTTP ${response.status}`;
        try {
          const errJson = await response.json();
          if (errJson && errJson.error) errDetail = errJson.error;
        } catch {}
        throw new Error(errDetail);
      }

      data = await response.json();
    }

    setStepState(step1El, "done");
    setStepState(step2El, "done");
    setStepState(step3El, "done");

    renderReport(data);
    loadingSection.classList.add("hidden");
    reportSection.classList.remove("hidden");
    reportSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    loadingSection.classList.add("hidden");
    if (err.name === "AbortError") {
      showError("Audit execution timed out after 45 seconds. Target website may be blocking automated web scrapers.");
    } else {
      showError(`Audit failed: ${err.message || "Unable to reach n8n Cloud webhook."}`);
    }
  } finally {
    clearTimeout(timeoutId);
    stopLoadingStepper();
    submitBtn.disabled = false;
  }
});

// Safe DOM Rendering
function renderReport(data) {
  const score = Math.max(0, Math.min(100, parseInt(data.dark_pattern_score, 10) || 0));
  const riskLevel =
    score <= 30 ? "SAFE" : score <= 65 ? "CAUTION" : "HIGH_TRAP";

  const theme = {
    SAFE: {
      stroke: "#10b981",
      badgeClass: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
      caption: "Low friction and transparent terms detected."
    },
    CAUTION: {
      stroke: "#f59e0b",
      badgeClass: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
      caption: "Moderate traps found—watch auto-renewal and refund limits."
    },
    HIGH_TRAP: {
      stroke: "#f43f5e",
      badgeClass: "bg-rose-500/15 text-rose-300 border border-rose-500/30",
      caption: "Severe dark patterns or hostile cancellation friction detected."
    }
  }[riskLevel];

  // Header
  document.getElementById("serviceNameHeading").textContent = data.service_name || "Audited Service";
  const headerBadge = document.getElementById("riskHeaderBadge");
  headerBadge.textContent = riskLevel;
  headerBadge.className = `px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${theme.badgeClass}`;

  // Audited Source Pills
  const sourcesContainer = document.getElementById("auditedSourcesContainer");
  sourcesContainer.innerHTML = "";
  const urls = Array.isArray(data.audited_urls) ? data.audited_urls : [];
  urls.forEach((rawUrl) => {
    const safeHref = validateHttpUrl(rawUrl);
    if (!safeHref) return;
    const link = document.createElement("a");
    link.href = safeHref;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className =
      "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-xs text-cyan-300 transition max-w-xs truncate";
    link.title = safeHref;
    link.textContent = safeHref.replace(/^https?:\/\//i, "");
    sourcesContainer.appendChild(link);
  });

  // Score Gauge
  const circumference = 2 * Math.PI * 50; // 314.16
  const offset = circumference - (score / 100) * circumference;
  const gaugeCircle = document.getElementById("scoreGaugeCircle");
  gaugeCircle.style.stroke = theme.stroke;
  gaugeCircle.style.strokeDashoffset = String(offset);

  document.getElementById("scoreValue").textContent = String(score);
  const riskPill = document.getElementById("riskLevelPill");
  riskPill.textContent = riskLevel;
  riskPill.className = `mt-4 px-4 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${theme.badgeClass}`;
  document.getElementById("riskScoreCaption").textContent = theme.caption;

  // TL;DR Summary
  const tldrList = document.getElementById("tldrList");
  tldrList.innerHTML = "";
  const bullets = Array.isArray(data.tldr_summary) ? data.tldr_summary : [];
  bullets.forEach((point) => {
    const li = document.createElement("li");
    li.className = "flex items-start gap-2.5 text-sm text-slate-200 bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5";
    const dot = document.createElement("span");
    dot.className = "w-2 h-2 rounded-full bg-cyan-400 mt-1.5 shrink-0";
    const text = document.createElement("span");
    text.textContent = point;
    li.appendChild(dot);
    li.appendChild(text);
    tldrList.appendChild(li);
  });

  // Billing & Renewal
  const billing = data.billing_and_renewal_traps || {};
  const autoRenewBadge = document.getElementById("autoRenewBadge");
  if (billing.has_auto_renewal) {
    autoRenewBadge.textContent = "Auto-Renew: YES";
    autoRenewBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30";
  } else {
    autoRenewBadge.textContent = "Auto-Renew: NO";
    autoRenewBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
  }
  document.getElementById("trialTrapText").textContent = billing.trial_to_paid_trap || "Not specified";
  document.getElementById("priceHikeText").textContent = billing.hidden_fees_or_price_hikes || "Not specified";
  document.getElementById("billingQuoteText").textContent = billing.evidence_quote || "No quote extracted.";

  // Refund & Lock-in
  const refund = data.refund_and_lockin || {};
  const refundableBadge = document.getElementById("refundableBadge");
  if (refund.is_refundable) {
    refundableBadge.textContent = "Refundable";
    refundableBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
  } else {
    refundableBadge.textContent = "Non-Refundable";
    refundableBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30";
  }
  document.getElementById("refundWindowText").textContent =
    typeof refund.refund_window_days === "number"
      ? refund.refund_window_days === 0
        ? "0 Days (No Refund)"
        : `${refund.refund_window_days} Days`
      : refund.is_refundable
      ? "Case-by-Case / No Fixed Days"
      : "No Refunds Offered";
  document.getElementById("lockinPeriodText").textContent = refund.lockin_period || "Not specified";
  document.getElementById("refundQuoteText").textContent = refund.evidence_quote || "No quote extracted.";

  // Cancellation Friction
  const cancel = data.cancellation_friction || {};
  const difficulty = cancel.difficulty || "MODERATE_SELF_SERVE";
  const diffBadge = document.getElementById("difficultyBadge");
  diffBadge.textContent = difficulty.replace(/_/g, " ");
  diffBadge.className =
    difficulty === "EASY_1_CLICK"
      ? "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
      : difficulty === "MODERATE_SELF_SERVE"
      ? "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30"
      : "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30";

  const rawNotice = (cancel.notice_period_required || "").trim();
  document.getElementById("noticePeriodText").textContent = !rawNotice
    ? "Not specified"
    : /^none$/i.test(rawNotice)
    ? "None (Cancel Anytime)"
    : rawNotice;
  const stepsList = document.getElementById("cancelStepsList");
  stepsList.innerHTML = "";
  const steps = Array.isArray(cancel.steps_to_cancel) ? cancel.steps_to_cancel : [];
  steps.forEach((step) => {
    const li = document.createElement("li");
    li.textContent = step;
    stepsList.appendChild(li);
  });

  // Escape Hatch
  const hatch = data.escape_hatch || {};
  const cancelLinkEl = document.getElementById("directCancelLink");
  const safeCancelUrl = hatch.cancellation_url ? validateHttpUrl(hatch.cancellation_url) : null;
  if (safeCancelUrl) {
    cancelLinkEl.href = safeCancelUrl;
    cancelLinkEl.classList.remove("hidden");
  } else {
    cancelLinkEl.classList.add("hidden");
  }

  const supportPillEl = document.getElementById("supportEmailPill");
  const supportEmailTextEl = document.getElementById("supportEmailText");
  currentSupportEmail = hatch.support_email || null;
  if (currentSupportEmail) {
    supportEmailTextEl.textContent = currentSupportEmail;
    supportPillEl.classList.remove("hidden");
  } else {
    supportPillEl.classList.add("hidden");
  }

  emailSubjectInput.value = hatch.email_subject || "Subscription Cancellation Request";
  emailBodyInput.value = hatch.email_body_template || "Please cancel my subscription immediately.";
  updateMailtoHref();

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function updateMailtoHref() {
  const recipient = currentSupportEmail ? encodeURIComponent(currentSupportEmail) : "";
  const subject = encodeURIComponent(emailSubjectInput.value || "");
  const body = encodeURIComponent(emailBodyInput.value || "");
  mailtoBtn.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
}

emailSubjectInput.addEventListener("input", updateMailtoHref);
emailBodyInput.addEventListener("input", updateMailtoHref);

// Copy Email Action + Toast
copyEmailBtn.addEventListener("click", async () => {
  const fullText = `Subject: ${emailSubjectInput.value}\n\n${emailBodyInput.value}`;
  try {
    await navigator.clipboard.writeText(fullText);
    showToast("Cancellation email copied!");
  } catch {
    emailBodyInput.select();
    document.execCommand("copy");
    showToast("Cancellation email copied!");
  }
});

let toastTimeout = null;
function showToast(message) {
  toastMessageEl.textContent = message;
  toastEl.classList.remove("hidden");
  toastEl.classList.add("flex");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.add("hidden");
    toastEl.classList.remove("flex");
  }, 2600);
}

init();
