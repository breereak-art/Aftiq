import { useState, useEffect, useCallback } from "react";

interface PriceData {
  bitcoin: { usd: number; usd_24h_change: number };
  ethereum: { usd: number; usd_24h_change: number };
}

const FALLBACK: PriceData = {
  bitcoin: { usd: 85340, usd_24h_change: 1.2 },
  ethereum: { usd: 3120, usd_24h_change: -0.5 },
};

export function useLivePrices() {
  const [prices, setPrices] = useState<PriceData>(FALLBACK);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchPrices = useCallback(async () => {
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true"
      );
      if (!res.ok) throw new Error("CoinGecko API error");
      const data = await res.json();
      setPrices({
        bitcoin: { usd: data.bitcoin.usd, usd_24h_change: data.bitcoin.usd_24h_change },
        ethereum: { usd: data.ethereum.usd, usd_24h_change: data.ethereum.usd_24h_change },
      });
      setIsLive(true);
      setLastUpdated(new Date());
    } catch {
      setPrices(FALLBACK);
      setIsLive(false);
    }
  }, []);

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 30000); // every 30s (CoinGecko free tier limit)
    return () => clearInterval(interval);
  }, [fetchPrices]);

  return { prices, isLive, lastUpdated };
}
