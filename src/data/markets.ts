export type MarketCategory = "deterministic" | "semi-deterministic" | "subjective";
export type MarketStatus = "YES" | "NO" | "PENDING" | "UNDER REVIEW" | "DISPUTED";

export interface Source {
  name: string;
  status: "confirmed" | "denied" | "unverified" | "pending";
  timestamp?: string;
}

export interface Reporter {
  id: string;
  name: string;
  vote: "YES" | "NO" | "ABSTAIN";
  reputation: number;
}

export interface Market {
  id: string;
  category: MarketCategory;
  question: string;
  settlementMethod: string;
  resolutionConfidence: "High" | "Medium" | "Low";
  finalizedAt?: string;
  settlementLocked: boolean;
  sources: string[];
  status: MarketStatus;
  tag: string;
  liveLabel: string;
  data?: any;
}

export const deterministicMarkets: Market[] = [
  {
    id: "d1",
    category: "deterministic",
    question: "Barcelona ≥3 wins in April 2026",
    settlementMethod: "Auto-evaluate structured match results from API",
    resolutionConfidence: "High",
    finalizedAt: "15:00 UTC",
    settlementLocked: true,
    sources: ["Football-Data API", "ESPN Live"],
    tag: "API-driven",
    liveLabel: "LIVE FEED",
    status: "YES",
    data: {
      type: "matches",
      matches: [
        { date: "Apr 3", opponent: "Real Sociedad", result: "W 2-1" },
        { date: "Apr 9", opponent: "Napoli (UCL)", result: "W 3-0" },
        { date: "Apr 13", opponent: "Sevilla", result: "W 1-0" },
        { date: "Apr 20", opponent: "Atlético", result: "L 0-2" },
        { date: "Apr 27", opponent: "Mallorca", result: "W 4-1" },
      ],
      winsNeeded: 3,
      winsActual: 4,
    },
  },
  {
    id: "d2",
    category: "deterministic",
    question: "BTC above $85,000 at 3:00 PM UTC?",
    settlementMethod: "Auto price check at settlement timestamp",
    resolutionConfidence: "High",
    finalizedAt: "15:00 UTC",
    settlementLocked: true,
    sources: ["Binance", "CoinGecko", "Chainlink"],
    tag: "API-driven",
    liveLabel: "PRICE FEED",
    status: "YES",
    data: {
      type: "price",
      prices: [
        { time: "2:55", price: 84200 },
        { time: "2:57", price: 84800 },
        { time: "2:59", price: 85100 },
        { time: "3:00", price: 85340 },
        { time: "3:01", price: 85280 },
      ],
      threshold: 85000,
      settledPrice: 85340,
    },
  },
  {
    id: "d3",
    category: "deterministic",
    question: "ETH gas < 20 gwei for 24h?",
    settlementMethod: "Continuous on-chain gas monitoring",
    resolutionConfidence: "High",
    finalizedAt: "15:00 UTC",
    settlementLocked: true,
    sources: ["Etherscan", "Blocknative"],
    tag: "API-driven",
    liveLabel: "CHAIN DATA",
    status: "NO",
    data: {
      type: "gas",
      readings: [
        { time: "00:00", gwei: 12 },
        { time: "06:00", gwei: 15 },
        { time: "12:00", gwei: 18 },
        { time: "14:30", gwei: 24 },
        { time: "18:00", gwei: 16 },
      ],
      threshold: 20,
      breachedAt: "14:30",
    },
  },
];

export const semiDeterministicMarkets: Market[] = [
  {
    id: "s1",
    category: "semi-deterministic",
    question: "Company X Series B this month?",
    settlementMethod: "Multi-source verification + confidence scoring",
    resolutionConfidence: "Medium",
    settlementLocked: false,
    sources: ["TechCrunch", "Crunchbase", "SEC", "Blog"],
    tag: "Multi-source",
    liveLabel: "SCANNING",
    status: "UNDER REVIEW",
    data: {
      type: "sources",
      sources: [
        { name: "TechCrunch", status: "confirmed", timestamp: "Apr 12" },
        { name: "Crunchbase", status: "pending" },
        { name: "SEC Filings", status: "unverified" },
        { name: "Company Blog", status: "confirmed", timestamp: "Apr 12" },
      ] as Source[],
      required: 3,
      current: 2,
    },
  },
  {
    id: "s2",
    category: "semi-deterministic",
    question: "Climate bill passes Senate by Jun?",
    settlementMethod: "Legislative tracker + news verification",
    resolutionConfidence: "Low",
    settlementLocked: false,
    sources: ["Congress.gov", "Reuters", "AP", "C-SPAN"],
    tag: "Multi-source",
    liveLabel: "MONITORING",
    status: "PENDING",
    data: {
      type: "sources",
      sources: [
        { name: "Congress.gov", status: "pending" },
        { name: "Reuters", status: "pending" },
        { name: "AP News", status: "pending" },
        { name: "C-SPAN", status: "pending" },
      ] as Source[],
      required: 3,
      current: 0,
    },
  },
  {
    id: "s3",
    category: "semi-deterministic",
    question: "Apple foldable at WWDC 2026?",
    settlementMethod: "Event monitoring + press verification",
    resolutionConfidence: "High",
    finalizedAt: "15:00 UTC",
    settlementLocked: true,
    sources: ["Apple", "Verge", "Bloomberg", "MacRumors"],
    tag: "Multi-source",
    liveLabel: "RESOLVED",
    status: "NO",
    data: {
      type: "sources",
      sources: [
        { name: "Apple Newsroom", status: "denied", timestamp: "Jun 10" },
        { name: "The Verge", status: "denied", timestamp: "Jun 10" },
        { name: "Bloomberg", status: "denied", timestamp: "Jun 10" },
        { name: "MacRumors", status: "denied", timestamp: "Jun 10" },
      ] as Source[],
      required: 3,
      current: 0,
    },
  },
];

