import { useState, useMemo } from "react";
import { CategoryTabs } from "@/components/CategoryTabs";
import { MarketCard } from "@/components/MarketCard";
import { allMarkets, categoryInfo, type MarketCategory } from "@/data/markets";
import { useLivePrices } from "@/hooks/useLivePrices";

const Index = () => {
  const [category, setCategory] = useState<MarketCategory>("deterministic");
  const [openId, setOpenId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const { prices, isLive, lastUpdated } = useLivePrices();

  const info = categoryInfo[category];

  const filteredMarkets = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = allMarkets[category];
    if (!q) return list;
    return list.filter(
      (m) =>
        m.question.toLowerCase().includes(q) ||
        m.tag.toLowerCase().includes(q) ||
        m.status.toLowerCase().includes(q) ||
        m.sources.some((s) => s.toLowerCase().includes(q))
    );
  }, [category, search]);

  const handleCategoryChange = (c: MarketCategory) => {
    setCategory(c);
    setOpenId(null);
  };

  const getLivePrice = (marketId: string) => {
    if (marketId === "d2") return prices.bitcoin.usd;
    return undefined;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <span className="text-sm font-bold text-primary-foreground">A</span>
              </div>
              <h1 className="text-lg font-semibold text-foreground">
                Auto Settlement Engine
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {isLive ? (
                <span className="flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse-dot" />
                  Live
                </span>
              ) : (
                <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                  Simulated
                </span>
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Modular settlement for prediction markets — sports, crypto, politics, real-world events
          </p>

          {/* Live prices bar */}
          <div className="mt-3 flex items-center gap-4 rounded-lg bg-muted/50 px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">BTC</span>
              <span className="font-mono text-sm font-medium text-foreground">
                ${prices.bitcoin.usd.toLocaleString()}
              </span>
              <span className={`font-mono text-xs ${prices.bitcoin.usd_24h_change >= 0 ? "text-success" : "text-disputed"}`}>
                {prices.bitcoin.usd_24h_change >= 0 ? "+" : ""}{prices.bitcoin.usd_24h_change.toFixed(1)}%
              </span>
            </div>
            <div className="h-3 w-px bg-border" />
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">ETH</span>
              <span className="font-mono text-sm font-medium text-foreground">
                ${prices.ethereum.usd.toLocaleString()}
              </span>
              <span className={`font-mono text-xs ${prices.ethereum.usd_24h_change >= 0 ? "text-success" : "text-disputed"}`}>
                {prices.ethereum.usd_24h_change >= 0 ? "+" : ""}{prices.ethereum.usd_24h_change.toFixed(1)}%
              </span>
            </div>
            {lastUpdated && (
              <>
                <div className="flex-1" />
                <span className="text-[10px] text-muted-foreground">
                  {lastUpdated.toLocaleTimeString("en-US", { hour12: false })}
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        {/* Category selector */}
        <CategoryTabs selected={category} onChange={handleCategoryChange} />

        {/* Search */}
        <div className="mt-4 relative">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search markets, sources, status…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-card pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30 transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Category description */}
        <div className="mt-3 mb-4 rounded-lg bg-muted/30 px-4 py-2.5">
          <span className="text-xs font-medium text-primary">{info.label}</span>
          <span className="ml-2 text-xs text-muted-foreground">{info.desc}</span>
        </div>

        {/* Market list */}
        <div className="space-y-2" key={category}>
          {filteredMarkets.map((m, i) => (
            <div key={m.id} className="animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
              <MarketCard
                market={m}
                isOpen={openId === m.id}
                onToggle={() => setOpenId(openId === m.id ? null : m.id)}
                livePrice={getLivePrice(m.id)}
              />
            </div>
          ))}
          {filteredMarkets.length === 0 && (
            <div className="rounded-lg border border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
              No markets match "{search}"
            </div>
          )}
        </div>

        {/* How it works */}
        <div className="mt-6 rounded-lg border border-border bg-card p-4">
          <h3 className="text-xs font-medium text-primary mb-3">
            How {info.label} Settlement Works
          </h3>
          <div className="space-y-2">
            {info.howItWorks.map((step, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-medium text-primary">
                  {i + 1}
                </span>
                <span className="text-muted-foreground">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-border px-4 py-4">
        <div className="mx-auto max-w-3xl text-center text-xs text-muted-foreground">
          Auto Settlement Engine — Prototype · {isLive ? "Live crypto data via CoinGecko" : "Simulated data"}
        </div>
      </footer>
    </div>
  );
};

export default Index;
