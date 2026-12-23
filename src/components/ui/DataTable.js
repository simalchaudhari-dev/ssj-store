"use client";
import Loader from "./Loader";
import { useEffect, useMemo, useState } from "react";
import { LuArrowDown, LuArrowUp, LuArrowUpDown, LuInbox } from "react-icons/lu";
import Checkbox from "./Checkbox";
import Pagination from "./Pagination";
import Select from "./Select";
import Card from "./Card";
import EmptyState from "./EmptyState";

/**
 * Reusable data table: sortable headers, pagination, optional row selection, empty state, click rows.
 * On phones (< md) each row becomes a card, so nothing needs sideways scrolling.
 *
 * columns: [{ key, header, render?(row), align?, width?, nowrap?, sortable?, sortValue?(row), className?,
 *             title?: true   -> this column is the card heading on phones (default: first column)
 *             full?: true    -> spans the full card width on phones
 *             mobile?: "hide"-> not shown on phones }]
 *   A column with header "" is treated as the row's actions (shown at the bottom of the card).
 * rows, rowKey (default "id")
 * selectable + selected (array of keys) + onSelectedChange(keys)   -> checkbox column (selects the visible page)
 * onRowClick(row), empty (text), paginate (default true), pageSize, pageSizes, initialSort {key, dir}
 * loading -> shows the shared <Loader> instead of the empty message while data is being fetched
 * cardView (default true) -> false keeps the scrolling table on phones (for tiny tables)
 */
