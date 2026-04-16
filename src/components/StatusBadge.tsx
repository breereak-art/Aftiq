import type { MarketStatus } from "@/data/markets";

const cfg: Record<MarketStatus, { bg: string; dot: string; text: string }> = {
  YES:          { bg: "bg-success/10", dot: "bg-success", text: "text-success" },
  NO:           { bg: "bg-disputed/10", dot: "bg-disputed", text: "text-disputed" },
  PENDING:      { bg: "bg-pending/10", dot: "bg-pending", text: "text-pending" },
  "UNDER REVIEW": { bg: "bg-warning/10", dot: "bg-warning", text: "text-warning" },
  DISPUTED:     { bg: "bg-disputed/10", dot: "bg-disputed", text: "text-disputed" },
};

export const StatusBadge = ({ status }: { status: MarketStatus }) => {
  const c = cfg[status];
  const isActive = ["PENDING", "UNDER REVIEW", "DISPUTED"].includes(status);

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${c.bg} ${c.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot} ${isActive ? "animate-pulse-dot" : ""}`} />
      {status}
    </span>
  );
};
