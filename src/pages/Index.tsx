import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Bot, FileSpreadsheet, KeyRound, LoaderCircle, RefreshCw, ScanSearch, Sparkles, Upload, WandSparkles } from "lucide-react";
import {
  PRODUCT_NAME,
  PRODUCT_TAGLINE,
  analyzeLeads,
  demoCsv,
  parseLeadCsv,
  seededLeadCount,
  type LeadAnalysis,
} from "@/data/revival";

const PROCESS_STEPS = [
  "Parsing stale CRM export",
  "Matching cached trigger signals",
  "Scoring objection reversal",
  "Drafting revival dossier",
];

const scoreBuckets: Array<{ key: keyof LeadAnalysis["scoreBreakdown"]; label: string; cap: number }> = [
  { key: "objection", label: "Objection reversal", cap: 25 },
  { key: "trigger", label: "Trigger strength", cap: 25 },
  { key: "fit", label: "Product fit", cap: 20 },
  { key: "evidence", label: "Evidence quality", cap: 15 },
  { key: "timing", label: "Timing", cap: 15 },
];

const decisionTone = {
  CONTACT_NOW: "bg-[hsl(var(--success)/0.16)] text-[hsl(var(--success))] border-[hsl(var(--success)/0.35)]",
  NURTURE: "bg-[hsl(var(--warning)/0.18)] text-[hsl(var(--warning))] border-[hsl(var(--warning)/0.35)]",
  SKIP: "bg-[hsl(var(--destructive)/0.16)] text-[hsl(var(--destructive))] border-[hsl(var(--destructive)/0.35)]",
} as const;

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))]";

type DossierPatch = Pick<
  LeadAnalysis,
  "whatChanged" | "whyNow" | "outreachAngle" | "emailDraft" | "crmNote" | "doNotSay" | "riskFlags"
> & {
  model?: string;
};

const TOKENROUTER_KEY_STORAGE = "aftiq.tokenrouter.key";
const TOKENROUTER_MODEL_STORAGE = "aftiq.tokenrouter.model";
const TOKENROUTER_BASE_URL_STORAGE = "aftiq.tokenrouter.baseUrl";
const DEFAULT_TOKENROUTER_MODEL = "anthropic/claude-opus-4.7";
const DEFAULT_TOKENROUTER_BASE_URL = "https://api.tokenrouter.com/v1";
const FALLBACK_TOKENROUTER_MODELS = [
  "anthropic/claude-opus-4.7",
  "anthropic/claude-sonnet-4.5",
  "anthropic/claude-opus-4.6",
];
const ENV_TOKENROUTER_KEY = (import.meta.env.VITE_TOKENROUTER_API_KEY as string | undefined)?.trim() ?? "";
const ENV_TOKENROUTER_MODEL =
  (import.meta.env.VITE_TOKENROUTER_MODEL as string | undefined)?.trim() || DEFAULT_TOKENROUTER_MODEL;
const ENV_TOKENROUTER_BASE_URL =
  (import.meta.env.VITE_TOKENROUTER_BASE_URL as string | undefined)?.trim() || DEFAULT_TOKENROUTER_BASE_URL;

function tryParsePatch(rawText: string): DossierPatch | null {
  const trimmed = rawText.trim();
  const candidates = [trimmed];
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);

  if (fencedMatch?.[1]) {
    candidates.push(fencedMatch[1].trim());
  }

  const objectStart = trimmed.indexOf("{");
  const objectEnd = trimmed.lastIndexOf("}");
  if (objectStart >= 0 && objectEnd > objectStart) {
    candidates.push(trimmed.slice(objectStart, objectEnd + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as Partial<DossierPatch>;
      if (
        typeof parsed.whatChanged === "string" &&
        typeof parsed.whyNow === "string" &&
        typeof parsed.outreachAngle === "string" &&
        typeof parsed.emailDraft === "string" &&
        typeof parsed.crmNote === "string" &&
        Array.isArray(parsed.doNotSay) &&
        Array.isArray(parsed.riskFlags)
      ) {
        return {
          whatChanged: parsed.whatChanged,
          whyNow: parsed.whyNow,
          outreachAngle: parsed.outreachAngle,
          emailDraft: parsed.emailDraft,
          crmNote: parsed.crmNote,
          doNotSay: parsed.doNotSay.map(String),
          riskFlags: parsed.riskFlags.map(String),
          model: typeof parsed.model === "string" ? parsed.model : undefined,
        };
      }
    } catch {
      // Keep trying other candidate slices.
    }
  }

  return null;
}

