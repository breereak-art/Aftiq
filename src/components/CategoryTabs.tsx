import type { MarketCategory } from "@/data/markets";
import { categoryInfo } from "@/data/markets";

const cats: MarketCategory[] = ["deterministic", "semi-deterministic", "subjective"];

interface Props {
  selected: MarketCategory;
  onChange: (c: MarketCategory) => void;
}

export const CategoryTabs = ({ selected, onChange }: Props) => (
  <div className="flex gap-1 rounded-lg bg-muted p-1">
    {cats.map((c) => (
      <button
        key={c}
        onClick={() => onChange(c)}
        className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-all ${
          selected === c
            ? "bg-card text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {categoryInfo[c].label}
      </button>
    ))}
  </div>
);
