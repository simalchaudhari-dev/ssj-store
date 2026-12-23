"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LuDownload, LuEye, LuMail, LuPencil, LuPhone, LuRefreshCw, LuTrash2 } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useConfirm } from "@/lib/ConfirmContext";
import { fmt } from "@/lib/data";
import { Badge, Button, DataTable, IconButton, LinkButton, SearchInput } from "../ui";
import PageTitle from "./PageTitle";
import { formatDate } from "./constants";
import { downloadCsv } from "./utils";

/*
 * Customers come only from the database, through /api/admin/customers: registered accounts, plus people who
 * ordered as guests (grouped by mobile number). Each customer has a view page (/admin/customers/<id>); registered
 * accounts also have an edit page and can be deleted (one by one or many at once). Guests only exist as orders.
 */
async function api(path, options) {
  const res = await fetch(path, { credentials: "same-origin", headers: options?.body ? { "Content-Type": "application/json" } : undefined, ...options });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

const viewPath = (c) => `/admin/customers/${c.registered ? c.id : `guest-${c.phone}`}`;

export default function CustomersTab() {
  const router = useRouter();
  const { toast } = useShop();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [state, setState] = useState("loading"); // loading | ok | error
  const [q, setQ] = useState("");
  const [sel, setSel] = useState([]); // selected phone numbers

  const load = useCallback(async () => {
    setState("loading");
    try {
      const all = [];
      for (let page = 1; page <= 20; page++) { // up to 2,000 customers; 100 per request is the API limit
        const r = await api(`/api/admin/customers?limit=100&page=${page}`);
        if (!r.ok) throw new Error(String(r.status));
        all.push(...r.data.items);
        if (page >= r.data.totalPages) break;
      }
      setRows(all.map((c) => ({ id: c.id, phone: c.phone, name: c.name, email: c.email, orders: c.orders, spent: c.spent, last: c.lastOrderAt, registered: c.registered })));
      setSel([]);
      setState("ok");
    } catch (e) { setState("error"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const needle = q.trim().toLowerCase();
  const list = rows.filter((c) => `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(needle));
  const registeredCount = rows.filter((c) => c.registered).length;

  const removeOne = async (c) => {
    if (!(await confirm.delete(`Delete ${c.name}?`, "Their account is removed and they are signed out. Their past orders stay in the order book. This cannot be undone."))) return;
    const r = await api(`/api/admin/customers/${c.id}`, { method: "DELETE" });
    if (r.ok) { toast("Customer deleted"); load(); } else toast(r.data?.error?.message || "Could not delete");
  };

  const selectedAccounts = rows.filter((c) => sel.includes(c.phone) && c.registered);
  const removeMany = async () => {
    if (!selectedAccounts.length) return toast("Guests only exist as orders, so there is no account to delete");
    const n = selectedAccounts.length;
    const skipped = sel.length - n;
    const note = skipped ? ` ${skipped} guest ${skipped === 1 ? "customer is" : "customers are"} selected too and will be skipped (they have no account).` : "";
    if (!(await confirm.delete(`Delete ${n} ${n === 1 ? "customer" : "customers"}?`, `The selected accounts are removed and signed out. Their past orders stay in the order book. This cannot be undone.${note}`))) return;
    const results = await Promise.allSettled(selectedAccounts.map((c) => api(`/api/admin/customers/${c.id}`, { method: "DELETE" })));
    const done = results.filter((r) => r.status === "fulfilled" && r.value.ok).length;
    toast(done === n ? `${done} ${done === 1 ? "customer" : "customers"} deleted` : `${done} of ${n} deleted, ${n - done} failed`);
    load();
  };

  const columns = [
    { key: "name", header: "Customer", sortable: true, sortValue: (c) => c.name, render: (c) => (
      <span className="inline-flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand/10 text-sm font-bold text-brand">{c.name[0]}</span>
        <span className="leading-tight"><b className="block text-heading">{c.name}</b>{c.email && <small className="inline-flex items-center gap-1 text-mute"><LuMail />{c.email}</small>}</span>
      </span>
    ) },
    { key: "account", header: "Account", sortable: true, sortValue: (c) => (c.registered ? 0 : 1), render: (c) => <Badge tone={c.registered ? "success" : "neutral"}>{c.registered ? "Registered" : "Guest"}</Badge> },
    { key: "phone", header: "Phone", nowrap: true, render: (c) => <a href={`tel:${c.phone}`} onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-brand hover:underline"><LuPhone />{c.phone}</a> },
    { key: "orders", header: "Orders", align: "right", sortable: true, sortValue: (c) => c.orders },
    { key: "spent", header: "Total spent", align: "right", sortable: true, nowrap: true, sortValue: (c) => c.spent, render: (c) => <b>{fmt(c.spent)}</b> },
    { key: "last", header: "Last order", sortable: true, nowrap: true, sortValue: (c) => (c.last ? +new Date(c.last) : 0), render: (c) => (c.last ? formatDate(c.last) : <span className="text-mute">No orders yet</span>) },
    { key: "actions", header: "", align: "right", nowrap: true, render: (c) => (
      <span className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <Button variant="outline" size="sm" icon={LuEye} onClick={() => router.push(viewPath(c))}>View</Button>
        {c.registered && <IconButton size="sm" icon={LuPencil} label="Edit" title="Edit" onClick={() => router.push(`/admin/customers/${c.id}/edit`)} />}
        {c.registered && <IconButton variant="danger" size="sm" icon={LuTrash2} label="Delete" onClick={() => removeOne(c)} />}
      </span>
    ) },
  ];

  return (
    <>
      <PageTitle action={
        <div className="flex gap-2">
          <Button variant="outline" icon={LuRefreshCw} onClick={load} loading={state === "loading"}>Refresh</Button>
          <Button variant="outline" icon={LuDownload} onClick={() => downloadCsv("customers.csv", [["Name", "Account", "Phone", "Email", "Orders", "Total spent", "Last order"], ...list.map((c) => [c.name, c.registered ? "Registered" : "Guest", c.phone, c.email, c.orders, c.spent, c.last ? formatDate(c.last) : ""])])}>Export CSV</Button>
        </div>
      }>Customers</PageTitle>
      {state === "error" && <p role="alert" className="mb-3 rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger">Could not load customers from the server. <button className="font-bold underline" onClick={load}>Try again</button></p>}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or email…" className="w-full sm:w-72" />
        <span className="text-sm text-mute">{list.length} customers · {registeredCount} registered</span>
      </div>
      {sel.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm text-white">
          <b>{sel.length} selected</b>
          <Button size="sm" variant="danger" icon={LuTrash2} onClick={removeMany}>Delete</Button>
          <LinkButton tone="inverse" className="ml-auto" onClick={() => setSel([])}>Clear</LinkButton>
        </div>
      )}
      <DataTable columns={columns} rows={list} rowKey="phone" selectable selected={sel} onSelectedChange={setSel} onRowClick={(c) => router.push(viewPath(c))} initialSort={{ key: "spent", dir: "desc" }} loading={state === "loading"} empty={"No customers yet. They appear here when someone registers or places an order."} />
    </>
  );
}
