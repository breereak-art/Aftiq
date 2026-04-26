export type LeadDecision = "CONTACT_NOW" | "NURTURE" | "SKIP";
export type ScoreBucket = "objection" | "trigger" | "fit" | "evidence" | "timing";

export interface LeadInput {
  company: string;
  contactName: string;
  contactEmail: string;
  title: string;
  website: string;
  lastContacted: string;
  oldStatus: string;
  lostReason: string;
  oldNotes: string;
  productContext: string;
}

export interface Signal {
  label: string;
  detail: string;
  bucket: ScoreBucket;
  points: number;
  sourceRef: string;
  freshness: string;
}

export interface ScoreBreakdown {
  objection: number;
  trigger: number;
  fit: number;
  evidence: number;
  timing: number;
}

export interface LeadAnalysis extends LeadInput {
  id: string;
  score: number;
  decision: LeadDecision;
  confidence: "High" | "Medium" | "Low";
  scoreBreakdown: ScoreBreakdown;
  signals: Signal[];
  topReasons: string[];
  whatChanged: string;
  whyNow: string;
  outreachAngle: string;
  emailDraft: string;
  crmNote: string;
  doNotSay: string[];
  riskFlags: string[];
  evidenceRefs: string[];
  scoreReasoning: string;
  seeded: boolean;
}

export const PRODUCT_NAME = "Aftiq";
export const PRODUCT_TAGLINE = "Stale pipeline triage";

const CAPS: ScoreBreakdown = {
  objection: 25,
  trigger: 25,
  fit: 20,
  evidence: 15,
  timing: 15,
};