async function readErrorBody(response: Response) {
  try {
    return (await response.text()).trim();
  } catch {
    return "";
  }
}

const Index = () => {
  const [csvText, setCsvText] = useState(demoCsv);
  const [results, setResults] = useState<LeadAnalysis[]>([]);
  const [status, setStatus] = useState<"idle" | "processing" | "complete">("idle");
  const [stageIndex, setStageIndex] = useState(-1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [tokenRouterKey, setTokenRouterKey] = useState(ENV_TOKENROUTER_KEY);
  const [tokenRouterModel, setTokenRouterModel] = useState(ENV_TOKENROUTER_MODEL);
  const [tokenRouterBaseUrl, setTokenRouterBaseUrl] = useState(ENV_TOKENROUTER_BASE_URL);
  const [aiPatches, setAiPatches] = useState<Record<string, DossierPatch>>({});
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);
  const [aiError, setAiError] = useState("");
  const timeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!selectedId && results[0]) {
      setSelectedId(results[0].id);
    }
  }, [results, selectedId]);

  useEffect(() => () => {
    timeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
  }, []);

  useEffect(() => {
    const storedKey = window.localStorage.getItem(TOKENROUTER_KEY_STORAGE);
    const storedModel = window.localStorage.getItem(TOKENROUTER_MODEL_STORAGE);
    const storedBaseUrl = window.localStorage.getItem(TOKENROUTER_BASE_URL_STORAGE);

    if (storedKey) {
      setTokenRouterKey(storedKey);
    } else if (ENV_TOKENROUTER_KEY) {
      setTokenRouterKey(ENV_TOKENROUTER_KEY);
    }
    if (storedModel) {
      setTokenRouterModel(storedModel);
    } else if (ENV_TOKENROUTER_MODEL) {
      setTokenRouterModel(ENV_TOKENROUTER_MODEL);
    }
    if (storedBaseUrl) {
      setTokenRouterBaseUrl(storedBaseUrl);
    } else if (ENV_TOKENROUTER_BASE_URL) {
      setTokenRouterBaseUrl(ENV_TOKENROUTER_BASE_URL);
    }
  }, []);

  useEffect(() => {
    if (tokenRouterKey.trim()) {
      window.localStorage.setItem(TOKENROUTER_KEY_STORAGE, tokenRouterKey.trim());
    } else {
      window.localStorage.removeItem(TOKENROUTER_KEY_STORAGE);
    }
  }, [tokenRouterKey]);

  useEffect(() => {
    const trimmed = tokenRouterModel.trim();
    if (trimmed) {
      window.localStorage.setItem(TOKENROUTER_MODEL_STORAGE, trimmed);
    }
  }, [tokenRouterModel]);

  useEffect(() => {
    const trimmed = tokenRouterBaseUrl.trim();
    if (trimmed) {
      window.localStorage.setItem(TOKENROUTER_BASE_URL_STORAGE, trimmed);
    }
  }, [tokenRouterBaseUrl]);

  const summary = useMemo(() => {
    return results.reduce(
      (acc, lead) => {
        acc.total += 1;
        acc[lead.decision] += 1;
        return acc;
      },
      { total: 0, CONTACT_NOW: 0, NURTURE: 0, SKIP: 0 }
    );
  }, [results]);

  const selectedLeadBase = results.find((lead) => lead.id === selectedId) ?? results[0];
  const selectedLead = selectedLeadBase
    ? {
        ...selectedLeadBase,
        ...(aiPatches[selectedLeadBase.id] ?? {}),
      }
    : undefined;

  const startRun = (nextCsv: string) => {
    timeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    timeoutsRef.current = [];

    const parsed = parseLeadCsv(nextCsv);
    if (parsed.length === 0) {
      setError("Need at least one CSV row under the header.");
      return;
    }

    setError("");
    setAiError("");
    setStatus("processing");
    setStageIndex(0);

    PROCESS_STEPS.forEach((_, index) => {
      const timeoutId = window.setTimeout(() => {
        setStageIndex(index);

        if (index === PROCESS_STEPS.length - 1) {
          const analyzed = analyzeLeads(parsed);
          setResults(analyzed);
          setSelectedId(analyzed[0]?.id ?? null);
          setStatus("complete");
        }
      }, (index + 1) * 850);

      timeoutsRef.current.push(timeoutId);
    });
  };

  const handleLoadDemo = () => {
    setCsvText(demoCsv);
    startRun(demoCsv);
  };

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    setCsvText(text);
    startRun(text);
    event.target.value = "";
  };

  const handleRegenerateDossier = async () => {
    if (!selectedLeadBase) return;

    if (!tokenRouterKey.trim()) {
      setAiError("Add a TokenRouter API key first.");
      return;
    }

    setAiError("");
    setAiLoadingId(selectedLeadBase.id);

    const requestBody = {
      temperature: 0.35,
      messages: [
        {
          role: "system",
          content:
            "You are writing a B2B sales revival dossier. Keep the score and decision fixed. Never invent evidence. Respond with JSON only using keys whatChanged, whyNow, outreachAngle, emailDraft, crmNote, doNotSay, riskFlags, model.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              app: PRODUCT_NAME,
              instruction:
                "Rewrite the dossier fields so they sound crisp, senior, and credible. Preserve the deterministic verdict and evidence. If the lead is SKIP, do not generate an outreach email; return a short internal note instead.",
              lead: {
                company: selectedLeadBase.company,
                contactName: selectedLeadBase.contactName,
                contactEmail: selectedLeadBase.contactEmail,
                title: selectedLeadBase.title,
                website: selectedLeadBase.website,
                lastContacted: selectedLeadBase.lastContacted,
                oldStatus: selectedLeadBase.oldStatus,
                lostReason: selectedLeadBase.lostReason,
                oldNotes: selectedLeadBase.oldNotes,
                productContext: selectedLeadBase.productContext,
              },
              verdict: {
                decision: selectedLeadBase.decision,
                score: selectedLeadBase.score,
                confidence: selectedLeadBase.confidence,
                scoreBreakdown: selectedLeadBase.scoreBreakdown,
                scoreReasoning: selectedLeadBase.scoreReasoning,
              },
              signals: selectedLeadBase.signals.map((signal) => ({
                label: signal.label,
                detail: signal.detail,
                bucket: signal.bucket,
                points: signal.points,
                sourceRef: signal.sourceRef,
                freshness: signal.freshness,
              })),
              evidenceRefs: selectedLeadBase.evidenceRefs,
              currentCopy: {
                whatChanged: selectedLeadBase.whatChanged,
                whyNow: selectedLeadBase.whyNow,
                outreachAngle: selectedLeadBase.outreachAngle,
                emailDraft: selectedLeadBase.emailDraft,
                crmNote: selectedLeadBase.crmNote,
                doNotSay: selectedLeadBase.doNotSay,
                riskFlags: selectedLeadBase.riskFlags,
              },
            },
            null,
            2
          ),
        },
      ],
    };
    const requestedModel = tokenRouterModel.trim() || DEFAULT_TOKENROUTER_MODEL;
    const modelCandidates = [
      requestedModel,
      ...FALLBACK_TOKENROUTER_MODELS.filter((model) => model !== requestedModel),
    ];

    try {
      const baseUrl = tokenRouterBaseUrl.replace(/\/$/, "");
      let lastError = "TokenRouter request failed.";

      for (const model of modelCandidates) {
        const response = await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenRouterKey.trim()}`,
          },
          body: JSON.stringify({
            ...requestBody,
            model,
          }),
        });

        if (!response.ok) {
          const detail = await readErrorBody(response);
          lastError = detail || `TokenRouter request failed with ${response.status}`;

          if (response.status === 503) {
            continue;
          }

          throw new Error(lastError);
        }

        const data = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
          model?: string;
        };
        const rawText = data.choices?.[0]?.message?.content;

        if (!rawText) {
          lastError = "TokenRouter returned no message content.";
          continue;
        }

        const parsedPatch = tryParsePatch(rawText);

        if (!parsedPatch) {
          lastError = "Could not parse JSON dossier from TokenRouter response.";
          continue;
        }

        setAiPatches((current) => ({
          ...current,
          [selectedLeadBase.id]: {
            ...parsedPatch,
            model: parsedPatch.model ?? data.model ?? model,
          },
        }));
        setAiError("");
        return;
      }

      throw new Error(lastError);
    } catch (requestError) {
      setAiError(requestError instanceof Error ? requestError.message : "Unknown TokenRouter error.");
    } finally {
      setAiLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Hackathon agent</p>
                  <h1 className="text-2xl font-semibold">{PRODUCT_NAME}</h1>
                </div>
              </div>
              <p className="max-w-3xl text-sm text-muted-foreground">
                {PRODUCT_TAGLINE}. Deterministic lead scoring picks the verdict; the language layer turns it into a dossier, CRM note, and outreach draft.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md border border-border bg-secondary px-3 py-2 text-secondary-foreground">
                Seeded evidence coverage: {seededLeadCount} demo leads
              </span>
              <span className="rounded-md border border-border bg-secondary px-3 py-2 text-secondary-foreground">
                Live mode: cached for demo reliability
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-md border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold">Batch input</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Paste a stale CRM export or load the demo batch. Expected headers: company, contact, website, last contacted, lost reason, notes.
                </p>
              </div>
              <FileSpreadsheet className="h-5 w-5 text-muted-foreground" />
            </div>

            <textarea
              value={csvText}
              onChange={(event) => setCsvText(event.target.value)}
              className="mt-4 h-64 w-full rounded-md border border-border bg-background px-3 py-3 font-mono text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[hsl(var(--ring))]"
              spellCheck={false}
            />

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => startRun(csvText)}
                className={`${buttonBase} bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-95`}
              >
                {status === "processing" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
                Run batch
              </button>

              <button
                type="button"
                onClick={handleLoadDemo}
                className={`${buttonBase} border border-border bg-secondary text-secondary-foreground hover:bg-accent`}
              >
                <ScanSearch className="h-4 w-4" />
                Load demo batch
              </button>

              <label className={`${buttonBase} cursor-pointer border border-border bg-secondary text-secondary-foreground hover:bg-accent`}>
                <Upload className="h-4 w-4" />
                Upload CSV
                <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>

            {error ? <p className="mt-3 text-sm text-[hsl(var(--destructive))]">{error}</p> : null}
          </div>

          <div className="rounded-md border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold">Agent trace</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  The system decides on structure first. Language polish happens only after the verdict is locked.
                </p>
              </div>
              <Bot className="h-5 w-5 text-muted-foreground" />
            </div>

            <div className="mt-4 space-y-3">
              {PROCESS_STEPS.map((step, index) => {
                const active = index === stageIndex;
                const done = status === "complete" ? true : index < stageIndex;

                return (
                  <div
                    key={step}
                    className={`flex items-center gap-3 rounded-md border px-3 py-3 ${
                      done
                        ? "border-[hsl(var(--primary)/0.35)] bg-[hsl(var(--primary)/0.08)]"
                        : active
                          ? "border-[hsl(var(--warning)/0.35)] bg-[hsl(var(--warning)/0.12)]"
                          : "border-border bg-background"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-md ${
                        done
                          ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                          : active
                            ? "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]"
                            : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {active && status === "processing" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <span className="text-xs font-semibold">{index + 1}</span>}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{step}</p>
                      <p className="text-xs text-muted-foreground">
                        {index === 0 && "CSV parsing and normalization."}
                        {index === 1 && "Attach seeded public signals or conservative fallbacks."}
                        {index === 2 && "Objection reversal, trigger, fit, evidence, and timing."}
                        {index === 3 && "Generate dossier copy from structured facts only."}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
              <div className="rounded-md border border-border bg-background px-3 py-3">
                <p className="text-xs text-muted-foreground">Contact now</p>
                <p className="mt-1 text-2xl font-semibold text-[hsl(var(--success))]">{status === "idle" ? "-" : summary.CONTACT_NOW}</p>
              </div>
              <div className="rounded-md border border-border bg-background px-3 py-3">
                <p className="text-xs text-muted-foreground">Nurture</p>
                <p className="mt-1 text-2xl font-semibold text-[hsl(var(--warning))]">{status === "idle" ? "-" : summary.NURTURE}</p>
              </div>
              <div className="rounded-md border border-border bg-background px-3 py-3">
                <p className="text-xs text-muted-foreground">Skip</p>
                <p className="mt-1 text-2xl font-semibold text-[hsl(var(--destructive))]">{status === "idle" ? "-" : summary.SKIP}</p>
              </div>
              <div className="rounded-md border border-border bg-background px-3 py-3">
                <p className="text-xs text-muted-foreground">Total leads</p>
                <p className="mt-1 text-2xl font-semibold">{status === "idle" ? "-" : summary.total}</p>
              </div>
            </div>

            <div className="mt-4 rounded-md border border-border bg-background p-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Live AI overlay</p>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Optional TokenRouter call for the selected lead only. Verdict stays deterministic; AI only rewrites dossier copy.
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-[1.1fr_0.8fr]">
                <input
                  type="password"
                  value={tokenRouterKey}
                  onChange={(event) => setTokenRouterKey(event.target.value)}
                  placeholder="TokenRouter API key"
                  className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[hsl(var(--ring))]"
                />
                <input
                  type="text"
                  value={tokenRouterModel}
                  onChange={(event) => setTokenRouterModel(event.target.value)}
                  placeholder={DEFAULT_TOKENROUTER_MODEL}
                  className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[hsl(var(--ring))]"
                />
              </div>
              <input
                type="text"
                value={tokenRouterBaseUrl}
                onChange={(event) => setTokenRouterBaseUrl(event.target.value)}
                placeholder={DEFAULT_TOKENROUTER_BASE_URL}
                className="mt-3 w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[hsl(var(--ring))]"
              />
              <p className="mt-2 text-[11px] text-muted-foreground">
                Known-good hackathon path: `{DEFAULT_TOKENROUTER_BASE_URL}/chat/completions` with model `{DEFAULT_TOKENROUTER_MODEL}`.
              </p>
              {aiError ? <p className="mt-3 text-xs text-[hsl(var(--destructive))]">{aiError}</p> : null}
            </div>
          </div>
        </section>

        <section className="rounded-md border border-border bg-card p-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold">Revival queue</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Rejection is part of the product. The best demo moment is the system saying no for a real reason.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">Sorted by score desc</p>
          </div>

          {status === "idle" ? (
            <div className="mt-4 rounded-md border border-dashed border-border bg-background px-4 py-10 text-center">
              <p className="text-sm font-medium">No leads scored yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Run the batch to populate the revival queue and dossier view.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {results.map((lead) => (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => setSelectedId(lead.id)}
                  className={`grid w-full gap-3 rounded-md border px-4 py-4 text-left transition-colors md:grid-cols-[1.4fr_0.8fr_1.8fr] ${
                    selectedLead?.id === lead.id ? "border-[hsl(var(--primary)/0.55)] bg-[hsl(var(--primary)/0.08)]" : "border-border bg-background hover:bg-accent/60"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{lead.company}</p>
                      <span className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${decisionTone[lead.decision]}`}>{lead.decision.replace("_", " ")}</span>
                      {lead.seeded ? (
                        <span className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground">Cached evidence</span>
                      ) : (
                        <span className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground">Fallback logic</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {lead.contactName} · {lead.title}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">{lead.oldStatus} · Lost reason: {lead.lostReason}</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Revival score</p>
                    <p className="mt-1 text-3xl font-semibold">{lead.score}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{lead.confidence} confidence</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Why this lead</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {lead.topReasons.map((reason) => (
                        <span key={reason} className="rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground">
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {selectedLead ? (
          <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-md border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold">Score breakdown</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedLead.scoreReasoning}</p>
                </div>
                <span className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${decisionTone[selectedLead.decision]}`}>
                  {selectedLead.decision.replace("_", " ")}
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {scoreBuckets.map((bucket) => {
                  const value = selectedLead.scoreBreakdown[bucket.key];
                  const width = `${(value / bucket.cap) * 100}%`;

                  return (
                    <div key={bucket.key}>
                      <div className="flex items-center justify-between text-sm">
                        <span>{bucket.label}</span>
                        <span className="font-mono text-muted-foreground">
                          {value}/{bucket.cap}
                        </span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-secondary">
                        <div className="h-2 rounded-full bg-[hsl(var(--primary))]" style={{ width }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <h3 className="text-sm font-semibold">Evidence refs</h3>
                <div className="mt-3 space-y-2">
                  {selectedLead.evidenceRefs.map((ref) => (
                    <div key={ref} className="rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
                      {ref}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-md border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold">Lead dossier</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedLead.company} · {selectedLead.contactName} · {selectedLead.contactEmail}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {aiPatches[selectedLead.id]?.model ? (
                    <span className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground">
                      AI refreshed · {aiPatches[selectedLead.id]?.model}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleRegenerateDossier}
                    disabled={aiLoadingId === selectedLead.id}
                    className={`${buttonBase} border border-border bg-secondary px-2.5 py-1.5 text-xs text-secondary-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-70`}
                  >
                    {aiLoadingId === selectedLead.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                    Regenerate with AI
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <div className="rounded-md border border-border bg-background px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">What changed</p>
                  <p className="mt-2 text-sm leading-6">{selectedLead.whatChanged}</p>
                </div>

                <div className="rounded-md border border-border bg-background px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Why now</p>
                  <p className="mt-2 text-sm leading-6">{selectedLead.whyNow}</p>
                </div>

                <div className="rounded-md border border-border bg-background px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Outreach angle</p>
                  <p className="mt-2 text-sm leading-6">{selectedLead.outreachAngle}</p>
                </div>

                <div className="rounded-md border border-border bg-background px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Email draft</p>
                  <pre className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">{selectedLead.emailDraft}</pre>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-md border border-border bg-background px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">CRM note</p>
                    <p className="mt-2 text-sm leading-6">{selectedLead.crmNote}</p>
                  </div>
                  <div className="rounded-md border border-border bg-background px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Do not say</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedLead.doNotSay.map((item) => (
                        <span key={item} className="rounded-md bg-secondary px-2 py-1 text-xs leading-5 text-secondary-foreground">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-md border border-border bg-background px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Risk flags</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedLead.riskFlags.length > 0 ? (
                      selectedLead.riskFlags.map((flag) => (
                        <span key={flag} className="rounded-md bg-[hsl(var(--destructive)/0.14)] px-2 py-1 text-xs leading-5 text-[hsl(var(--destructive))]">
                          {flag}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-md bg-[hsl(var(--success)/0.14)] px-2 py-1 text-xs leading-5 text-[hsl(var(--success))]">
                        No material messaging risks flagged.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
};

export default Index;
