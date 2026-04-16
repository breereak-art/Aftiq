import { useState, useEffect } from "react";
import type { Market, Source, Reporter } from "@/data/markets";
import { StatusBadge } from "./StatusBadge";

const LiveClock = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  return (
    <span className="font-mono text-xs text-muted-foreground tabular-nums">
      {time.toLocaleTimeString("en-US", { hour12: false })}
    </span>
  );
};

// --- Detail components ---

const MatchDetail = ({ data }: { data: any }) => (
  <div className="space-y-1">
    {data.matches.map((m: any, i: number) => (
      <div key={i} className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2 text-sm">
        <span className="text-muted-foreground">{m.date}</span>
        <span className="text-foreground">{m.opponent}</span>
        <span className={m.result.startsWith("W") ? "text-success font-medium" : "text-disputed font-medium"}>
          {m.result}
        </span>
      </div>
    ))}
    <p className="px-1 text-xs text-muted-foreground">
      {data.winsActual}/{data.winsNeeded} wins needed
    </p>
  </div>
);

const PriceDetail = ({ data, livePrice }: { data: any; livePrice?: number }) => (
  <div className="space-y-2">
    <div className="grid grid-cols-5 gap-1">
      {data.prices.map((p: any, i: number) => (
        <div
          key={i}
          className={`rounded-md p-2 text-center ${p.price >= data.threshold ? "bg-success/5" : "bg-muted/50"}`}
        >
          <div className="text-[10px] text-muted-foreground">{p.time}</div>
          <div className={`font-mono text-xs ${p.price >= data.threshold ? "text-success" : "text-foreground"}`}>
            ${p.price.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
    {livePrice && (
      <div className="flex items-center justify-between rounded-md bg-primary/5 px-3 py-2">
        <span className="text-xs text-muted-foreground">Live price</span>
        <span className="font-mono text-sm font-medium text-primary">${livePrice.toLocaleString()}</span>
      </div>
    )}
    <p className="px-1 text-xs text-muted-foreground">
      Threshold: ${data.threshold.toLocaleString()} · Settled: ${data.settledPrice.toLocaleString()}
    </p>
  </div>
);

const GasDetail = ({ data }: { data: any }) => (
  <div className="space-y-2">
    <div className="grid grid-cols-5 gap-1">
      {data.readings.map((r: any, i: number) => (
        <div
          key={i}
          className={`rounded-md p-2 text-center ${r.gwei > data.threshold ? "bg-disputed/5" : "bg-muted/50"}`}
        >
          <div className="text-[10px] text-muted-foreground">{r.time}</div>
          <div className={`font-mono text-xs ${r.gwei > data.threshold ? "text-disputed" : "text-success"}`}>
            {r.gwei}
          </div>
        </div>
      ))}
    </div>
    <p className="px-1 text-xs text-muted-foreground">
      Breached at {data.breachedAt}
    </p>
  </div>
);

const SourceDetail = ({ data }: { data: { sources: Source[]; required: number; current: number } }) => {
  const statusColors: Record<string, string> = {
    confirmed: "text-success",
    denied: "text-disputed",
    unverified: "text-warning",
    pending: "text-muted-foreground",
  };
  return (
    <div className="space-y-1">
      {data.sources.map((s) => (
        <div key={s.name} className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2 text-sm">
          <span className="text-foreground">{s.name}</span>
          <div className="flex items-center gap-2">
            {s.timestamp && <span className="text-xs text-muted-foreground">{s.timestamp}</span>}
            <span className={`text-xs font-medium capitalize ${statusColors[s.status]}`}>{s.status}</span>
          </div>
        </div>
      ))}
      <p className="px-1 text-xs text-muted-foreground">
        {data.current}/{data.required} confirmations needed
      </p>
    </div>
  );
};

const ReporterDetail = ({ data }: { data: { reporters: Reporter[]; threshold: number; consensus: number; disputeRaised: boolean; disputeReason?: string } }) => {
  const yes = data.reporters.filter((r) => r.vote === "YES").length;
  const no = data.reporters.filter((r) => r.vote === "NO").length;
  const abs = data.reporters.length - yes - no;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-md bg-success/5 p-3 text-center">
          <div className="text-lg font-semibold text-success">{yes}</div>
          <div className="text-[10px] text-success/60 uppercase tracking-wider">Yes</div>
        </div>
        <div className="rounded-md bg-disputed/5 p-3 text-center">
          <div className="text-lg font-semibold text-disputed">{no}</div>
          <div className="text-[10px] text-disputed/60 uppercase tracking-wider">No</div>
        </div>
        <div className="rounded-md bg-muted p-3 text-center">
          <div className="text-lg font-semibold text-muted-foreground">{abs}</div>
          <div className="text-[10px] text-muted-foreground/60 uppercase tracking-wider">Abstain</div>
        </div>
      </div>

      <div className="rounded-md bg-muted/50 p-3">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-muted-foreground">Consensus</span>
          <span className="font-medium text-foreground">{data.consensus}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${data.consensus >= data.threshold ? "bg-success" : "bg-warning"}`}
            style={{ width: `${data.consensus}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {data.threshold}% threshold required
        </p>
      </div>

      {data.disputeRaised && (
        <div className="rounded-md border border-disputed/20 bg-disputed/5 px-3 py-2">
          <span className="text-xs font-medium text-disputed">⚠ Dispute: </span>
          <span className="text-xs text-disputed/80">{data.disputeReason}</span>
        </div>
      )}
    </div>
  );
};

// --- Main Card ---

interface Props {
  market: Market;
  isOpen: boolean;
  onToggle: () => void;
  livePrice?: number;
}

export const MarketCard = ({ market, isOpen, onToggle, livePrice }: Props) => {
  const isLive = ["PENDING", "UNDER REVIEW", "DISPUTED"].includes(market.status);
  const confidenceClass = {
    High: "text-success",
    Medium: "text-warning",
    Low: "text-disputed",
  }[market.resolutionConfidence];

  return (
    <div
      className={`rounded-lg border transition-all duration-200 ${
        isOpen ? "border-primary/20 bg-card shadow-lg shadow-primary/5" : "border-border bg-card hover:border-border/80 hover:bg-card/80"
      }`}
    >
      <button onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
        {/* Live dot */}
        <div className="shrink-0">
          {isLive ? (
            <span className="block h-2 w-2 rounded-full bg-success animate-pulse-dot" />
          ) : (
            <span className="block h-2 w-2 rounded-full bg-muted-foreground/20" />
          )}
        </div>

        {/* Question */}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-foreground">{market.question}</div>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{market.tag}</span>
            <span className="text-[10px] text-primary/60">{market.liveLabel}</span>
          </div>
        </div>

        {/* Right side */}
        <div className="flex shrink-0 items-center gap-2">
          {isLive && <LiveClock />}
          <StatusBadge status={market.status} />
          <svg
            className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && market.data && (
        <div className="animate-slide-down border-t border-border px-4 pb-4 pt-3">
          {/* Settlement info */}
          <div className="mb-3 flex flex-wrap gap-2">
            <div className="rounded-md bg-muted/50 px-3 py-1.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Method</div>
              <div className="text-xs text-foreground">{market.settlementMethod}</div>
            </div>
            <div className="rounded-md bg-muted/50 px-3 py-1.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Sources</div>
              <div className="text-xs text-foreground">{market.sources.join(", ")}</div>
            </div>
            <div className="rounded-md bg-muted/50 px-3 py-1.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Resolution confidence</div>
              <div className={`text-xs font-medium ${confidenceClass}`}>{market.resolutionConfidence}</div>
            </div>
            {market.finalizedAt && (
              <div className="rounded-md bg-muted/50 px-3 py-1.5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Finalized at</div>
                <div className="text-xs font-medium text-foreground">{market.finalizedAt}</div>
              </div>
            )}
            <div className="rounded-md bg-muted/50 px-3 py-1.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Finality</div>
              <div className={`text-xs font-medium ${market.settlementLocked ? "text-success" : "text-warning"}`}>
                {market.settlementLocked ? "Settlement locked" : "Review open"}
              </div>
            </div>
          </div>

          {/* Data */}
          {market.data.type === "matches" && <MatchDetail data={market.data} />}
          {market.data.type === "price" && <PriceDetail data={market.data} livePrice={livePrice} />}
          {market.data.type === "gas" && <GasDetail data={market.data} />}
          {market.data.type === "sources" && <SourceDetail data={market.data} />}
          {market.data.type === "reporters" && <ReporterDetail data={market.data} />}
        </div>
      )}
    </div>
  );
};