export default function DataTable({
  columns, rows, rowKey = "id", selectable = false, selected = [], onSelectedChange, onRowClick,
  empty = "Nothing to show.", loading = false, paginate = true, pageSize = 10, pageSizes = [10, 25, 50], initialSort = null, cardView = true, className = "",
}) {
  const [sort, setSort] = useState(initialSort);
  const [size, setSize] = useState(pageSize);
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [rows.length, size]);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key); // key may also be a plain row field (e.g. "id")
    const val = col?.sortValue || ((r) => r[sort.key]);
    return [...rows].sort((a, b) => {
      const x = val(a), y = val(b);
      const c = typeof x === "string" ? x.localeCompare(y) : (x > y) - (x < y);
      return sort.dir === "asc" ? c : -c;
    });
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / size));
  const cur = Math.min(page, pages);
  const view = paginate ? sorted.slice((cur - 1) * size, cur * size) : sorted;

  const keys = view.map((r) => r[rowKey]);
  const selCount = keys.filter((k) => selected.includes(k)).length;
  const toggleAll = () => onSelectedChange(selCount === keys.length ? selected.filter((k) => !keys.includes(k)) : [...new Set([...selected, ...keys])]);
  const toggleRow = (k) => onSelectedChange(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k]);
  const cycleSort = (key) => setSort((s) => (!s || s.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null));

  const alignCls = (a) => (a === "right" ? "text-right" : a === "center" ? "text-center" : "text-left");
  const cell = (c, r) => (c.render ? c.render(r) : r[c.key]);
  const colSpan = columns.length + (selectable ? 1 : 0);
  const pager = paginate && sorted.length > Math.min(...pageSizes)
    ? <Pagination page={cur} pages={pages} total={sorted.length} size={size} sizes={pageSizes} onPage={setPage} onSize={setSize} /> : null;

  // ---- phone card layout ----
  const titleCol = columns.find((c) => c.title) || columns.find((c) => c.mobile !== "hide") || columns[0];
  const actionCols = columns.filter((c) => c.header === "" && c !== titleCol);
  const bodyCols = columns.filter((c) => c !== titleCol && c.header !== "" && c.mobile !== "hide");
  const sortable = columns.filter((c) => c.sortable);

  return (
    <div className={`mb-5 ${className}`}>
      {/* table (always on md+, on phones only when cardView is off) */}
      <Card radius="xl" padding="none" className={`overflow-hidden ${cardView ? "hidden md:block" : ""}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-sm">
            <thead>
              <tr className="bg-surface-2 text-xs uppercase tracking-wide text-ink-2">
                {selectable && (
                  <th className="w-10 py-3 pl-4 pr-1">
                    <Checkbox aria-label="Select all rows on this page" checked={keys.length > 0 && selCount === keys.length} indeterminate={selCount > 0 && selCount < keys.length} onChange={toggleAll} />
                  </th>
                )}
                {columns.map((c) => {
                  const active = sort?.key === c.key;
                  return (
                    <th key={c.key} style={c.width ? { width: c.width } : undefined} aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                      className={`whitespace-nowrap px-4 py-3 font-semibold ${alignCls(c.align)}`}>
                      {c.sortable ? (
                        <button onClick={() => cycleSort(c.key)} className={`inline-flex cursor-pointer items-center gap-1 uppercase tracking-wide hover:text-heading ${active ? "text-heading" : ""}`}>
                          {c.header}
                          {active ? (sort.dir === "asc" ? <LuArrowUp /> : <LuArrowDown />) : <LuArrowUpDown className="opacity-40" />}
                        </button>
                      ) : c.header}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {view.length ? view.map((r) => {
                const k = r[rowKey], isSel = selected.includes(k);
                return (
                  <tr key={k} onClick={onRowClick ? () => onRowClick(r) : undefined}
                    className={`border-t border-line transition ${isSel ? "bg-brand/5" : "hover:bg-surface-2"} ${onRowClick ? "cursor-pointer" : ""}`}>
                    {selectable && <td className="w-10 py-3 pl-4 pr-1" onClick={(e) => e.stopPropagation()}><Checkbox aria-label="Select row" checked={isSel} onChange={() => toggleRow(k)} /></td>}
                    {columns.map((c) => (
                      <td key={c.key} className={`px-4 py-3 align-middle ${alignCls(c.align)} ${c.nowrap ? "whitespace-nowrap" : ""} ${c.className || ""}`}>{cell(c, r)}</td>
                    ))}
                  </tr>
                );
              }) : (
                <tr><td colSpan={colSpan}>{loading ? <Loader block label="Loading…" className="!py-10" /> : <EmptyState compact icon={LuInbox} title={empty} />}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {pager}
      </Card>

      {/* cards (phones) */}
      {cardView && (
        <div className="md:hidden">
          {(sortable.length > 0 || selectable) && (
            <div className="mb-3 flex items-center gap-3">
              {selectable && <Checkbox label="Select page" aria-label="Select all rows on this page" checked={keys.length > 0 && selCount === keys.length} indeterminate={selCount > 0 && selCount < keys.length} onChange={toggleAll} />}
              {sortable.length > 0 && (
                <Select size="sm" aria-label="Sort by" className="ml-auto !w-44" value={sort ? `${sort.key}:${sort.dir}` : ""}
                  onChange={(e) => { const [key, dir] = e.target.value.split(":"); setSort(key ? { key, dir } : null); }}>
                  <option value="">Sort by...</option>
                  {sortable.flatMap((c) => [<option key={c.key + "a"} value={`${c.key}:asc`}>{c.header} (low to high)</option>, <option key={c.key + "d"} value={`${c.key}:desc`}>{c.header} (high to low)</option>])}
                </Select>
              )}
            </div>
          )}
          <div className="space-y-3">
            {view.length ? view.map((r) => {
              const k = r[rowKey], isSel = selected.includes(k);
              return (
                <div key={k} onClick={onRowClick ? () => onRowClick(r) : undefined}
                  className={`rounded-xl border p-3.5 ${isSel ? "border-brand bg-brand/5" : "border-line bg-surface"} ${onRowClick ? "cursor-pointer" : ""}`}>
                  <div className="flex items-start gap-3">
                    {selectable && <div className="pt-0.5" onClick={(e) => e.stopPropagation()}><Checkbox aria-label="Select row" checked={isSel} onChange={() => toggleRow(k)} /></div>}
                    <div className="min-w-0 flex-1">{cell(titleCol, r)}</div>
                  </div>
                  {bodyCols.length > 0 && (
                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-sm">
                      {bodyCols.map((c) => (
                        <div key={c.key} className={`min-w-0 ${c.full ? "col-span-2" : ""}`}>
                          <dt className="text-[11px] font-semibold uppercase tracking-wide text-mute">{c.header}</dt>
                          <dd className="mt-0.5 break-words">{cell(c, r)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {actionCols.length > 0 && (
                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-line pt-3" onClick={(e) => e.stopPropagation()}>
                      {actionCols.map((c) => <div key={c.key}>{cell(c, r)}</div>)}
                    </div>
                  )}
                </div>
              );
            }) : (
              <Card radius="xl" padding="none">{loading ? <Loader block label="Loading…" className="!py-10" /> : <EmptyState compact icon={LuInbox} title={empty} />}</Card>
            )}
          </div>
          {pager && <Card radius="xl" padding="none" className="mt-3 overflow-hidden">{pager}</Card>}
        </div>
      )}
    </div>
  );
}
