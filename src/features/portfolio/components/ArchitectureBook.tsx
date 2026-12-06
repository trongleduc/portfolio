"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { BookOpen, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useAppContext } from "@/utils/providers";
import { pick, toList } from "@/lib/format";
import type { ArchitectureItem } from "@/types/portfolio";
import { Overlay } from "@/components/ui/overlay";
import { Img } from "@/components/ui/img";
import { cn } from "@/lib/utils";

/*
 * The architecture book from the Stack desk, opened over the page.
 *
 * Laptop: a two-page spread. Spread -1 is the closed cover, 0 the contents, then one
 * spread per pattern (left: name + description + where it was used; right: key points).
 * A page turn is a "leaf" hinged on the spine: its front is the page being turned, its
 * back the page that lands on the other side, and the pages under it are already the
 * destination, so the turn reveals them exactly like paper.
 * Phone: one page per spread, turned around its left edge.
 * Arrow keys, swipes, the buttons and the contents list all turn pages.
 */

const FLIP_MS = 720;
const narrowQuery = "(max-width: 767px)";

function useNarrow() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(narrowQuery);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(narrowQuery).matches,
    () => false,
  );
}

type Flip = { dir: 1 | -1; to: number };

export function ArchitectureBook({ items, initial = 0, onClose }: { items: ArchitectureItem[]; initial?: number; onClose: () => void }) {
  const { language } = useAppContext();
  const vi = language === "vi";
  const titleId = useId();
  const narrow = useNarrow();
  const last = items.length; // spreads: -1 cover, 0 contents, 1..n patterns
  const [index, setIndex] = useState(-1);
  const [flip, setFlip] = useState<Flip | null>(null);
  const reduced = useRef(false);

  const turn = (to: number) => {
    if (flip || to === index || to < 0 || to > last) return;
    if (reduced.current) return setIndex(to);
    setFlip({ dir: to > index ? 1 : -1, to });
  };
  const land = () => {
    if (!flip) return;
    setIndex(flip.to);
    setFlip(null);
  };

  // Open the cover shortly after the book appears, straight to `initial` when asked.
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => (reduced.current ? setIndex(initial) : setFlip({ dir: 1, to: initial })), 380);
    return () => window.clearTimeout(id);
  }, [initial]);

  // Arrow keys turn pages.
  const turnRef = useRef(turn);
  const indexRef = useRef(index);
  useEffect(() => {
    turnRef.current = turn;
    indexRef.current = index;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") turnRef.current(indexRef.current + 1);
      if (e.key === "ArrowLeft") turnRef.current(Math.max(0, indexRef.current - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Swipe to turn on touch screens.
  const swipe = useRef<number | null>(null);
  const onPointerDown = (e: ReactPointerEvent) => (swipe.current = e.clientX);
  const onPointerUp = (e: ReactPointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 50) turn(dx < 0 ? index + 1 : Math.max(0, index - 1));
  };

  /* ── page content ── */
  const left = (i: number): ReactNode => {
    if (i < 0) return null;
    if (i === 0) return <IntroPage count={items.length} vi={vi} />;
    return <PatternLeft item={items[i - 1]} n={i} vi={vi} language={language} />;
  };
  const right = (i: number): ReactNode => {
    if (i < 0) return <Cover items={items} vi={vi} />;
    if (i === 0) return <Contents items={items} vi={vi} language={language} onPick={(n) => turn(n)} />;
    return <PatternRight item={items[i - 1]} n={i} vi={vi} language={language} />;
  };
  const single = (i: number): ReactNode =>
    i < 0 ? (
      <Cover items={items} vi={vi} />
    ) : i === 0 ? (
      <Contents items={items} vi={vi} language={language} onPick={(n) => turn(n)} />
    ) : (
      <div className="flex h-full flex-col gap-6">
        <PatternLeft item={items[i - 1]} n={i} vi={vi} language={language} />
        <PatternRight item={items[i - 1]} n={i} vi={vi} language={language} compact />
      </div>
    );

  const current = items[index - 1];
  const label = index < 0 ? (vi ? "Bìa" : "Cover") : index === 0 ? (vi ? "Mục lục" : "Contents") : pick(language, current?.name, current?.name_vi);

  return (
    <Overlay onClose={onClose} labelledBy={titleId} zIndex={130} className="p-3 sm:p-6">
      <div className="flex w-full max-w-[1040px] flex-col items-center gap-4 font-sans">
        {/* Top bar */}
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="tile-raised h-10 w-10 shrink-0 text-[hsl(var(--brand-ink))]">
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="kicker">{vi ? "Sách kiến trúc" : "Architecture book"}</span>
              <h2 id={titleId} className="truncate font-display text-base font-bold text-foreground sm:text-lg">
                {label}
              </h2>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn-raised h-10 w-10 shrink-0 rounded-full" aria-label={vi ? "Đóng sách" : "Close book"}>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* The book */}
        <div
          className={cn("book relative w-full touch-pan-y select-none", narrow ? "book-single" : "book-spread")}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          aria-live="polite"
        >
          {narrow ? (
            <>
              <Page side="single">{single(flip && flip.dir === 1 ? flip.to : index)}</Page>
              {flip && (
                <Leaf dir={flip.dir} side="single" onDone={land} front={single(flip.dir === 1 ? index : flip.to)} back={null} />
              )}
            </>
          ) : (
            <>
              {/* Static pages: already the destination where the leaf uncovers them */}
              <Page side="left" hidden={(flip ? (flip.dir === -1 ? flip.to : index) : index) < 0}>
                {left(flip ? (flip.dir === -1 ? flip.to : index) : index)}
              </Page>
              <Page side="right">{right(flip ? (flip.dir === 1 ? flip.to : index) : index)}</Page>
              {flip && (
                <Leaf
                  dir={flip.dir}
                  side={flip.dir === 1 ? "right" : "left"}
                  onDone={land}
                  front={flip.dir === 1 ? right(index) : left(index)}
                  back={flip.dir === 1 ? left(flip.to) : right(flip.to)}
                  cover={flip.dir === 1 && index < 0}
                />
              )}
              {(index >= 0 || flip) && <span aria-hidden className="book-gutter" />}
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex w-full items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => turn(index - 1)}
            disabled={index <= 0 || !!flip}
            className="btn-raised h-11 gap-2 px-4 font-mono text-xs font-semibold uppercase tracking-wider text-foreground"
          >
            <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">{vi ? "Trang trước" : "Previous"}</span>
          </button>
          <div className="flex min-w-0 items-center gap-1.5" role="group" aria-label={vi ? "Trang" : "Pages"}>
            {Array.from({ length: last + 1 }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => turn(i)}
                aria-label={i === 0 ? (vi ? "Mục lục" : "Contents") : pick(language, items[i - 1].name, items[i - 1].name_vi)}
                aria-current={i === index}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  i === index ? "w-6 bg-[hsl(var(--brand-accent))]" : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/60",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => turn(index + 1)}
            disabled={index >= last || !!flip}
            className="btn-raised btn-accent h-11 gap-2 px-4 font-mono text-xs font-semibold uppercase tracking-wider"
          >
            <span className="hidden sm:inline">{vi ? "Trang sau" : "Next"}</span> <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">{vi ? "← → để lật trang · Esc để đóng" : "← → to turn pages · Esc to close"}</p>
      </div>
    </Overlay>
  );
}

/* ───────────────────────── book parts ───────────────────────── */

function Page({ side, hidden, children }: { side: "left" | "right" | "single"; hidden?: boolean; children: ReactNode }) {
  return (
    <div aria-hidden={hidden} className={cn("book-page", `book-page-${side}`, hidden && "invisible")}>
      <div className="book-page-inner">{children}</div>
    </div>
  );
}

/** The sheet being turned: hinged on the spine (spread) or on the left edge (single page). */
function Leaf({
  dir,
  side,
  front,
  back,
  cover,
  onDone,
}: {
  dir: 1 | -1;
  side: "left" | "right" | "single";
  front: ReactNode;
  back: ReactNode;
  cover?: boolean;
  onDone: () => void;
}) {
  // Fallback in case animationend never fires (tab hidden mid-turn).
  useEffect(() => {
    const id = window.setTimeout(onDone, FLIP_MS + 200);
    return () => window.clearTimeout(id);
  }, [onDone]);
  const anim = side === "single" ? (dir === 1 ? "book-turn-single-fwd" : "book-turn-single-back") : dir === 1 ? "book-turn-fwd" : "book-turn-back";
  return (
    <div className={cn("book-leaf", `book-leaf-${side}`, anim)} style={{ animationDuration: `${FLIP_MS}ms` }} onAnimationEnd={onDone}>
      <div className={cn("book-face book-face-front", cover && "book-face-cover")}>
        <div className="book-page-inner">{front}</div>
      </div>
      <div className="book-face book-face-back">
        <div className="book-page-inner">{back}</div>
      </div>
    </div>
  );
}

function Cover({ items, vi }: { items: ArchitectureItem[]; vi: boolean }) {
  return (
    <div className="book-cover flex h-full flex-col justify-between">
      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.3em] opacity-80">Vol. 01 · Le Duc Trong</span>
      <div className="flex flex-col gap-3">
        <span className="font-display text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">{vi ? "Kiến trúc" : "Architecture"}</span>
        <span className="text-sm opacity-85">{vi ? "Ghi chép về các mẫu thiết kế mình dùng hằng ngày" : "Field notes on the patterns I build with"}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <span key={it.id} className="book-cover-chip">
            {it.logo_url && <Img src={it.logo_url} alt="" className="h-4 w-4 object-contain" />}
            {it.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function IntroPage({ count, vi }: { count: number; vi: boolean }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex flex-col gap-3">
        <span className="kicker">Ex libris</span>
        <p className="font-display text-2xl font-bold leading-tight text-foreground sm:text-3xl">
          {vi ? "Kiến trúc là những quyết định khó thay đổi về sau." : "Architecture is the set of decisions that are hard to change later."}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {vi
            ? "Mỗi trang là một mẫu mình đã áp dụng trong dự án thật: ý tưởng chính, cách mình triển khai và dự án đã dùng nó."
            : "Each spread is a pattern I have applied in real projects: the core idea, how I implement it and where it shipped."}
        </p>
      </div>
      <div className="flex items-end justify-between font-mono text-[11px] text-muted-foreground">
        <span>
          {String(count).padStart(2, "0")} {vi ? "mẫu kiến trúc" : "patterns"}
        </span>
        <span>i</span>
      </div>
    </div>
  );
}

function Contents({ items, vi, language, onPick }: { items: ArchitectureItem[]; vi: boolean; language: "en" | "vi"; onPick: (n: number) => void }) {
  return (
    <div className="flex h-full flex-col gap-5">
      <span className="kicker">{vi ? "Mục lục" : "Contents"}</span>
      <ol className="flex flex-col">
        {items.map((it, i) => (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => onPick(i + 1)}
              onPointerDown={(e) => e.stopPropagation()}
              className="group flex w-full items-baseline gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-[hsl(var(--brand-accent)/0.1)]"
            >
              <span className="font-mono text-xs font-semibold text-[hsl(var(--brand-ink))]">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-base font-bold text-foreground group-hover:text-[hsl(var(--brand-ink))]">{pick(language, it.name, it.name_vi)}</span>
              <span aria-hidden className="mx-1 min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-muted-foreground/40" />
              <span className="font-mono text-xs text-muted-foreground">{(i + 1) * 2}</span>
            </button>
          </li>
        ))}
      </ol>
      <span className="mt-auto self-end font-mono text-[11px] text-muted-foreground">ii</span>
    </div>
  );
}

function PatternLeft({ item, n, vi, language }: { item: ArchitectureItem; n: number; vi: boolean; language: "en" | "vi" }) {
  const used = toList(item.used_in);
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          {vi ? "Chương" : "Chapter"} {String(n).padStart(2, "0")}
        </span>
        {item.logo_url && (
          <span className="tile-raised h-11 w-11">
            <Img src={item.logo_url} alt="" className="h-5 w-5 object-contain opacity-80 brightness-0 dark:invert" />
          </span>
        )}
      </div>
      <h3 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">{pick(language, item.name, item.name_vi)}</h3>
      <p className="book-dropcap text-sm leading-relaxed text-foreground/85 sm:text-[15px]">{pick(language, item.description, item.description_vi)}</p>
      {used.length > 0 && (
        <div className="mt-auto flex flex-col gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{vi ? "Đã áp dụng trong" : "Applied in"}</span>
          <div className="flex flex-wrap gap-1.5">
            {used.map((u) => (
              <span key={u} className="chip-raised px-2.5 py-1 font-mono text-[11px] text-foreground/85">
                {u}
              </span>
            ))}
          </div>
        </div>
      )}
      <span className="self-start font-mono text-[11px] text-muted-foreground">{n * 2}</span>
    </div>
  );
}

function PatternRight({ item, n, vi, language, compact }: { item: ArchitectureItem; n: number; vi: boolean; language: "en" | "vi"; compact?: boolean }) {
  const en = toList(item.points);
  const vis = toList(item.points_vi);
  const points = vi && vis.length ? vis : en;
  return (
    <div className="flex h-full flex-col gap-4">
      {!compact && <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{pick(language, item.name, item.name_vi)}</span>}
      <span className="kicker">{vi ? "Điểm chính" : "Key points"}</span>
      <ol className="flex flex-col gap-3">
        {points.map((p, i) => (
          <li key={p} className="flex items-start gap-3">
            <span className="chip-raised mt-0.5 h-7 w-7 shrink-0 justify-center font-mono text-[11px] font-bold text-[hsl(var(--brand-ink))]">{i + 1}</span>
            <span className="text-sm leading-relaxed text-foreground/85">{p}</span>
          </li>
        ))}
      </ol>
      {!compact && <LayerSketch />}
      {!compact && <span className="mt-auto self-end font-mono text-[11px] text-muted-foreground">{n * 2 + 1}</span>}
    </div>
  );
}

/** Margin doodle: concentric layers, like a pencil sketch in the corner of the page. */
function LayerSketch() {
  return (
    <svg aria-hidden viewBox="0 0 160 90" className="mt-auto h-20 w-36 self-center text-muted-foreground/40">
      {[40, 30, 20, 10].map((r, i) => (
        <ellipse key={r} cx="80" cy="45" rx={r * 1.8} ry={r} fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray={i % 2 ? "3 3" : undefined} />
      ))}
      <path d="M10 45h20M130 45h20" stroke="currentColor" strokeWidth="1.2" markerEnd="none" />
    </svg>
  );
}
