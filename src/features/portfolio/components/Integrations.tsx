"use client";

import { useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, Bot, Cable, Cloud, CreditCard, ExternalLink, FolderOpen, KeyRound, MessageSquare, Plug, Share2 } from "lucide-react";
import { useAppContext } from "@/utils/providers";
import { supabase } from "@/lib/supabase";
import { pick, toList, uploadToStorage } from "@/lib/format";
import type { IntegrationCategory, IntegrationItem } from "@/types/portfolio";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { AddButton, EmptyWell, HATCH_PATTERN } from "@/components/ui/blueprint";
import { AdminActions, AdminForm, Field, FormSection, SaveCancel, UploadButton } from "@/components/ui/admin-form";
import { Img } from "@/components/ui/img";
import { cn } from "@/lib/utils";

/*
 * The /integrations page. A switchboard: my API in the middle, one cable per
 * third-party service around it, grouped by category on the ring. Pick a service (on
 * the ring, in the list, or with the arrow keys) to light its cable and read where it
 * shipped; the category chips light whole groups. Phones get the same scene scaled down,
 * the details below it and the full list after that.
 */

const CATEGORIES: { key: IntegrationCategory; icon: LucideIcon; en: string; vi: string }[] = [
  { key: "payments", icon: CreditCard, en: "Payments", vi: "Thanh toán" },
  { key: "identity", icon: KeyRound, en: "Identity", vi: "Định danh" },
  { key: "social", icon: Share2, en: "Social APIs", vi: "API mạng xã hội" },
  { key: "ai", icon: Bot, en: "AI", vi: "AI" },
  { key: "storage", icon: Cloud, en: "Storage & media", vi: "Lưu trữ & media" },
  { key: "messaging", icon: MessageSquare, en: "Messaging", vi: "Nhắn tin" },
];
const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.key, c])) as Record<IntegrationCategory, (typeof CATEGORIES)[number]>;
const catOrder = (k: IntegrationCategory) => CATEGORIES.findIndex((c) => c.key === k);

/* Scene geometry on a 640 × 640 design grid (see .int-scene in globals.css). */
const S = 640;
const C = S / 2;
const RING = 236;
const NODE = 74;
const u = (n: number) => `calc(var(--du) * ${n})`;
/** Two decimals: server and browser trig can differ in the last digits, which breaks hydration. */
const r2 = (n: number) => Math.round(n * 100) / 100;

