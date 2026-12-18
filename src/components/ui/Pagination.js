"use client";
import { LuChevronLeft, LuChevronRight, LuChevronsLeft, LuChevronsRight } from "react-icons/lu";
import Select from "./Select";

const pageList = (cur, total) => {
  const start = Math.max(1, Math.min(cur - 2, total - 4));
  return Array.from({ length: Math.min(5, total) }, (_, i) => start + i);
};

/** Footer for tables: "Showing a–b of n", rows-per-page, and page buttons. page is 1-based. */
export default function Pagination({ page, pages, total, size, sizes, onPage, onSize }) {
  const from = total ? (page - 1) * size + 1 : 0;
  const to = Math.min(total, page * size);
  const btn = (content, target, label, active = false) => (
    <button key={label} onClick={() => onPage(target)} disabled={!active && (target < 1 || target > pages || target === page)} aria-label={label} aria-current={active ? "page" : undefined}
      className={`grid h-8 min-w-8 cursor-pointer place-items-center rounded-lg px-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${active ? "bg-brand text-white" : "text-ink hover:bg-surface-3"}`}>
      {content}
    </button>
  );
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-ink-2">
      <span>Showing <b>{from}–{to}</b> of <b>{total}</b></span>
      <div className="flex flex-wrap items-center gap-3">
        {sizes.length > 1 && (
          <label className="flex items-center gap-2">Rows
            <Select size="sm" value={size} onChange={(e) => onSize(+e.target.value)} className="!w-auto">{sizes.map((s) => <option key={s}>{s}</option>)}</Select>
          </label>
        )}
        <div className="flex items-center gap-0.5">
          {btn(<LuChevronsLeft />, 1, "First page")}
          {btn(<LuChevronLeft />, page - 1, "Previous page")}
          {pageList(page, pages).map((p) => btn(p, p, `Page ${p}`, p === page))}
          {btn(<LuChevronRight />, page + 1, "Next page")}
          {btn(<LuChevronsRight />, pages, "Last page")}
        </div>
      </div>
    </div>
  );
}
