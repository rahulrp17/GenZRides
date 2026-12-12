import React from "react";
import { LayoutGrid, List } from "lucide-react";

/**
 * Table/Cards segmented toggle. Controlled - parent owns `view`
 * so switching never touches query/filter/page state (instant, no refetch).
 */
const ViewToggle = ({ view, onChange, labels = { table: "Table", cards: "Cards" } }) => (
  <div
    className="inline-flex items-center gap-1 rounded-[6px] border border-ed-rule bg-white p-1.5"
    role="tablist"
    aria-label="Change view"
  >
    {[
      { id: "cards", label: labels.cards, icon: LayoutGrid },
      { id: "table", label: labels.table, icon: List },
    ].map((t) => (
      <button
        key={t.id}
        role="tab"
        aria-selected={view === t.id}
        onClick={() => onChange(t.id)}
        className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3.5 py-2 font-editorial-body text-xs font-semibold transition-colors ${
          view === t.id
            ? "bg-ed-wine text-white"
            : "text-ed-ink-soft hover:bg-ed-parchment hover:text-ed-ink"
        }`}
      >
        <t.icon size={14} />
        {t.label}
      </button>
    ))}
  </div>
);

export default ViewToggle;