export const subjectiveMarkets: Market[] = [
  {
    id: "j1",
    category: "subjective",
    question: "G7 meaningful AI regulation?",
    settlementMethod: "Reporter consensus + dispute window",
    resolutionConfidence: "Low",
    settlementLocked: false,
    sources: ["12 verified reporters"],
    tag: "Consensus",
    liveLabel: "DISPUTED",
    status: "DISPUTED",
    data: {
      type: "reporters",
      reporters: [
        { id: "r1", name: "Alpha", vote: "YES", reputation: 95 },
        { id: "r2", name: "Beta", vote: "YES", reputation: 88 },
        { id: "r3", name: "Gamma", vote: "NO", reputation: 92 },
        { id: "r4", name: "Delta", vote: "YES", reputation: 85 },
        { id: "r5", name: "Epsilon", vote: "NO", reputation: 90 },
        { id: "r6", name: "Zeta", vote: "NO", reputation: 87 },
        { id: "r7", name: "Eta", vote: "YES", reputation: 91 },
        { id: "r8", name: "Theta", vote: "NO", reputation: 86 },
      ] as Reporter[],
      threshold: 70,
      consensus: 50,
      disputeRaised: true,
      disputeReason: "Ambiguous: 'meaningful framework'",
    },
  },
  {
    id: "j2",
    category: "subjective",
    question: "Candidate X wins District 5 midterm?",
    settlementMethod: "Official results + reporter verification",
    resolutionConfidence: "High",
    finalizedAt: "15:00 UTC",
    settlementLocked: true,
    sources: ["8 verified reporters"],
    tag: "Consensus",
    liveLabel: "SETTLED",
    status: "YES",
    data: {
      type: "reporters",
      reporters: [
        { id: "r1", name: "Alpha", vote: "YES", reputation: 95 },
        { id: "r2", name: "Beta", vote: "YES", reputation: 92 },
        { id: "r3", name: "Gamma", vote: "YES", reputation: 88 },
        { id: "r4", name: "Delta", vote: "YES", reputation: 90 },
        { id: "r5", name: "Epsilon", vote: "YES", reputation: 85 },
        { id: "r6", name: "Zeta", vote: "NO", reputation: 80 },
      ] as Reporter[],
      threshold: 70,
      consensus: 83,
      disputeRaised: false,
    },
  },
  {
    id: "j3",
    category: "subjective",
    question: "Hurricane Cat 5 at landfall?",
    settlementMethod: "Meteorological consensus + arbitration",
    resolutionConfidence: "Medium",
    settlementLocked: false,
    sources: ["10 verified reporters"],
    tag: "Consensus",
    liveLabel: "VOTING",
    status: "UNDER REVIEW",
    data: {
      type: "reporters",
      reporters: [
        { id: "r1", name: "Alpha", vote: "YES", reputation: 94 },
        { id: "r2", name: "Beta", vote: "NO", reputation: 91 },
        { id: "r3", name: "Gamma", vote: "YES", reputation: 89 },
        { id: "r4", name: "Delta", vote: "ABSTAIN", reputation: 87 },
        { id: "r5", name: "Epsilon", vote: "YES", reputation: 93 },
      ] as Reporter[],
      threshold: 70,
      consensus: 60,
      disputeRaised: false,
    },
  },
];

export const allMarkets = {
  deterministic: deterministicMarkets,
  "semi-deterministic": semiDeterministicMarkets,
  subjective: subjectiveMarkets,
};

export const categoryInfo: Record<MarketCategory, { label: string; desc: string; howItWorks: string[] }> = {
  deterministic: {
    label: "Deterministic",
    desc: "Deterministic resolution from verifiable data feeds",
    howItWorks: [
      "Conditions defined with precise criteria",
      "Trusted API feeds continuously monitored",
      "At settlement time, condition evaluated programmatically",
      "Result published instantly — zero human intervention",
    ],
  },
  "semi-deterministic": {
    label: "Semi-Deterministic",
    desc: "Multi-source verification consensus",
    howItWorks: [
      "Multiple independent sources monitored",
      "Each source scored for reliability",
      "If enough sources agree → auto-settle",
      "If sources conflict → manual review queue",
    ],
  },
  subjective: {
    label: "Subjective",
    desc: "Reporter consensus + dispute resolution",
    howItWorks: [
      "Verified reporters submit assessments",
      "Votes weighted by reputation scores",
      "Consensus threshold triggers settlement",
      "Disputes enter arbitration panel",
    ],
  },
};