const demoLeads: Array<LeadInput & { signals: Signal[] }> = [
  {
    company: "BrightBite Dental",
    contactName: "Maya Chen",
    contactEmail: "maya@brightbite.example",
    title: "Operations Director",
    website: "brightbite.example",
    lastContacted: "2024-10-11",
    oldStatus: "Closed lost",
    lostReason: "Too small and only one location",
    oldNotes: "Liked multi-location scheduling, but said they were not there yet.",
    productContext: "Scheduling and intake automation for dental groups",
    signals: [
      { label: "Now lists 4 clinics across 2 cities", detail: "The original size objection no longer holds.", bucket: "objection", points: 22, sourceRef: "Cached locations page snapshot", freshness: "12 days ago" },
      { label: "Hiring front desk and ops roles", detail: "Expansion is creating new coordination load.", bucket: "trigger", points: 18, sourceRef: "Cached careers page snapshot", freshness: "6 days ago" },
      { label: "Recent reviews mention scheduling friction", detail: "The pain point maps directly to the product.", bucket: "fit", points: 17, sourceRef: "Cached review summary", freshness: "9 days ago" },
      { label: "Three corroborating public signals", detail: "Multiple evidence sources line up cleanly.", bucket: "evidence", points: 14, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Lead last touched 196 days ago", detail: "Enough time has passed that a fresh re-approach feels natural.", bucket: "timing", points: 11, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "ParcelPilot Logistics",
    contactName: "Andre Wallace",
    contactEmail: "andre@parcelpilot.example",
    title: "VP Operations",
    website: "parcelpilot.example",
    lastContacted: "2024-08-02",
    oldStatus: "Closed lost",
    lostReason: "Budget freeze until next planning cycle",
    oldNotes: "Wanted dock scheduling and dispatch handoff automation.",
    productContext: "Workflow automation for distributed operations teams",
    signals: [
      { label: "Opened a new regional hub", detail: "The team is scaling despite the earlier budget freeze.", bucket: "objection", points: 19, sourceRef: "Cached announcement summary", freshness: "21 days ago" },
      { label: "Hiring dispatch coordinators", detail: "Operational volume appears to be increasing now.", bucket: "trigger", points: 16, sourceRef: "Cached job board snapshot", freshness: "5 days ago" },
      { label: "Their prior request matches the active expansion pain", detail: "The product context still fits tightly.", bucket: "fit", points: 16, sourceRef: "CRM notes", freshness: "Today" },
      { label: "Signal quality is solid", detail: "Two strong public signals plus CRM context.", bucket: "evidence", points: 12, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Long gap since last touch", detail: "The outreach window is respectful rather than pushy.", bucket: "timing", points: 10, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Northcove Health",
    contactName: "Elena Ortiz",
    contactEmail: "elena@northcove.example",
    title: "Growth Lead",
    website: "northcove.example",
    lastContacted: "2024-09-17",
    oldStatus: "Closed lost",
    lostReason: "Already using a competitor",
    oldNotes: "Their team wanted cleaner patient follow-up and intake reminders.",
    productContext: "Patient communications and intake workflows",
    signals: [
      { label: "New head of growth joined", detail: "Leadership change often reopens tooling decisions.", bucket: "objection", points: 14, sourceRef: "Cached team page snapshot", freshness: "11 days ago" },
      { label: "Published a new patient access initiative", detail: "The current strategic push aligns to the prior pitch.", bucket: "trigger", points: 18, sourceRef: "Cached newsroom summary", freshness: "18 days ago" },
      { label: "Original use case still maps directly", detail: "The prior demo pain points remain relevant.", bucket: "fit", points: 15, sourceRef: "CRM notes", freshness: "Today" },
      { label: "Evidence bundle includes strategy shift and leadership change", detail: "Strong intent signals now stack high enough for a confident revisit.", bucket: "evidence", points: 13, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Reasonable revisit timing", detail: "More than one quarter has passed since the loss.", bucket: "timing", points: 10, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Fjordline Legal",
    contactName: "Priya Menon",
    contactEmail: "priya@fjordline.example",
    title: "Practice Operations Manager",
    website: "fjordline.example",
    lastContacted: "2025-01-14",
    oldStatus: "Nurture",
    lostReason: "Bad timing during office move",
    oldNotes: "Asked us to circle back after the move settled.",
    productContext: "Document intake and client handoff automation",
    signals: [
      { label: "Office move is complete", detail: "The original timing objection may be gone.", bucket: "objection", points: 13, sourceRef: "Cached location update", freshness: "28 days ago" },
      { label: "Hiring intake coordinator", detail: "Suggests ongoing operational ramp-up.", bucket: "trigger", points: 12, sourceRef: "Cached careers page snapshot", freshness: "7 days ago" },
      { label: "Workflow fit is still decent", detail: "The product is relevant, but urgency is softer.", bucket: "fit", points: 12, sourceRef: "CRM notes", freshness: "Today" },
      { label: "Evidence is moderate", detail: "Enough to revisit, not enough to hard-sell.", bucket: "evidence", points: 9, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Recent enough to stay warm", detail: "A light-touch follow-up makes sense now.", bucket: "timing", points: 8, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Latchloop AI",
    contactName: "Jon Park",
    contactEmail: "jon@latchloop.example",
    title: "Founder",
    website: "latchloop.example",
    lastContacted: "2024-11-20",
    oldStatus: "Closed lost",
    lostReason: "No dedicated ops owner",
    oldNotes: "Founder interested, but nobody to run implementation.",
    productContext: "Customer onboarding workflow automation",
    signals: [
      { label: "First operations manager hired", detail: "The missing owner objection may now be resolved.", bucket: "objection", points: 16, sourceRef: "Cached team snapshot", freshness: "15 days ago" },
      { label: "Onboarding docs were recently updated", detail: "Shows active process work that the product could slot into.", bucket: "trigger", points: 10, sourceRef: "Cached docs diff summary", freshness: "13 days ago" },
      { label: "Use case fit is fair", detail: "The pain is credible, but scale is still modest.", bucket: "fit", points: 10, sourceRef: "CRM notes", freshness: "Today" },
      { label: "Evidence is mixed", detail: "There is one strong team signal but not much else.", bucket: "evidence", points: 8, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Timing is okay", detail: "Enough space since the prior conversation.", bucket: "timing", points: 8, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Harborfit Clinics",
    contactName: "Talia Brooks",
    contactEmail: "talia@harborfit.example",
    title: "Clinic Director",
    website: "harborfit.example",
    lastContacted: "2024-07-29",
    oldStatus: "Closed lost",
    lostReason: "No urgency",
    oldNotes: "Interested in reducing no-shows, but had bigger fires.",
    productContext: "Scheduling and follow-up automation",
    signals: [
      { label: "Fresh no-show complaints in reviews", detail: "The old non-urgent problem may be sharper now.", bucket: "objection", points: 11, sourceRef: "Cached review summary", freshness: "8 days ago" },
      { label: "Added weekend hours", detail: "Scheduling complexity is rising.", bucket: "trigger", points: 10, sourceRef: "Cached hours page snapshot", freshness: "10 days ago" },
      { label: "The product addresses the visible pain", detail: "There is a real fit, though not a giant motion.", bucket: "fit", points: 12, sourceRef: "CRM notes", freshness: "Today" },
      { label: "Evidence is decent", detail: "Two useful clues, neither of them decisive alone.", bucket: "evidence", points: 8, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Long untouched lead", detail: "Good for a gentle re-entry.", bucket: "timing", points: 9, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Verity Stack",
    contactName: "Lou Ramirez",
    contactEmail: "lou@veritystack.example",
    title: "RevOps Manager",
    website: "veritystack.example",
    lastContacted: "2025-02-05",
    oldStatus: "Closed lost",
    lostReason: "Missing a critical feature",
    oldNotes: "Needed approval routing before the team could move.",
    productContext: "Revenue workflow automation",
    signals: [
      { label: "Team revisited internal routing process", detail: "Pain is still present, but the feature gap may remain.", bucket: "objection", points: 6, sourceRef: "Cached changelog mention", freshness: "17 days ago" },
      { label: "New revops analyst hired", detail: "Someone may own the process now.", bucket: "trigger", points: 8, sourceRef: "Cached team page snapshot", freshness: "14 days ago" },
      { label: "Fit is still partial", detail: "We solve part of the workflow, not the entire need.", bucket: "fit", points: 8, sourceRef: "CRM notes", freshness: "Today" },
      { label: "Evidence is thin", detail: "Not enough proof that the blocker is gone.", bucket: "evidence", points: 6, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Timing is neutral", detail: "Could nurture, but not force a sales push.", bucket: "timing", points: 7, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Kiteforge Commerce",
    contactName: "Brianna Hale",
    contactEmail: "brianna@kiteforge.example",
    title: "CX Lead",
    website: "kiteforge.example",
    lastContacted: "2024-12-09",
    oldStatus: "Closed lost",
    lostReason: "Contract locked with current vendor",
    oldNotes: "Liked the workflow analytics, but renewal was too far away.",
    productContext: "Support workflow analytics",
    signals: [
      { label: "Renewal window is approaching", detail: "The timing blocker is changing, but nothing else has moved yet.", bucket: "objection", points: 9, sourceRef: "Cached procurement note", freshness: "Today" },
      { label: "Support hiring flattened", detail: "No obvious urgency spike.", bucket: "trigger", points: 6, sourceRef: "Cached careers page snapshot", freshness: "20 days ago" },
      { label: "Fit remains good", detail: "The product still solves a real need once the contract opens.", bucket: "fit", points: 12, sourceRef: "CRM notes", freshness: "Today" },
      { label: "Evidence is light", detail: "There is a reason to keep warm, not close hard.", bucket: "evidence", points: 6, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Timing suggests nurture", detail: "The window is near, but not fully open.", bucket: "timing", points: 9, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Stonepath Finance",
    contactName: "Jordan Ivers",
    contactEmail: "jordan@stonepath.example",
    title: "Finance Systems Lead",
    website: "stonepath.example",
    lastContacted: "2024-08-28",
    oldStatus: "Closed lost",
    lostReason: "Security review failed",
    oldNotes: "Needed controls we could not offer at the time.",
    productContext: "Workflow automation for finance approvals",
    signals: [
      { label: "Finance team grew", detail: "There may be more process complexity now.", bucket: "trigger", points: 7, sourceRef: "Cached team snapshot", freshness: "19 days ago" },
      { label: "Use case still exists", detail: "The problem has not disappeared.", bucket: "fit", points: 9, sourceRef: "CRM notes", freshness: "Today" },
      { label: "No proof the security blocker changed", detail: "The core objection appears intact.", bucket: "evidence", points: 3, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Timing alone is not enough", detail: "A revisit without proof could backfire.", bucket: "timing", points: 5, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Cinder Grove Studio",
    contactName: "Noah Velez",
    contactEmail: "noah@cindergrove.example",
    title: "Founder",
    website: "cindergrove.example",
    lastContacted: "2024-11-04",
    oldStatus: "Closed lost",
    lostReason: "Too early",
    oldNotes: "Interesting workflow, but they were still duct-taping the process.",
    productContext: "Project intake automation",
    signals: [
      { label: "Still very small", detail: "The company has not clearly crossed the earlier threshold.", bucket: "objection", points: 4, sourceRef: "Cached team snapshot", freshness: "16 days ago" },
      { label: "No major operating changes", detail: "There is no visible trigger event.", bucket: "evidence", points: 2, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Timing is neutral", detail: "Enough time passed, but with no new catalyst.", bucket: "timing", points: 5, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Marrow & Pine",
    contactName: "Shay Flores",
    contactEmail: "shay@marrowpine.example",
    title: "Operations Lead",
    website: "marrowpine.example",
    lastContacted: "2024-09-01",
    oldStatus: "Closed lost",
    lostReason: "No decision maker involved",
    oldNotes: "Champion liked the workflow, but economic buyer never surfaced.",
    productContext: "Retail back-office workflow automation",
    signals: [
      { label: "Champion left the company", detail: "The original path in is gone.", bucket: "objection", points: 1, sourceRef: "Cached team snapshot", freshness: "23 days ago" },
      { label: "No fresh leadership signal", detail: "There is nobody obvious to revive through yet.", bucket: "evidence", points: 2, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Timing offers no special advantage", detail: "This one is cleaner to skip for now.", bucket: "timing", points: 4, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
  {
    company: "Quarry Peak Mutual",
    contactName: "Dina Ross",
    contactEmail: "dina@quarrypeak.example",
    title: "Operations Program Manager",
    website: "quarrypeak.example",
    lastContacted: "2024-10-22",
    oldStatus: "Closed lost",
    lostReason: "Implementation looked too heavy",
    oldNotes: "Needed a very low-lift rollout, then went silent.",
    productContext: "Claims workflow automation",
    signals: [
      { label: "No operating change surfaced", detail: "The heavy implementation concern may still dominate.", bucket: "objection", points: 3, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Use case fit is decent", detail: "The problem exists, but the activation risk remains high.", bucket: "fit", points: 8, sourceRef: "CRM notes", freshness: "Today" },
      { label: "Evidence is minimal", detail: "Not enough new information to justify a restart.", bucket: "evidence", points: 2, sourceRef: "Demo evidence bundle", freshness: "Today" },
      { label: "Timing is okay but weak", detail: "Could stay in nurture at best.", bucket: "timing", points: 5, sourceRef: "CRM export", freshness: "Today" },
    ],
  },
];

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function parseCsvRow(row: string) {
  const cells: string[] = [];
  let cell = "";
  let insideQuotes = false;

  for (let index = 0; index < row.length; index += 1) {
    const char = row[index];
    const next = row[index + 1];

    if (char === '"' && insideQuotes && next === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (char === "," && !insideQuotes) {
      cells.push(cell.trim());
      cell = "";
      continue;
    }

    cell += char;
  }

  cells.push(cell.trim());
  return cells;
}

function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function safeValue(value: string | undefined, fallback: string) {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

function fallbackSignalsForLead(lead: LeadInput): Signal[] {
  const lowerReason = lead.lostReason.toLowerCase();
  const lowerNotes = lead.oldNotes.toLowerCase();
  const signals: Signal[] = [
    { label: "No cached public trigger attached", detail: "Without verified signals, the system stays conservative.", bucket: "evidence", points: 2, sourceRef: "Fallback logic", freshness: "Today" },
  ];

  if (lowerReason.includes("budget")) {
    signals.push({ label: "Budget objections age out over time", detail: "Worth keeping warm, but not enough for a hard reactivation.", bucket: "timing", points: 6, sourceRef: "Fallback logic", freshness: "Today" });
  }
  if (lowerReason.includes("too small") || lowerReason.includes("too early")) {
    signals.push({ label: "Scale blocker remains unproven", detail: "No evidence that the original threshold was crossed.", bucket: "objection", points: 3, sourceRef: "Fallback logic", freshness: "Today" });
  }
  if (lowerNotes.includes("follow up") || lowerNotes.includes("circle back")) {
    signals.push({ label: "Prior notes invited a revisit", detail: "There is mild permission to re-open the thread carefully.", bucket: "timing", points: 5, sourceRef: "Fallback logic", freshness: "Today" });
  }
  if (lead.productContext.trim()) {
    signals.push({ label: "Known product context from CRM notes", detail: "We still understand the original use case.", bucket: "fit", points: 8, sourceRef: "Fallback logic", freshness: "Today" });
  }

  return signals;
}

export const demoCsv = [
  "company,contact_name,contact_email,title,website,last_contacted,old_status,lost_reason,old_notes,product_context",
  ...demoLeads.map((lead) =>
    [lead.company, lead.contactName, lead.contactEmail, lead.title, lead.website, lead.lastContacted, lead.oldStatus, lead.lostReason, lead.oldNotes, lead.productContext]
      .map((value) => `"${value.replace(/"/g, '""')}"`)
      .join(",")
  ),
].join("\n");

export function parseLeadCsv(csvText: string): LeadInput[] {
  const rows = csvText
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean);

  if (rows.length < 2) {
    return [];
  }

  const headers = parseCsvRow(rows[0]).map(normalizeHeader);

  return rows.slice(1).map((row) => {
    const values = parseCsvRow(row);
    const valueAt = (keys: string[], fallback = "") => {
      const headerIndex = headers.findIndex((header) => keys.includes(header));
      return headerIndex >= 0 ? safeValue(values[headerIndex], fallback) : fallback;
    };

    return {
      company: valueAt(["company"], "Unknown company"),
      contactName: valueAt(["contactname", "contact"], "Unknown contact"),
      contactEmail: valueAt(["contactemail", "email"], "unknown@example.com"),
      title: valueAt(["title"], "Unknown title"),
      website: valueAt(["website"], "unknown.example"),
      lastContacted: valueAt(["lastcontacted", "lasttouch"], "2025-01-01"),
      oldStatus: valueAt(["oldstatus", "status"], "Stale"),
      lostReason: valueAt(["lostreason", "reason"], "Unknown"),
      oldNotes: valueAt(["oldnotes", "notes"], ""),
      productContext: valueAt(["productcontext", "product"], ""),
    };
  });
}

const demoSignalMap = new Map(demoLeads.map((lead) => [slugify(lead.company), lead.signals]));

function clampBucketScore(signals: Signal[], bucket: ScoreBucket) {
  const total = signals
    .filter((signal) => signal.bucket === bucket)
    .reduce((sum, signal) => sum + signal.points, 0);
  return Math.min(total, CAPS[bucket]);
}

function determineDecision(score: number, breakdown: ScoreBreakdown): LeadDecision {
  if (score >= 70 && breakdown.objection >= 10 && breakdown.evidence >= 9) {
    return "CONTACT_NOW";
  }
  if (score >= 44) {
    return "NURTURE";
  }
  return "SKIP";
}

function determineConfidence(score: number, breakdown: ScoreBreakdown): LeadAnalysis["confidence"] {
  if (score >= 74 && breakdown.evidence >= 10) {
    return "High";
  }
  if (score >= 48) {
    return "Medium";
  }
  return "Low";
}

function topReasonLabels(signals: Signal[]) {
  return [...signals]
    .sort((left, right) => right.points - left.points)
    .slice(0, 3)
    .map((signal) => signal.label);
}

function buildWhatChanged(lead: LeadInput, signals: Signal[]) {
  const topSignals = topReasonLabels(signals);
  const opening = topSignals[0]
    ? `${lead.company} no longer looks like the same account that originally stalled.`
    : `${lead.company} has only limited visible movement since the last touch.`;

  if (topSignals.length === 0) {
    return `${opening} No verified trigger event is attached yet.`;
  }

  return `${opening} The biggest changes are ${topSignals.join(", ").toLowerCase()}.`;
}

function buildWhyNow(lead: LeadInput, score: number, decision: LeadDecision, signals: Signal[]) {
  const trigger = signals.find((signal) => signal.bucket === "trigger")?.label;
  const objection = signals.find((signal) => signal.bucket === "objection")?.label;

  if (decision === "CONTACT_NOW") {
    return `The prior blocker was "${lead.lostReason.toLowerCase()}," and that looks weaker now because ${objection?.toLowerCase() ?? "the account has materially changed"}. ${trigger ? `There is also a fresh signal: ${trigger.toLowerCase()}.` : ""}`.trim();
  }
  if (decision === "NURTURE") {
    return `There is enough movement to keep the account warm, but not enough proof to force a sales push. Current score: ${score}/100.`;
  }
  return `The original blocker still looks mostly intact. Without a sharper public trigger, a revival attempt would feel speculative.`;
}

function buildOutreachAngle(lead: LeadInput, decision: LeadDecision, signals: Signal[]) {
  const fit = signals.find((signal) => signal.bucket === "fit")?.label;

  if (decision === "CONTACT_NOW") {
    return `Re-open the thread around the original pain, framed by what changed since the last conversation. Lead with a specific operational observation, then connect it to ${lead.productContext.toLowerCase()}. ${fit ? `Anchor the angle in ${fit.toLowerCase()}.` : ""}`.trim();
  }
  if (decision === "NURTURE") {
    return `Use a soft-touch check-in that acknowledges the old context and offers a brief update, not a hard close attempt.`;
  }
  return `Do not outreach yet. Wait for a stronger catalyst or a new decision-maker signal.`;
}

function buildEmailDraft(lead: LeadInput, decision: LeadDecision, signals: Signal[]) {
  const firstName = lead.contactName.split(" ")[0] || lead.contactName;
  const topSignal = topReasonLabels(signals)[0]?.toLowerCase();

  if (decision === "SKIP") {
    return `No outreach draft generated. ${lead.company} stays out of queue until a stronger verified trigger appears.`;
  }

  if (decision === "NURTURE") {
    return `Hi ${firstName},\n\nWanted to keep this brief. We last spoke when ${lead.lostReason.toLowerCase()}. I am seeing some movement, but not enough to force a hard restart, so this is best treated as a light nurture touch.\n\nIf priorities have shifted since we last talked, happy to share a short update.\n\nBest,\n${PRODUCT_NAME}`;
  }

  return `Hi ${firstName},\n\nWe last spoke when ${lead.lostReason.toLowerCase()}, so I stayed out of your inbox. I took another look and noticed ${topSignal ?? "a few concrete changes on the account"}, which makes me think the workflow we discussed may be worth revisiting.\n\nIf it helps, I can send over a tight view of where ${lead.productContext.toLowerCase()} would remove the most friction right now.\n\nBest,\n${PRODUCT_NAME}`;
}

function buildCrmNote(lead: LeadInput, decision: LeadDecision, score: number, signals: Signal[]) {
  const reason = topReasonLabels(signals).join("; ");
  return `${decision} (${score}/100). Old blocker: ${lead.lostReason}. New read: ${reason || "No meaningful change detected"}.`;
}

function buildDoNotSay(lead: LeadInput, decision: LeadDecision, signals: Signal[]) {
  const warnings = [
    "Do not mention internal scoring or that the lead was in a stale bucket.",
    "Do not overstate certainty beyond the evidence.",
  ];

  if (signals.some((signal) => signal.label.toLowerCase().includes("review"))) {
    warnings.push("Do not quote negative reviews directly back to the prospect.");
  }
  if (decision !== "CONTACT_NOW") {
    warnings.push("Do not use urgency language when the system only recommends nurture or skip.");
  }
  if (lead.lostReason.toLowerCase().includes("security")) {
    warnings.push("Do not imply the security blocker is solved unless product proof exists.");
  }

  return warnings;
}

function buildRiskFlags(lead: LeadInput, decision: LeadDecision, signals: Signal[]) {
  const flags: string[] = [];

  if (!signals.some((signal) => signal.bucket === "trigger")) {
    flags.push("No strong new trigger event cached.");
  }
  if (decision === "NURTURE") {
    flags.push("Useful account, but the original objection is only partially reversed.");
  }
  if (decision === "SKIP") {
    flags.push("Outreach would likely rely on guesswork rather than verified change.");
  }
  if (lead.lostReason.toLowerCase().includes("competitor")) {
    flags.push("Avoid direct competitor mudslinging without sourced proof.");
  }

  return flags;
}

export function analyzeLeads(leads: LeadInput[]): LeadAnalysis[] {
  return leads
    .map((lead, index) => {
      const seededSignals = demoSignalMap.get(slugify(lead.company));
      const signals = seededSignals ?? fallbackSignalsForLead(lead);
      const scoreBreakdown: ScoreBreakdown = {
        objection: clampBucketScore(signals, "objection"),
        trigger: clampBucketScore(signals, "trigger"),
        fit: clampBucketScore(signals, "fit"),
        evidence: clampBucketScore(signals, "evidence"),
        timing: clampBucketScore(signals, "timing"),
      };
      const score = scoreBreakdown.objection + scoreBreakdown.trigger + scoreBreakdown.fit + scoreBreakdown.evidence + scoreBreakdown.timing;
      const decision = determineDecision(score, scoreBreakdown);
      const confidence = determineConfidence(score, scoreBreakdown);
      const topReasons = topReasonLabels(signals);

      return {
        ...lead,
        id: `${slugify(lead.company)}-${index}`,
        score,
        decision,
        confidence,
        scoreBreakdown,
        signals,
        topReasons,
        whatChanged: buildWhatChanged(lead, signals),
        whyNow: buildWhyNow(lead, score, decision, signals),
        outreachAngle: buildOutreachAngle(lead, decision, signals),
        emailDraft: buildEmailDraft(lead, decision, signals),
        crmNote: buildCrmNote(lead, decision, score, signals),
        doNotSay: buildDoNotSay(lead, decision, signals),
        riskFlags: buildRiskFlags(lead, decision, signals),
        evidenceRefs: [...new Set(signals.map((signal) => `${signal.sourceRef} (${signal.freshness})`))],
        scoreReasoning: `Old objection reversal ${scoreBreakdown.objection}/25, trigger strength ${scoreBreakdown.trigger}/25, fit ${scoreBreakdown.fit}/20, evidence ${scoreBreakdown.evidence}/15, timing ${scoreBreakdown.timing}/15.`,
        seeded: Boolean(seededSignals),
      };
    })
    .sort((left, right) => right.score - left.score);
}

export const seededLeadCount = demoLeads.length;