export function Integrations({ initialItems }: { initialItems: IntegrationItem[] }) {
  const { isAdmin, language, t } = useAppContext();
  const vi = language === "vi";
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<IntegrationCategory | "all">("all");
  const sorted = useMemo(() => [...items].sort((a, b) => catOrder(a.category) - catOrder(b.category) || (a.display_order ?? 0) - (b.display_order ?? 0)), [items]);
  const [selectedId, setSelectedId] = useState<string | null>(sorted[0]?.id ?? null);
  const selected = sorted.find((i) => i.id === selectedId) ?? sorted[0];
  const panelRef = useRef<HTMLElement>(null);

  const [form, setForm] = useState<(Partial<IntegrationItem> & { used_in_input?: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c.key, items.filter((i) => i.category === c.key).length])), [items]) as Record<IntegrationCategory, number>;
  const projectCount = new Set(items.flatMap((i) => toList(i.used_in))).size;

  const select = (id: string, reveal = false) => {
    setSelectedId(id);
    if (reveal && window.matchMedia("(max-width: 1023px)").matches) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const onSceneKey = (e: KeyboardEvent) => {
    if (!sorted.length || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    e.preventDefault();
    const i = sorted.findIndex((x) => x.id === selected?.id);
    const next = sorted[(i + (e.key === "ArrowRight" ? 1 : -1) + sorted.length) % sorted.length];
    setSelectedId(next.id);
    document.getElementById(`int-node-${next.id}`)?.focus();
  };

  /* ── admin ── */
  const openForm = (item?: IntegrationItem) => {
    setError(null);
    setForm(item ? { ...item, used_in_input: toList(item.used_in).join(", ") } : { name: "", category: "payments", description: "", description_vi: "", website_url: "", used_in_input: "" });
  };
  const save = async () => {
    if (!form) return;
    if (!form.name?.trim()) return setError("Name is required.");
    setSaving(true);
    const { used_in_input, id, ...rest } = form;
    const payload = { ...rest, name: form.name.trim(), used_in: toList(used_in_input), ...(!id && { display_order: items.length }) };
    const res = id ? await supabase.from("integrations").update(payload).eq("id", id).select() : await supabase.from("integrations").insert([payload]).select();
    setSaving(false);
    if (res.error || !res.data?.[0]) return setError(res.error?.message ?? "Save failed.");
    const row = res.data[0] as IntegrationItem;
    setItems((list) => (id ? list.map((x) => (x.id === id ? row : x)) : [...list, row]));
    setSelectedId(row.id);
    setForm(null);
  };
  const remove = async () => {
    if (!confirmId) return;
    const { error: err } = await supabase.from("integrations").delete().eq("id", confirmId);
    if (!err) setItems((list) => list.filter((x) => x.id !== confirmId));
    setConfirmId(null);
  };

  return (
    <section className="py-10 font-sans md:py-14">
      <ConfirmModal isOpen={!!confirmId} title="Delete integration" message="Remove this integration?" confirmText="Delete" onConfirm={remove} onCancel={() => setConfirmId(null)} />
      {form && <IntegrationForm form={form} setForm={setForm} onCancel={() => setForm(null)} onSave={save} saving={saving} error={error} setError={setError} />}

      {/* Header */}
      <Link href="/#stack" className="btn-raised mb-6 h-10 gap-2 px-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> {vi ? "Quay lại Stack" : "Back to Stack"}
      </Link>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:mb-8">
        <div className="flex min-w-0 flex-col gap-2">
          <span className="kicker inline-flex items-center gap-2">
            <Plug className="h-3.5 w-3.5" /> 04.1 — {t.nav.integrations}
          </span>
          <h1 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-foreground md:text-5xl">{t.sections.integrationsTitle}</h1>
          <p className="max-w-xl text-sm text-muted-foreground md:text-base">{t.sections.integrationsDesc}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="chip-raised px-2.5 py-1 font-mono text-[11px] font-semibold tracking-widest text-muted-foreground">
            {String(items.length).padStart(2, "0")} {vi ? "dịch vụ" : "services"} · {String(projectCount).padStart(2, "0")} {vi ? "dự án" : "projects"}
          </span>
          {isAdmin && <AddButton onClick={() => openForm()}>{vi ? "Thêm" : "Add"}</AddButton>}
        </div>
      </header>

      {items.length === 0 ? (
        <EmptyWell>{vi ? "Chưa có tích hợp nào." : "No integrations yet."}</EmptyWell>
      ) : (
        <>
          {/* Category chips */}
          <div role="group" aria-label={vi ? "Lọc theo nhóm" : "Filter by category"} className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            <button type="button" onClick={() => setFilter("all")} aria-pressed={filter === "all"} className={cn("btn-raised h-10 shrink-0 px-3.5 text-xs font-semibold sm:text-sm", filter === "all" ? "btn-accent" : "text-foreground/90")}>
              {vi ? "Tất cả" : "All"}
            </button>
            {CATEGORIES.filter((c) => counts[c.key] > 0).map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setFilter(filter === c.key ? "all" : c.key)}
                aria-pressed={filter === c.key}
                className={cn("btn-raised h-10 shrink-0 gap-2 px-3.5 text-xs font-semibold sm:text-sm", filter === c.key ? "btn-accent" : "text-foreground/90")}
              >
                <c.icon className="h-3.5 w-3.5" /> {vi ? c.vi : c.en}
                <span className="font-mono text-[10px] tabular-nums opacity-70">{String(counts[c.key]).padStart(2, "0")}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] lg:gap-8">
            {/* Switchboard */}
            <div className="panel-raised no-hover @container min-w-0 p-3 sm:p-5" style={{ backgroundImage: HATCH_PATTERN }}>
              <Switchboard items={sorted} selectedId={selected?.id} filter={filter} onSelect={select} onKeyDown={onSceneKey} />
            </div>

            {/* Details */}
            {selected && (
              <aside ref={panelRef} aria-live="polite" className="panel-raised no-hover group/admin flex min-w-0 scroll-mt-24 flex-col gap-5 p-5 md:p-6 lg:sticky lg:top-24">
                <div className="flex items-start justify-between gap-3">
                  <span className="tile-raised h-14 w-14 shrink-0">
                    {selected.logo_url ? <Img src={selected.logo_url} alt="" className="h-7 w-7 object-contain opacity-85 brightness-0 dark:invert" /> : <Cable className="h-6 w-6" />}
                  </span>
                  {isAdmin && <AdminActions onEdit={() => openForm(selected)} onDelete={() => setConfirmId(selected.id)} />}
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="kicker inline-flex items-center gap-1.5">
                    {(() => {
                      const Icon = CAT[selected.category]?.icon ?? Plug;
                      return <Icon className="h-3 w-3" />;
                    })()}
                    {vi ? CAT[selected.category]?.vi : CAT[selected.category]?.en}
                  </span>
                  <h2 className="font-display text-2xl font-bold leading-tight tracking-tight text-foreground md:text-3xl">{selected.name}</h2>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{pick(language, selected.description, selected.description_vi)}</p>
                {toList(selected.used_in).length > 0 && (
                  <div className="flex flex-col gap-2.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{vi ? "Dùng trong" : "Shipped in"}</span>
                    <ul className="flex flex-col gap-2">
                      {toList(selected.used_in).map((p) => (
                        <li key={p} className="well-recessed flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-foreground">
                          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--brand-ink))]" /> <span className="min-w-0 truncate">{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-auto flex flex-wrap gap-2.5">
                  <Link href="/#projects" className="btn-raised h-10 px-3.5 font-mono text-xs font-semibold text-foreground">
                    <FolderOpen className="h-3.5 w-3.5" /> {vi ? "Xem dự án" : "See projects"}
                  </Link>
                  {selected.website_url && (
                    <a href={selected.website_url} target="_blank" rel="noreferrer" className="btn-raised btn-accent h-10 px-3.5 font-mono text-xs font-semibold">
                      <ExternalLink className="h-3.5 w-3.5" /> {vi ? "Tài liệu" : "Docs"}
                    </a>
                  )}
                </div>
              </aside>
            )}
          </div>

          {/* Full list, grouped */}
          <div className="mt-8 flex flex-col gap-6 md:mt-10">
            {CATEGORIES.filter((c) => counts[c.key] > 0 && (filter === "all" || filter === c.key)).map((c) => (
              <div key={c.key} className="flex flex-col gap-3">
                <span className="kicker inline-flex items-center gap-2">
                  <c.icon className="h-3.5 w-3.5" /> {vi ? c.vi : c.en} · {String(counts[c.key]).padStart(2, "0")}
                </span>
                <div className="panel-raised no-hover grid grid-cols-1 gap-px overflow-hidden bg-border/60 p-0 sm:grid-cols-2 lg:grid-cols-3">
                  {sorted
                    .filter((i) => i.category === c.key)
                    .map((i) => (
                      <button
                        key={i.id}
                        type="button"
                        onClick={() => select(i.id, true)}
                        aria-pressed={selected?.id === i.id}
                        className={cn("flex min-w-0 items-start gap-3 bg-card p-4 text-left transition-colors hover:bg-[hsl(var(--brand-accent)/0.06)]", selected?.id === i.id && "bg-[hsl(var(--brand-accent)/0.1)]")}
                      >
                        <span className={cn("tile-raised h-10 w-10 shrink-0", selected?.id === i.id && "btn-accent")}>
                          {i.logo_url ? <Img src={i.logo_url} alt="" loading="lazy" className="h-5 w-5 object-contain opacity-85 brightness-0 dark:invert" /> : <Cable className="h-4 w-4" />}
                        </span>
                        <span className="flex min-w-0 flex-col gap-1">
                          <span className="truncate text-sm font-bold text-foreground">{i.name}</span>
                          <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{pick(language, i.description, i.description_vi)}</span>
                          <span className="truncate font-mono text-[10px] text-muted-foreground/80">{toList(i.used_in).join(" · ")}</span>
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/* ───────────────────────── switchboard scene ───────────────────────── */

function Switchboard({
  items,
  selectedId,
  filter,
  onSelect,
  onKeyDown,
}: {
  items: IntegrationItem[];
  selectedId?: string;
  filter: IntegrationCategory | "all";
  onSelect: (id: string) => void;
  onKeyDown: (e: KeyboardEvent) => void;
}) {
  const { language } = useAppContext();
  const vi = language === "vi";
  const n = items.length;
  // Nodes evenly around the ring, starting at 12 o'clock, grouped by category (items arrive sorted).
  const nodes = items.map((it, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { it, a, x: r2(C + RING * Math.cos(a)), y: r2(C + RING * Math.sin(a)) };
  });
  // One label per category, at the mean angle of its nodes, on an inner ring.
  const groups = CATEGORIES.map((c) => {
    const g = nodes.filter((nd) => nd.it.category === c.key);
    if (!g.length) return null;
    const sx = g.reduce((s, nd) => s + Math.cos(nd.a), 0);
    const sy = g.reduce((s, nd) => s + Math.sin(nd.a), 0);
    const a = Math.atan2(sy, sx);
    return { c, x: r2(C + 128 * Math.cos(a)), y: r2(C + 128 * Math.sin(a)) };
  }).filter(Boolean) as { c: (typeof CATEGORIES)[number]; x: number; y: number }[];

  const isOn = (it: IntegrationItem) => filter === "all" || it.category === filter;

  return (
    <div className="desk-scene int-scene relative mx-auto" style={{ width: u(S), height: u(S) }} onKeyDown={onKeyDown}>
      {/* Cables */}
      <svg aria-hidden viewBox={`0 0 ${S} ${S}`} className="absolute inset-0 h-full w-full overflow-visible">
        <circle cx={C} cy={C} r={RING} fill="none" stroke="hsl(var(--foreground) / 0.08)" strokeWidth="1" strokeDasharray="2 6" />
        <circle cx={C} cy={C} r={128} fill="none" stroke="hsl(var(--foreground) / 0.06)" strokeWidth="1" />
        {nodes.map(({ it, a, x, y }) => {
          const active = it.id === selectedId;
          const on = isOn(it);
          // Bend each cable a little sideways so they read as cables, not spokes.
          const mx = r2(C + (RING / 2) * Math.cos(a + 0.35));
          const my = r2(C + (RING / 2) * Math.sin(a + 0.35));
          const d = `M ${C} ${C} Q ${mx} ${my} ${x} ${y}`;
          return (
            <g key={it.id}>
              <path d={d} fill="none" stroke={active ? "hsl(var(--brand-accent))" : "hsl(var(--foreground) / 0.18)"} strokeWidth={active ? 3 : 1.6} strokeLinecap="round" opacity={on ? 1 : 0.25} />
              {active && <path d={d} fill="none" stroke="hsl(var(--on-accent))" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 14" className="int-flow" />}
            </g>
          );
        })}
      </svg>

      {/* Category labels */}
      {groups.map(({ c, x, y }) => (
        <span
          key={c.key}
          aria-hidden
          className={cn("absolute flex -translate-x-1/2 -translate-y-1/2 items-center font-mono font-semibold whitespace-nowrap uppercase transition-opacity", filter !== "all" && filter !== c.key ? "opacity-30" : "text-[hsl(var(--brand-ink))]")}
          style={{ left: u(x), top: u(y), fontSize: u(10), letterSpacing: "0.14em", gap: u(5) }}
        >
          <c.icon style={{ width: u(12), height: u(12) }} /> {vi ? c.vi : c.en}
        </span>
      ))}

      {/* Hub */}
      <div aria-hidden className="desk-b absolute flex flex-col items-center justify-center text-center" style={{ left: u(C - 62), top: u(C - 62), width: u(124), height: u(124), ["--d" as string]: "10", ["--r" as string]: "62", borderRadius: "50%", gap: u(4) } as CSSProperties}>
        <Plug className="text-[hsl(var(--brand-ink))]" style={{ width: u(24), height: u(24) }} />
        <span className="font-mono font-bold uppercase" style={{ fontSize: u(11), letterSpacing: "0.16em" }}>
          Core API
        </span>
        <span className="font-mono text-muted-foreground" style={{ fontSize: u(9) }}>
          {items.length} {vi ? "kết nối" : "links"}
        </span>
      </div>

      {/* Nodes */}
      {nodes.map(({ it, x, y }) => {
        const active = it.id === selectedId;
        return (
          <button
            key={it.id}
            id={`int-node-${it.id}`}
            type="button"
            onClick={() => onSelect(it.id)}
            aria-pressed={active}
            aria-label={it.name}
            title={it.name}
            className={cn("desk-b desk-hit absolute flex flex-col items-center justify-center transition-opacity", active && "desk-lit", !isOn(it) && "opacity-30")}
            style={{ left: u(x - NODE / 2), top: u(y - NODE / 2), width: u(NODE), height: u(NODE), ["--d" as string]: "8", ["--r" as string]: "20", gap: u(5) } as CSSProperties}
          >
            {it.logo_url ? (
              <Img src={it.logo_url} alt="" className="desk-logo" style={{ width: u(26), height: u(26) }} />
            ) : (
              <Cable style={{ width: u(24), height: u(24) }} />
            )}
            <span className="max-w-full truncate font-mono font-semibold" style={{ fontSize: u(8.5), padding: `0 ${u(5)}` }}>
              {it.name.replace(/ (API|2\.0|Cloud Messaging|Bot API)$/, "")}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────────────────────── admin form ───────────────────────── */

function IntegrationForm({
  form,
  setForm,
  onCancel,
  onSave,
  saving,
  error,
  setError,
}: {
  form: Partial<IntegrationItem> & { used_in_input?: string };
  setForm: (f: Partial<IntegrationItem> & { used_in_input?: string }) => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  error: string | null;
  setError: (e: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const set = (key: string) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [key]: e.target.value });
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await uploadToStorage("integrations", file);
    setUploading(false);
    if (!url) return setError("Upload failed.");
    setForm({ ...form, logo_url: url });
  };
  return (
    <AdminForm
      title={form.id ? "Edit integration" : "Add integration"}
      icon={Plug}
      error={error}
      onClose={onCancel}
      actions={<SaveCancel onCancel={onCancel} onSave={onSave} saving={saving} saveLabel="Save integration" />}
    >
      <FormSection index="01" title="Service" className="sm:grid-cols-2">
        <Field label="Name *">
          <input value={form.name || ""} onChange={set("name")} className="field-raised" placeholder="Stripe" />
        </Field>
        <Field label="Category">
          <select value={form.category || "payments"} onChange={set("category")} className="field-raised">
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.en}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Docs / website URL" className="sm:col-span-2">
          <input value={form.website_url || ""} onChange={set("website_url")} className="field-raised" placeholder="https://…" />
        </Field>
      </FormSection>
      <FormSection index="02" title="What I built with it">
        <Field label="Description (EN)">
          <textarea rows={3} value={form.description || ""} onChange={set("description")} className="field-raised resize-y" />
        </Field>
        <Field label="Description (VI)">
          <textarea rows={3} value={form.description_vi || ""} onChange={set("description_vi")} className="field-raised resize-y" />
        </Field>
        <Field label="Used in (project titles, comma-separated)">
          <input value={form.used_in_input || ""} onChange={set("used_in_input")} className="field-raised" />
        </Field>
      </FormSection>
      <FormSection index="03" title="Logo">
        <div className="flex items-center gap-4">
          <span className="tile-raised h-14 w-14 shrink-0 text-muted-foreground">
            {form.logo_url ? <Img src={form.logo_url} alt="Logo preview" className="h-7 w-7 object-contain brightness-0 dark:invert" /> : <Cable className="h-5 w-5" />}
          </span>
          <UploadButton accept="image/*" onChange={upload} uploading={uploading}>
            Upload logo
          </UploadButton>
        </div>
      </FormSection>
    </AdminForm>
  );
}
