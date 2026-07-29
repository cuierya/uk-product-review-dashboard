import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { reportData } from "./data/reportData";

type DataRow = Record<string, string | number | boolean | null>;
type Option = { value: string; label: string };
type ProductStrategyReason = { issue: string; reason: string; count: number; share: number; responsibility: string };

const rows = <T extends readonly unknown[]>(value: T) => value as unknown as DataRow[];
const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);
const fmt = (value: unknown, digits = 0) => num(value).toLocaleString("zh-CN", { maximumFractionDigits: digits });
const rate = (value: unknown) => num(value).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (value: unknown, digits = 1) => `${(num(value) * 100).toFixed(digits)}%`;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const quadrantColor: Record<string, string> = {
  ????: "#ef5b4b",
  ????: "#f4a340",
  ????: "#5966ff",
  ????: "#a5aec1",
};

const issueColor: Record<string, string> = {
  ????: "#5966ff",
  ????: "#31d7a1",
  ????: "#a5aec1",
  ?????: "#f4a340",
  ?????: "#8b72f6",
  ???: "#ef7aa8",
  ????: "#3494ff",
  ????: "#38bfa0",
  ?????: "#d18a58",
  ????: "#68b8e8",
  ?????: "#ef5b4b",
  ????: "#d9deeb",
};

const donutPalette = [
  "#5966ff", "#31d7a1", "#3494ff", "#8b72f6", "#f4a340", "#ef7aa8", "#38bfa0", "#6b7ff2",
  "#57b8ff", "#7edfc2", "#a58cf6", "#f4b55c", "#7991ff", "#52c9a9", "#6db6ee", "#b09af3",
  "#f1c36b", "#8aa1ff", "#76d8bc", "#83c5ef", "#baa7ef", "#d9a36c", "#9aabcf", "#c2cae0",
  "#8ea0bd", "#b4bed2", "#95a7c4", "#cbd2e2", "#a7b4ca", "#d9deeb", "#bac4d6",
];

function Icon({ name }: { name: "arrow" | "alert" | "check" | "source" | "filter" | "info" }) {
  const paths = {
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    alert: <path d="M12 9v4m0 4h.01M10.3 3.7 2.4 17.4A1.8 1.8 0 0 0 4 20h16a1.8 1.8 0 0 0 1.6-2.6L13.7 3.7a2 2 0 0 0-3.4 0Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    source: <path d="M4 6h16M4 12h16M4 18h10" />,
    filter: <path d="M4 5h16l-6.3 7.1V18l-3.4 1v-6.9L4 5Z" />,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">{paths[name]}</svg>;
}

function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className="h-full w-full">
      <defs>
        <linearGradient id="brand-accent" x1="0" x2="1">
          <stop stopColor="#9582e8" />
          <stop offset="1" stopColor="#ee8d81" />
        </linearGradient>
        <clipPath id="brand-clip">
          <rect width="64" height="64" rx="13" />
        </clipPath>
      </defs>
      <g clipPath="url(#brand-clip)">
        <rect width="64" height="64" fill="#282335" />
        <rect width="64" height="5" fill="url(#brand-accent)" />
      </g>
      <path d="M45 20c-3.5-4-7.8-6-13-6-10.5 0-18 7.8-18 18s7.5 18 18 18c5.2 0 9.5-2 13-6" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="square" transform="translate(5.75 5.75) scale(.82)" />
    </svg>
  );
}

const moduleLinks = [
  ["overview", "??"], ["conclusions", "????"], ["recommendations", "????"], ["products", "????"], ["causes", "????"], ["monthly", "????"],
  ["actions", "????"], ["trust", "???"],
];

function Header() {
  return (
    <header className="bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1480px] min-w-0 items-center justify-between gap-3 px-5 py-3.5 lg:px-10">
        <a href="#overview" className="flex min-w-0 items-center gap-3" aria-label="??????">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-xl shadow-[0_8px_22px_rgba(40,35,53,.2)]"><BrandMark /></span>
          <span className="min-w-0"><span className="block truncate text-sm font-semibold text-ink">????????</span><span className="block text-[11px] tracking-[0.1em] text-slate-500">MAR?APR 2026</span></span>
        </a>
        <a href="#actions" aria-label="??????" className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-700 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(89,102,255,.22)] transition hover:bg-cyan-800 focus:outline-none focus:ring-2 focus:ring-cyan-700 focus:ring-offset-2 sm:h-auto sm:w-auto sm:px-4 sm:py-2"><span className="hidden sm:inline">????</span><Icon name="arrow" /></a>
      </div>
    </header>
  );
}

function ModuleNav() {
  return (
    <nav aria-label="????" className="border-b border-[#e3e8f5] bg-white/98 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1480px] items-center gap-1 overflow-x-auto px-5 py-2 [scrollbar-width:none] lg:px-10 [&::-webkit-scrollbar]:hidden">
        {moduleLinks.map(([id, label], index) => <a key={id} href={`#${id}`} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-700 ${index === 0 ? "bg-[#eef0ff] text-cyan-800" : "text-slate-600 hover:bg-[#f4f6ff] hover:text-cyan-800"}`}>{label}</a>)}
      </div>
    </nav>
  );
}

function ModuleRail() {
  return (
    <aside aria-label="??????" className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1 rounded-2xl bg-white/95 p-2 shadow-[0_16px_42px_rgba(58,73,148,.13)] backdrop-blur min-[1600px]:flex">
      {moduleLinks.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-xl px-3 py-2 text-[11px] font-semibold text-slate-500 transition hover:bg-[#eef0ff] hover:text-cyan-800 focus:outline-none focus:ring-2 focus:ring-cyan-700">{label}</a>)}
    </aside>
  );
}

function SelectControl({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  return (
    <label className="flex w-[168px] min-w-[168px] flex-none items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-[0_6px_18px_rgba(58,73,148,.07)]">
      <span className="shrink-0 text-[10px] font-bold tracking-wide text-slate-400">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="min-w-0 flex-1 cursor-pointer bg-transparent text-xs font-semibold text-ink outline-none">
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function FilterBar({ month, product, issue, reason, months, products, issues, reasons, onMonth, onProduct, onIssue, onReason, onReset, resultCount }: {
  month: string; product: string; issue: string; reason: string; months: Option[]; products: Option[]; issues: Option[]; reasons: Option[];
  onMonth: (value: string) => void; onProduct: (value: string) => void; onIssue: (value: string) => void; onReason: (value: string) => void; onReset: () => void; resultCount: number;
}) {
  const active = month !== "all" || product !== "all" || issue !== "all" || reason !== "all";
  return (
    <div className="border-b border-[#e3e8f5] bg-[#eef1ff]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1480px] items-center gap-2 overflow-x-auto whitespace-nowrap px-5 py-3 [scrollbar-width:none] lg:px-10 [&::-webkit-scrollbar]:hidden">
        <span className="mr-1 inline-flex shrink-0 items-center gap-2 text-xs font-bold text-ink"><Icon name="filter" />??</span>
        <SelectControl label="??" value={month} options={months} onChange={onMonth} />
        <SelectControl label="??" value={product} options={products} onChange={onProduct} />
        <SelectControl label="????" value={issue} options={issues} onChange={onIssue} />
        <SelectControl label="????" value={reason} options={reasons} onChange={onReason} />
        <span className="ml-auto shrink-0 text-[11px] text-slate-500">??{fmt(resultCount)}???</span>
        <button type="button" disabled={!active} onClick={onReset} className="shrink-0 rounded-xl bg-white px-3 py-2 text-[11px] font-semibold text-cyan-800 shadow-[0_6px_18px_rgba(58,73,148,.07)] transition hover:bg-[#f8f9ff] disabled:cursor-not-allowed disabled:opacity-35">??</button>
      </div>
    </div>
  );
}

function SectionTitle({ eyebrow: _eyebrow, title, description, dark = false }: { eyebrow: string; title: string; description: string; dark?: boolean }) {
  return (
    <div className="mb-8 max-w-4xl">
      <h2 className={`text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] md:text-4xl ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      <p className={`mt-4 max-w-3xl text-sm leading-7 md:text-base ${dark ? "text-slate-200" : "text-slate-600"}`}>{description}</p>
    </div>
  );
}

function KpiCard({ label, value, note, tone = "default" }: { label: string; value: string; note: string; tone?: "default" | "risk" | "amber" }) {
  const lead = tone === "risk";
  const surface = lead ? "bg-gradient-to-br from-[#765dff] via-[#5966ff] to-[#3447f2] text-white" : tone === "amber" ? "bg-[#effbf7]" : "bg-white";
  const accent = lead ? "text-white" : tone === "amber" ? "text-[#149b78]" : "text-ink";
  return <div className={`relative min-h-[148px] overflow-hidden rounded-2xl p-5 shadow-[0_16px_42px_rgba(58,73,148,.09)] ${surface}`}><div className={`absolute -right-8 -top-9 h-24 w-24 rounded-full ${lead ? "bg-white/10" : tone === "amber" ? "bg-[#31d7a1]/10" : "bg-[#5966ff]/[.07]"}`} /><p className={`relative text-xs font-semibold tracking-wide ${lead ? "text-white/80" : "text-slate-500"}`}>{label}</p><p className={`relative mt-3 text-3xl font-semibold tabular-nums ${accent}`}>{value}</p><p className={`relative mt-2 text-xs leading-5 ${lead ? "text-white/75" : "text-slate-500"}`}>{note}</p></div>;
}

function ChartInsight({ text }: { text: string }) {
  return <div className="mb-5 rounded-xl bg-[#eef0ff] px-4 py-3"><p className="text-[10px] font-bold tracking-[0.1em] text-cyan-800">???? ? 3?4???</p><p className="mt-1 text-xs leading-6 text-slate-700">{text}</p></div>;
}

function MetricGlossary({ overallRate }: { overallRate: number }) {
  return (
    <details className="mt-5 rounded-2xl bg-[#eef0ff] p-5">
      <summary title="????" className="group flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-cyan-700"><span className="text-cyan-700"><Icon name="info" /></span>????<span className="ml-auto rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-cyan-800 opacity-0 shadow-sm transition group-hover:opacity-100 group-focus:opacity-100">????</span></summary>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div><p className="text-xs font-bold text-cyan-800">?????</p><p className="mt-1 text-xs leading-6 text-slate-600">????????? ? ???????????2.0?????????????2????????{rate(overallRate)}?</p></div>
        <div><p className="text-xs font-bold text-cyan-800">????</p><p className="mt-1 text-xs leading-6 text-slate-600">??????????? ? ?????????????2.0????????????????????????????????</p></div>
      </div>
    </details>
  );
}

const conclusionItems = [
  {
    title: "?????????????????",
    bullets: ["???????????????780???????????73.2%?", "?????313???29.4%????????????????", "??????????????????????????"],
  },
  {
    title: "??????????????",
    bullets: ["???????379???35.6%????????211???19.8%?", "???????55.3%?????????????", "???????????????????????????????????????"],
  },
  {
    title: "??????????????",
    bullets: ["??????????????????????????????????", "????300ML???????????????????????????????", "?????????????????????????????"],
  },
];

const actionItems = [
  { priority: "P0", timing: "1??", target: "??????", owner: "???????????", action: "??200???????????????100%?????????????????", metrics: "?????100%???????85%???????100%", output: "?????????????" },
  { priority: "P0", timing: "2??", target: "????????300ML????????", owner: "???????????", action: "????????????????????????/???????????????????", metrics: "???????/????????????", output: "?????????????????" },
  { priority: "P0", timing: "2?4?", target: "??????????????????", owner: "???????????", action: "??????????????????????????????????????????????????", metrics: "?????????????????/???", output: "????????????????" },
  { priority: "P0", timing: "2?3?", target: "????300ML???????????????500ml???????", owner: "???????????????", action: "???????????????????1/3/7??????????????????", metrics: "??????????/???????????/????", output: "????????????????" },
  { priority: "P1", timing: "2??", target: "???????", owner: "?????????", action: "????????????SKU??????????????????????????????", metrics: "??/SKU/??/??????????95%", output: "??????????????" },
  { priority: "P1", timing: "4??", target: "197???????", owner: "?????????", action: "??????????????????????SKU?????????", metrics: "????????90%???????????????", output: "???????????" },
  { priority: "P1", timing: "4??", target: "??????????", owner: "?????????????", action: "?????????BOM??????/??30?????29?????/??25??", metrics: "??/????????????????????", output: "????????????????" },
  { priority: "P2", timing: "4?8?", target: "??????????", owner: "??????????", action: "????????????????????????????????????????????", metrics: "?????????????????????????", output: "???????????????" },
];

function ConclusionsSection() {
  const tones = ["bg-[#eef0ff]", "bg-[#effbf7]", "bg-[#eef8ff]"];
  const markers = ["marker:text-cyan-700", "marker:text-[#22ad85]", "marker:text-[#3494ff]"];
  return <motion.section {...{ initial: false, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } }} id="conclusions" className="mx-auto max-w-[1480px] scroll-mt-36 px-5 py-14 lg:px-10"><SectionTitle eyebrow="MANAGEMENT CONCLUSIONS" title="????" description="????????2026?3?4???????????????" /><div className="grid gap-4 lg:grid-cols-3">{conclusionItems.map((item, index) => <article key={item.title} className={`relative overflow-hidden rounded-2xl p-6 shadow-[0_16px_42px_rgba(58,73,148,.08)] sm:p-7 ${tones[index]}`}><span className="absolute right-5 top-3 text-5xl font-semibold tracking-[-0.04em] text-white/70">0{index + 1}</span><div className="relative"><span className="inline-flex rounded-lg bg-white/80 px-3 py-1 text-[10px] font-bold tracking-[0.08em] text-cyan-800">???? {index + 1}</span><h3 className="mt-5 max-w-[22rem] text-xl font-semibold leading-snug text-ink">{item.title}</h3><ul className={`mt-4 list-disc space-y-2.5 pl-5 text-sm leading-7 text-slate-600 ${markers[index]}`}>{item.bullets.map((bullet) => <li key={bullet} className="pl-1">{bullet}</li>)}</ul></div></article>)}</div></motion.section>;
}

function RecommendationsSection() {
  return <motion.section {...{ initial: false, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } }} id="recommendations" className="scroll-mt-36 bg-[#eef0ff] py-14"><div className="mx-auto max-w-[1480px] px-5 lg:px-10"><SectionTitle eyebrow="ACTION PLAN" title="????" description="?????????????????????????????????????????" /><div className="mb-3 flex items-center justify-between gap-4 lg:hidden"><p className="text-xs leading-6 text-slate-500">???????????????</p><span className="shrink-0 rounded-lg bg-white px-3 py-1 text-[10px] font-semibold text-cyan-800 shadow-sm">?{actionItems.length}?</span></div><div className="max-w-full overflow-x-auto rounded-2xl bg-white shadow-[0_16px_42px_rgba(58,73,148,.09)]"><table className="w-full min-w-[1310px] border-collapse text-left"><caption className="sr-only">2026?3?4?????????????</caption><colgroup><col className="w-[76px]" /><col className="w-[88px]" /><col className="w-[190px]" /><col className="w-[170px]" /><col className="w-[330px]" /><col className="w-[230px]" /><col className="w-[226px]" /></colgroup><thead><tr className="bg-gradient-to-r from-[#3447f2] to-[#5966ff] text-[11px] font-bold leading-6 tracking-[0.06em] text-white"><th scope="col" className="sticky left-0 z-10 bg-[#3447f2] px-4 py-4">???</th><th scope="col" className="px-4 py-4">??</th><th scope="col" className="px-4 py-4">????</th><th scope="col" className="px-4 py-4">??????</th><th scope="col" className="px-4 py-4">????</th><th scope="col" className="bg-[#4d55dc] px-4 py-4">????</th><th scope="col" className="px-4 py-4">????</th></tr></thead><tbody className="divide-y divide-[#e7eaf5]">{actionItems.map((item, index) => { const rowTone = index % 2 ? "bg-[#fafbff]" : "bg-white"; return <tr key={`${item.priority}-${index}`} className={`${rowTone} align-top transition-colors hover:bg-[#f2f4ff]`}><td className={`sticky left-0 z-[1] px-4 py-5 ${rowTone}`}><span className={`inline-flex min-w-10 justify-center rounded-lg px-2.5 py-1 text-xs font-bold leading-6 ${item.priority === "P0" ? "bg-risk text-white" : item.priority === "P1" ? "bg-amber/15 text-[#9a601d]" : "bg-[#eef0ff] text-cyan-800"}`}>{item.priority}</span></td><td className="px-4 py-5 text-sm font-semibold leading-7 text-ink">{item.timing}</td><td className="px-4 py-5 text-sm font-semibold leading-7 text-ink">{item.target}</td><td className="px-4 py-5 text-sm font-semibold leading-7 text-cyan-800">{item.owner}</td><td className="px-4 py-5 text-sm leading-7 text-slate-700">{item.action}</td><td className="bg-[#f1f2ff] px-4 py-5 text-sm font-medium leading-7 text-slate-700">{item.metrics}</td><td className="px-4 py-5 text-sm font-medium leading-7 text-cyan-800">{item.output}</td></tr>; })}</tbody></table></div><div className="mt-4 flex flex-col gap-2 text-xs leading-6 text-slate-500 sm:flex-row sm:items-start sm:justify-between"><p>??????????????????????????????????????????</p><p className="shrink-0 font-semibold text-cyan-800">?????2026?3?4?</p></div></div></motion.section>;
}

function BarRanking({ data, valueKey, unit, maxItems = 10, onSelect, selectedKey }: { data: DataRow[]; valueKey: string; unit: string; maxItems?: number; onSelect?: (row: DataRow) => void; selectedKey?: string }) {
  const shown = data.slice(0, maxItems);
  const max = Math.max(...shown.map((row) => num(row[valueKey])), 1);
  if (!shown.length) return <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">???????????????</p>;
  return <div className="space-y-2" aria-label={`??${valueKey}??`}>{shown.map((row, index) => <button type="button" key={String(row.productId)} aria-pressed={selectedKey === String(row.productId)} onClick={() => onSelect?.(row)} className={`grid w-full min-w-0 grid-cols-[minmax(92px,180px)_1fr_auto] items-center gap-3 rounded-lg px-2 py-1.5 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-700 ${selectedKey === String(row.productId) ? "bg-[#eef0ff]" : "hover:bg-[#f6f7ff]"}`}><div className="min-w-0 text-right"><span className="mr-2 text-[10px] tabular-nums text-slate-400">{String(index + 1).padStart(2, "0")}</span><span className="inline-block max-w-[135px] truncate align-bottom text-xs font-medium text-slate-700 sm:max-w-[180px]" title={String(row.productName)}>{row.productName}</span></div><div className="h-6 overflow-hidden rounded-md bg-[#edf0f8]"><div className={`h-full rounded-md ${index < 3 ? "bg-gradient-to-r from-[#5966ff] to-[#7281ff]" : "bg-[#31d7a1]"}`} style={{ width: `${Math.max((num(row[valueKey]) / max) * 100, 2)}%` }} /></div><span className="w-16 text-right text-xs font-semibold tabular-nums text-ink">{valueKey.includes("rate") ? rate(row[valueKey]) : fmt(row[valueKey])}{unit}</span></button>)}</div>;
}

function DonutChart({ data, emptyText, centerLabel = "????", onSelect, selectedKey }: { data: DataRow[]; emptyText: string; centerLabel?: string; onSelect?: (row: DataRow) => void; selectedKey?: string }) {
  const positive = data.filter((row) => num(row.value) > 0);
  const total = positive.reduce((sum, row) => sum + num(row.value), 0);
  const [activeIndex, setActiveIndex] = useState(0);
  useEffect(() => setActiveIndex(0), [data]);
  if (!positive.length || total <= 0) return <p className="rounded-xl bg-slate-50 p-6 text-sm text-slate-500">{emptyText}</p>;
  const active = positive[clamp(activeIndex, 0, positive.length - 1)];
  let offset = 0;
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[280px_1fr]">
      <div className="relative mx-auto h-[270px] w-[270px]">
        <svg viewBox="0 0 220 220" className="h-full w-full" role="img" aria-label={`${centerLabel}??`}>
          <circle cx="110" cy="110" r="78" fill="none" stroke="#e8eef2" strokeWidth="28" />
          {positive.map((row, index) => {
            const share = num(row.value) / total;
            const currentOffset = offset;
            offset += share;
            return <circle key={String(row.key)} cx="110" cy="110" r="78" pathLength="100" fill="none" stroke={donutPalette[index % donutPalette.length]} strokeWidth={index === activeIndex || selectedKey === String(row.key) ? 34 : 28} strokeDasharray={`${share * 100} ${100 - share * 100}`} strokeDashoffset={-currentOffset * 100} strokeLinecap="butt" transform="rotate(-90 110 110)" className="cursor-pointer transition-all focus:outline-none" tabIndex={0} onMouseEnter={() => setActiveIndex(index)} onFocus={() => setActiveIndex(index)} onClick={() => onSelect?.(row)}><title>{`${row.label}: ${fmt(row.value)}????${pct(share)}`}</title></circle>;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center px-14 text-center"><p className="line-clamp-2 text-xs font-semibold text-slate-600">{active.label}</p><p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{fmt(active.value)}</p><p className="text-[11px] text-slate-500">{pct(num(active.value) / total)}</p></div>
      </div>
      <div className="max-h-[280px] space-y-1 overflow-y-auto pr-2">
        {positive.map((row, index) => <button key={String(row.key)} type="button" aria-pressed={selectedKey === String(row.key)} onMouseEnter={() => setActiveIndex(index)} onFocus={() => setActiveIndex(index)} onClick={() => { setActiveIndex(index); onSelect?.(row); }} className={`grid w-full grid-cols-[12px_1fr_auto_auto] items-center gap-2 rounded-lg px-2 py-2 text-left text-xs transition ${index === activeIndex || selectedKey === String(row.key) ? "bg-slate-100 text-ink" : "text-slate-600 hover:bg-slate-50"}`}><i className="h-2.5 w-2.5 rounded-sm" style={{ background: donutPalette[index % donutPalette.length] }} /><span className="truncate" title={String(row.label)}>{row.label}</span><span className="font-semibold tabular-nums">{fmt(row.value)}?</span><span className="w-12 text-right tabular-nums text-slate-400">{pct(num(row.value) / total)}</span></button>)}
      </div>
    </div>
  );
}

function ScatterQuadrant({ data, insightText, onSelect, selectedKey }: { data: DataRow[]; insightText: string; onSelect?: (row: DataRow) => void; selectedKey?: string }) {
  const width = 860, height = 470;
  const pad = { left: 72, right: 28, top: 28, bottom: 54 };
  const [activeId, setActiveId] = useState(String(data[0]?.productId ?? ""));
  useEffect(() => setActiveId(String(data[0]?.productId ?? "")), [data]);
  if (!data.length) return <div><ChartInsight text={insightText} /><p className="rounded-xl bg-slate-50 p-6 text-sm text-slate-500">???????????????</p></div>;
  const xMax = Math.max(...data.map((r) => num(r.rate))) * 1.1 || 1;
  const yMax = Math.max(...data.map((r) => num(r.count))) * 1.1 || 1;
  const sortedX = data.map((r) => num(r.rate)).sort((a, b) => a - b), sortedY = data.map((r) => num(r.count)).sort((a, b) => a - b);
  const xMedian = sortedX[Math.floor(sortedX.length / 2)] ?? 0, yMedian = sortedY[Math.floor(sortedY.length / 2)] ?? 0;
  const x = (v: number) => pad.left + (v / xMax) * (width - pad.left - pad.right);
  const y = (v: number) => height - pad.bottom - (v / yMax) * (height - pad.top - pad.bottom);
  const active = data.find((row) => String(row.productId) === activeId) ?? data[0];
  const topLabels = new Set([...data].sort((a, b) => num(b.count) - num(a.count)).slice(0, 5).map((r) => String(r.productId)));
  return (
    <div className="w-full overflow-hidden rounded-2xl bg-[#f8f9ff] p-3 sm:p-4">
      <ChartInsight text={insightText} />
      <div className="mb-3 flex min-h-[62px] flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-xs shadow-[0_8px_24px_rgba(58,73,148,.06)]"><div><p className="font-semibold text-ink">{active.productName}</p><p className="mt-1 text-slate-400">{active.aliases && active.aliases !== active.productName ? `?????${active.aliases}` : "?????????????"}</p></div><div className="flex flex-wrap gap-4 text-slate-600"><span>?? <b className="text-ink">{fmt(active.count)}?</b></span><span>?? <b className="text-ink">{pct(active.share)}</b></span><span>??? <b className="text-ink">{rate(active.rate)}</b></span><span>?? <b className="text-ink">{fmt(active.sales)}</b></span></div></div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="????????????????">
        <rect x={pad.left} y={pad.top} width={width - pad.left - pad.right} height={height - pad.top - pad.bottom} rx="16" fill="#f8fafc" />
        {[0, .25, .5, .75, 1].map((t) => <g key={t}><line x1={pad.left} x2={width - pad.right} y1={y(yMax * t)} y2={y(yMax * t)} stroke="#e3e8f5" /><text x={pad.left - 12} y={y(yMax * t) + 4} textAnchor="end" fontSize="11" fill="#718391">{Math.round(yMax * t)}</text></g>)}
        <line x1={x(xMedian)} x2={x(xMedian)} y1={pad.top} y2={height - pad.bottom} stroke="#6f8796" strokeDasharray="6 6" /><line x1={pad.left} x2={width - pad.right} y1={y(yMedian)} y2={y(yMedian)} stroke="#6f8796" strokeDasharray="6 6" />
        <text x={x(xMedian) + 7} y={pad.top + 15} fontSize="11" fontWeight="700" fill="#526775" style={{ paintOrder: "stroke", stroke: "#f8fafc", strokeWidth: 4 }}>???? {rate(xMedian)}</text>
        <text x={width - pad.right - 8} y={y(yMedian) - 9} textAnchor="end" fontSize="11" fontWeight="700" fill="#526775" style={{ paintOrder: "stroke", stroke: "#f8fafc", strokeWidth: 4 }}>????? {fmt(yMedian)}?</text>
        {data.map((row) => { const cx = x(num(row.rate)), cy = y(num(row.count)), radius = 5 + Math.sqrt(num(row.sales)) / 38, id = String(row.productId), quadrant = `${num(row.rate) >= xMedian ? "??" : "??"}${num(row.count) >= yMedian ? "??" : "??"}`, selected = id === selectedKey; return <g key={id} tabIndex={0} className="cursor-pointer focus:outline-none" onMouseEnter={() => setActiveId(id)} onFocus={() => setActiveId(id)} onClick={() => onSelect?.(row)}><circle cx={cx} cy={cy} r={Math.min(radius, 18)} fill={quadrantColor[quadrant] ?? "#92a5b3"} fillOpacity={id === activeId || selected ? 1 : .78} stroke={id === activeId || selected ? "#0b2033" : "white"} strokeWidth={id === activeId || selected ? 3 : 2}><title>{`${row.productName}???${fmt(row.count)}????${pct(row.share)}????${rate(row.rate)}`}</title></circle>{topLabels.has(id) && <text x={Math.min(cx + 10, width - 150)} y={cy - 9} fontSize="11" fontWeight="600" fill="#0b2033">{row.productName}</text>}</g>; })}
        <text x={width / 2} y={height - 12} textAnchor="middle" fontSize="12" fontWeight="600" fill="#526775">?????? ?</text><text x="16" y={height / 2} textAnchor="middle" fontSize="12" fontWeight="600" fill="#526775" transform={`rotate(-90 16 ${height / 2})`}>??? ?</text>
      </svg>
      <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[11px] text-slate-600">{Object.entries(quadrantColor).map(([label, color]) => <span key={label} className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{label}</span>)}</div>
    </div>
  );
}

function MonthlyComparison({ data, insightText }: { data: DataRow[]; insightText: string }) {
  const max = Math.max(...data.map((r) => num(r.rate)), 1);
  if (!data.length) return <div><ChartInsight text={insightText} /><p className="text-sm text-slate-500">??????????????</p></div>;
  return <div><ChartInsight text={insightText} /><div className="grid gap-5 sm:grid-cols-2">{data.map((row, index) => <div key={String(row.month)} className={`rounded-2xl p-5 ${index === 0 ? "bg-[#eef0ff]" : "bg-[#effbf7]"}`}><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.1em] text-cyan-700">{row.label}</p><p className="mt-2 text-3xl font-semibold tabular-nums text-ink">{rate(row.rate)}</p><p className="text-xs text-slate-500">??????</p></div><div className="text-right text-xs leading-6 text-slate-500"><p>?? <b className="text-slate-800">{fmt(row.sales)}</b></p><p>?? <b className="text-slate-800">{fmt(row.count)}</b></p></div></div><div className="mt-5 h-2.5 rounded-full bg-white"><div className={`h-full rounded-full ${index === 0 ? "bg-cyan-700" : "bg-[#31d7a1]"}`} style={{ width: `${(num(row.rate) / max) * 100}%` }} /></div></div>)}</div></div>;
}

function IssueMix({ data, insightText, onSelectIssue, selectedIssue }: { data: DataRow[]; insightText: string; onSelectIssue?: (issue: string) => void; selectedIssue?: string }) {
  const months = [...new Set(data.map((row) => String(row.month)))];
  if (!months.length) return <div><ChartInsight text={insightText} /><p className="text-sm text-slate-500">????????????????</p></div>;
  return <div className="space-y-5"><ChartInsight text={insightText} />{months.map((month) => { const items = data.filter((row) => row.month === month), total = items.reduce((sum, row) => sum + num(row.value), 0); return <div key={month}><div className="mb-2 flex justify-between text-xs font-semibold text-slate-700"><span>{month === "2026-03" ? "3?" : "4?"}</span><span>{fmt(total)}?</span></div><div className="flex h-10 overflow-hidden rounded-xl" aria-label={`${month}??????`}>{items.map((row) => <button type="button" key={String(row.issue)} aria-pressed={selectedIssue === String(row.issue)} onClick={() => onSelectIssue?.(String(row.issue))} className={`h-full cursor-pointer border-0 p-0 transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white ${selectedIssue === String(row.issue) ? "ring-2 ring-inset ring-white" : ""}`} title={`${row.issue}: ${pct(num(row.value) / total)}`} style={{ width: `${(num(row.value) / total) * 100}%`, background: issueColor[String(row.issue)] ?? "#d9e1e6" }} />)}</div></div>; })}<div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-slate-600">{[...new Set(data.map((row) => String(row.issue)))].map((label) => <button type="button" key={label} onClick={() => onSelectIssue?.(label)} className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 transition hover:bg-slate-100"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: issueColor[label] ?? "#d9e1e6" }} />{label}</button>)}</div></div>;
}

function DailyTrend({ data, insightText }: { data: DataRow[]; insightText: string }) {
  const width = 1000, height = 360, pad = { left: 52, right: 22, top: 25, bottom: 52 };
  const [activeIndex, setActiveIndex] = useState(Math.max(data.length - 1, 0));
  useEffect(() => setActiveIndex(Math.max(data.length - 1, 0)), [data]);
  if (!data.length) return <div><ChartInsight text={insightText} /><p className="rounded-xl bg-slate-50 p-6 text-sm text-slate-500">????????????????</p></div>;
  const maxY = Math.max(...data.flatMap((row) => [num(row.oneStar), num(row.twoStar)]), 1);
  const x = (index: number) => pad.left + (index / Math.max(data.length - 1, 1)) * (width - pad.left - pad.right);
  const y = (value: number) => height - pad.bottom - (value / maxY) * (height - pad.top - pad.bottom);
  const path = (field: "oneStar" | "twoStar") => {
    const points = data.map((row, index) => ({ x: x(index), y: y(num(row[field])) }));
    if (points.length < 2) return points.length ? `M${points[0].x},${points[0].y}` : "";
    const commands = [`M${points[0].x},${points[0].y}`];
    for (let index = 0; index < points.length - 1; index += 1) {
      const p0 = points[index - 1] ?? points[index], p1 = points[index], p2 = points[index + 1], p3 = points[index + 2] ?? p2;
      const minY = Math.min(p1.y, p2.y), maxY = Math.max(p1.y, p2.y);
      const cp1x = p1.x + (p2.x - p0.x) / 6, cp1y = clamp(p1.y + (p2.y - p0.y) / 6, minY, maxY);
      const cp2x = p2.x - (p3.x - p1.x) / 6, cp2y = clamp(p2.y - (p3.y - p1.y) / 6, minY, maxY);
      commands.push(`C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`);
    }
    return commands.join(" ");
  };
  const active = data[clamp(activeIndex, 0, data.length - 1)];
  return (
    <div className="dashboard-card p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold text-ink">??????</p><p className="mt-1 text-xs text-slate-500">?????????????0</p></div><div className="flex gap-4 text-xs"><span className="inline-flex items-center gap-2 text-slate-600"><i className="h-0.5 w-5 bg-risk" />1?</span><span className="inline-flex items-center gap-2 text-slate-600"><i className="h-0.5 w-5 bg-cyan-700" />2?</span></div></div>
      <ChartInsight text={insightText} />
      <div className="mb-2 rounded-xl bg-slate-50 px-4 py-2 text-xs text-slate-600"><b className="text-ink">{active.date}</b><span className="ml-5">1? <b className="text-risk">{fmt(active.oneStar)}?</b></span><span className="ml-5">2? <b className="text-cyan-700">{fmt(active.twoStar)}?</b></span><span className="ml-5">?? <b className="text-ink">{fmt(num(active.oneStar) + num(active.twoStar))}?</b></span></div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="??1??2???????">
        {[0, .25, .5, .75, 1].map((t) => <g key={t}><line x1={pad.left} x2={width - pad.right} y1={y(maxY * t)} y2={y(maxY * t)} stroke="#e1e8ed" /><text x={pad.left - 10} y={y(maxY * t) + 4} textAnchor="end" fontSize="10" fill="#718391">{Math.round(maxY * t)}</text></g>)}
        <path d={path("oneStar")} fill="none" stroke="#ef5b4b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d={path("twoStar")} fill="none" stroke="#5966ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1={x(activeIndex)} x2={x(activeIndex)} y1={pad.top} y2={height - pad.bottom} stroke="#172033" strokeDasharray="4 4" opacity=".45" /><circle cx={x(activeIndex)} cy={y(num(active.oneStar))} r="5" fill="#ef5b4b" stroke="white" strokeWidth="2" /><circle cx={x(activeIndex)} cy={y(num(active.twoStar))} r="5" fill="#5966ff" stroke="white" strokeWidth="2" />
        {data.map((row, index) => <g key={String(row.date)}><rect x={x(index) - Math.max((width - pad.left - pad.right) / data.length / 2, 3)} y={pad.top} width={Math.max((width - pad.left - pad.right) / data.length, 6)} height={height - pad.top - pad.bottom} fill="transparent" className="cursor-crosshair" tabIndex={0} onMouseEnter={() => setActiveIndex(index)} onFocus={() => setActiveIndex(index)}><title>{`${row.date}?1?${fmt(row.oneStar)}??2?${fmt(row.twoStar)}?`}</title></rect>{index % 7 === 0 && <text x={x(index)} y={height - 23} textAnchor="middle" fontSize="10" fill="#718391">{String(row.date).slice(5)}</text>}</g>)}
      </svg>
    </div>
  );
}

function CompactTable({ columns, data, onRowSelect, selectedRowKey }: { columns: { key: string; label: string; format?: (value: unknown) => string }[]; data: DataRow[]; onRowSelect?: (row: DataRow) => void; selectedRowKey?: string }) {
  return <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_16px_42px_rgba(58,73,148,.08)]"><table className="w-full min-w-[960px] border-collapse text-left text-xs"><thead className="bg-[#eef0ff] text-cyan-800"><tr>{columns.map((c) => <th key={c.key} className="border-b border-[#e3e8f5] px-4 py-3 font-semibold">{c.label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{data.map((row, index) => { const rowKey = String(row.productId ?? row[columns[0].key]); return <tr key={`${rowKey}-${index}`} tabIndex={onRowSelect ? 0 : undefined} onClick={() => onRowSelect?.(row)} onKeyDown={(event) => { if (onRowSelect && (event.key === "Enter" || event.key === " ")) onRowSelect(row); }} className={`align-top transition ${onRowSelect ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-cyan-700" : ""} ${selectedRowKey === rowKey ? "bg-[#eef0ff]" : "hover:bg-[#f6f7ff]"}`}>{columns.map((c) => <td key={c.key} className="max-w-[360px] px-4 py-3 leading-5 text-slate-700">{c.format ? c.format(row[c.key]) : String(row[c.key] ?? "?")}</td>)}</tr>; })}</tbody></table></div>;
}

const osmStrategies = [
  {
    id: "01",
    category: "????",
    title: "???????????",
    scope: "????????????",
    owner: "?????? ? ????????",
    objective: ["8???????????????????????20%?", "?????/?????????????????25%?", "????????/?????????"],
    baselines: ["???????1.30 ? ???1.00 ? ???2.43", "????????300ML 2.24 ? ???????2.17"],
    strategy: ["???????????????????????????????????", "????????????1/3/7????????????????????", "??????????SKU???????????????????", "?????????????????????????????????"],
    measurement: ["??????????????SKU???????????????", "?????????????????????????????", "?????????????/???????????????????"],
  },
  {
    id: "02",
    category: "????",
    title: "?????????????",
    scope: "??? ? ????300ML ? ??? ? ??????????????",
    owner: "?????? ? ???????",
    objective: ["8???????????????????20%?", "?????????????????????????", "??????????????????????"],
    baselines: ["??????? ? ?3?4?????20%", "????????? ? 100%"],
    strategy: ["???????????????????/?????????????????", "??????????????????????????", "??????????????????????????", "???????FAQ???????????????????????"],
    measurement: ["??????A/B????????????????????????", "?????????/?????????????????FAQ????", "??????????????????????????????????"],
  },
  {
    id: "03",
    category: "????????",
    title: "??????????????????",
    scope: "????/?? ? ??? ? ???/?? ? ????",
    owner: "????? ? ??????????",
    objective: ["????????????8????????30%?", "??BOM???????100%?????????????95%???", "?????????????100%?????"],
    baselines: ["????/??30?", "???29? ? ???/??25?"],
    strategy: ["?SKU???????????????????????", "????????BOM??????????????????", "?????????????????????????????????", "??????????????????????????"],
    measurement: ["????/?????????????????????????", "????????????????????????????????", "???????????????????????????????"],
  },
  {
    id: "04",
    category: "???????",
    title: "?????????????",
    scope: "???? ? ?? ? SKU ? ?? ? ????",
    owner: "?????? ? ?????????????",
    objective: ["??200??????????????85%?", "???????18.5%??10%????????????90%???", "???SKU???????????????95%???"],
    baselines: ["?????141? ? ???????38?", "200???????????"],
    strategy: ["?????????????????????????????????", "??????????????????????????????????", "??????????????????????????????????", "??????????????????????????????"],
    measurement: ["?????????????????????????????????????", "????????????????????????????????", "??????????????????????????????"],
  },
];

function productStrategyCopy(issue: string, reason: string) {
  if (reason.includes("??") || reason.includes("??") || issue === "????") return {
    category: "????",
    owner: "?????? ? ????",
    validate: "???????????????????????????????????????????????",
    optimize: "????????????????????????????????????????",
  };
  if (issue === "????") return {
    category: "????",
    owner: "?????? ? ????????",
    validate: "??????????????2/12/24/48?????????????????????????",
    optimize: "????????????????????????????????????????",
  };
  if (issue === "?????") return {
    category: "????",
    owner: "?????? ? ???????",
    validate: "??????????????????????????????????????????",
    optimize: "???????????????????????????????????????",
  };
  if (issue === "?????" || issue === "????") return {
    category: "????????",
    owner: "????? ? ???????",
    validate: "?????????????????????????????????????",
    optimize: "?????????????????????????????????????????",
  };
  if (issue === "???" || issue === "????") return {
    category: "????????",
    owner: "?????? ? ?????",
    validate: "?SKU??????????????????????????????????????",
    optimize: "??BOM???????????????????????????????????",
  };
  return {
    category: "???????",
    owner: "?????? ? ???????",
    validate: "????????????SKU???????????????????????????????",
    optimize: "????????????????????????????????????????",
  };
}

function ProductOsmStrategy({ productName, sales, count, currentRate, reasons }: { productName: string; sales: number; count: number; currentRate: number; reasons: ProductStrategyReason[] }) {
  const leadIssue = reasons[0]?.issue ?? "????";
  const isScent = leadIssue === "????";
  return <div className="space-y-5 rounded-[2rem] border border-white/10 bg-[#102b3b] p-4 shadow-[0_24px_70px_rgba(7,30,45,.22)] sm:p-6 lg:p-8"><div className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#0b2033] text-white lg:grid-cols-[1.4fr_.6fr]"><div className="p-6 sm:p-8"><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300">PRODUCT OSM ? CURRENT PRODUCT FILTER</p><h3 className="mt-3 text-2xl font-semibold leading-snug sm:text-3xl">{productName}</h3><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">??????3?4???????????????????????????????????????</p></div><div className="grid grid-cols-3 border-t border-white/10 lg:border-l lg:border-t-0 lg:grid-cols-1"><div className="p-4 sm:p-5"><p className="text-[10px] text-slate-400">??</p><p className="mt-1 text-xl font-semibold">{fmt(sales)}</p></div><div className="border-l border-white/10 p-4 sm:p-5 lg:border-l-0 lg:border-t"><p className="text-[10px] text-slate-400">??</p><p className="mt-1 text-xl font-semibold">{fmt(count)}?</p></div><div className="border-l border-white/10 p-4 sm:p-5 lg:border-l-0 lg:border-t"><p className="text-[10px] text-slate-400">???</p><p className="mt-1 text-xl font-semibold">{rate(currentRate)}</p></div></div></div><div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]"><section className="overflow-hidden rounded-2xl border border-[#f2c7bc] bg-[#fff5f1]"><div className="flex items-center gap-3 bg-risk px-5 py-4 text-white"><span className="text-3xl font-semibold">O</span><span className="text-xs font-bold tracking-[0.12em]">OBJECTIVE ? ??</span></div><div className="p-5"><h4 className="text-xl font-semibold text-ink">8???????????</h4><div className="mt-5 space-y-3"><div className="rounded-xl bg-white p-4"><p className="text-xs text-slate-500">??????</p><p className="mt-2 text-lg font-semibold text-risk">{rate(currentRate)} ? ?{rate(currentRate * .8)}</p></div><div className="rounded-xl bg-white p-4"><p className="text-xs text-slate-500">????</p><p className="mt-2 text-base font-semibold leading-6 text-ink">{reasons[0]?.reason ?? "???????"}</p><p className="mt-1 text-xs text-slate-500">?????????????25%</p></div><div className="rounded-xl bg-white p-4"><p className="text-xs text-slate-500">????</p><p className="mt-2 text-sm font-semibold leading-6 text-ink">{isScent ? "????????/??????" : "??????????????????"}</p></div></div><p className="mt-4 text-xs leading-6 text-slate-500">???????????????? cohort ????????</p></div></section><div className="space-y-5"><section className="overflow-hidden rounded-2xl border border-[#acd7dc] bg-[#eef8f8]"><div className="flex items-center gap-3 bg-cyan-700 px-5 py-4 text-white"><span className="text-3xl font-semibold">S</span><span className="text-xs font-bold tracking-[0.12em]">STRATEGY ? ??</span></div><div className="space-y-4 p-5">{reasons.length ? reasons.map((reason, index) => { const copy = productStrategyCopy(reason.issue, reason.reason); return <article key={`${reason.issue}-${reason.reason}`} className="rounded-2xl border border-cyan-900/10 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold text-cyan-800">{copy.category} ? ?? {index + 1}</p><h4 className="mt-2 text-xl font-semibold text-ink">{reason.reason}</h4><p className="mt-2 text-sm leading-6 text-slate-500">{reason.issue} ? {fmt(reason.count)}? ? ??????{pct(reason.share)}</p></div><div className="min-w-[210px] rounded-xl bg-cyan-50 px-4 py-3"><p className="text-[10px] font-bold tracking-wide text-cyan-700">??????</p><p className="mt-1 text-sm font-semibold leading-6 text-cyan-950">{copy.owner}</p><p className="mt-2 text-[10px] leading-5 text-slate-500">?????{reason.responsibility}</p></div></div><div className="mt-4 grid gap-3 lg:grid-cols-2"><div className="rounded-xl border-l-4 border-risk bg-[#fff8f5] p-4"><p className="text-xs font-bold text-risk">????</p><p className="mt-2 text-sm leading-7 text-slate-700">{copy.validate}</p></div><div className="rounded-xl border-l-4 border-cyan-700 bg-[#f4faf9] p-4"><p className="text-xs font-bold text-cyan-800">????</p><p className="mt-2 text-sm leading-7 text-slate-700">{copy.optimize}</p></div></div></article>; }) : <p className="rounded-xl bg-white p-5 text-sm leading-7 text-slate-600">??????????????????????????</p>}</div></section><section className="overflow-hidden rounded-2xl border border-[#d6c9e8] bg-[#f6f2fb]"><div className="flex items-center gap-3 bg-[#6c568f] px-5 py-4 text-white"><span className="text-3xl font-semibold">M</span><span className="text-xs font-bold tracking-[0.12em]">MEASUREMENT ? ??</span></div><ol className="grid gap-3 p-5 lg:grid-cols-3">{["????????? cohort??????SKU?????????", "????????????????????????????", "??????????????????????????????"].map((text, index) => <li key={text} className="flex gap-3 rounded-xl bg-white p-4"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#6c568f]/10 text-xs font-bold text-[#6c568f]">{index + 1}</span><p className="text-sm leading-7 text-slate-700">{text}</p></li>)}</ol></section></div></div><p className="px-1 text-[11px] leading-6 text-slate-300">????????????????????????????????????????????????????</p></div>;
}

function OsmStrategyFramework() {
  return <div className="space-y-6 rounded-[2rem] border border-white/10 bg-[#102b3b] p-4 shadow-[0_24px_70px_rgba(7,30,45,.22)] sm:p-6 lg:p-8"><div className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#0b2033] text-white lg:grid-cols-[1.4fr_.6fr]"><div className="p-6 sm:p-8"><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300">OSM STRATEGY ? MAR?APR BASELINE</p><h3 className="mt-3 max-w-3xl text-2xl font-semibold leading-snug sm:text-3xl">??????????????????</h3><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">??????3?4??????????????????????????????????????????????????</p></div><div className="grid grid-cols-3 border-t border-white/10 lg:border-l lg:border-t-0 lg:grid-cols-1"><div className="p-4 sm:p-5"><p className="text-[10px] text-slate-400">????</p><p className="mt-1 text-xl font-semibold">4?</p></div><div className="border-l border-white/10 p-4 sm:p-5 lg:border-l-0 lg:border-t"><p className="text-[10px] text-slate-400">????</p><p className="mt-1 text-xl font-semibold">8?</p></div><div className="border-l border-white/10 p-4 sm:p-5 lg:border-l-0 lg:border-t"><p className="text-[10px] text-slate-400">????</p><p className="mt-1 text-sm font-semibold sm:text-base">?????</p></div></div></div>{osmStrategies.map((item) => <article key={item.id} className="overflow-hidden rounded-3xl border border-white/10 bg-[#f7faf9] shadow-sm"><header className="grid gap-4 border-b border-slate-200 bg-white px-5 py-6 md:grid-cols-[80px_1fr_auto] md:items-center sm:px-7"><span className="text-4xl font-semibold tracking-[-0.06em] text-slate-200">{item.id}</span><div><p className="text-[10px] font-bold tracking-[0.14em] text-cyan-700">OSM CATEGORY ? {item.category}</p><h3 className="mt-1 text-xl font-semibold text-ink sm:text-2xl">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">?????{item.scope}</p></div><div className="rounded-xl bg-cyan-50 px-4 py-3"><p className="text-[10px] font-bold tracking-wide text-cyan-700">??????</p><p className="mt-1 text-sm font-semibold leading-6 text-cyan-950">{item.owner}</p></div></header><div className="grid gap-4 p-4 sm:p-6 xl:grid-cols-3"><section className="overflow-hidden rounded-2xl border border-[#f2c7bc] bg-[#fff5f1]"><div className="flex items-center gap-3 bg-risk px-5 py-4 text-white"><span className="text-3xl font-semibold">O</span><span className="text-xs font-bold tracking-[0.12em]">OBJECTIVE ? ??</span></div><div className="p-5"><ul className="list-disc space-y-3 pl-5 text-sm leading-7 text-slate-700 marker:text-risk">{item.objective.map((text) => <li key={text} className="pl-1">{text}</li>)}</ul><div className="mt-5 space-y-2 border-t border-risk/15 pt-4">{item.baselines.map((text) => <p key={text} className="rounded-xl bg-white px-4 py-3 text-sm font-semibold leading-6 text-risk">{text}</p>)}</div><p className="mt-4 text-xs leading-6 text-slate-500">?????????????????? cohort ????????</p></div></section><section className="overflow-hidden rounded-2xl border border-[#acd7dc] bg-[#eef8f8]"><div className="flex items-center gap-3 bg-cyan-700 px-5 py-4 text-white"><span className="text-3xl font-semibold">S</span><span className="text-xs font-bold tracking-[0.12em]">STRATEGY ? ??</span></div><ol className="space-y-3 p-5">{item.strategy.map((text, index) => <li key={text} className="flex gap-3 rounded-xl bg-white p-4"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cyan-700/10 text-xs font-bold text-cyan-800">{index + 1}</span><p className="text-sm leading-7 text-slate-700">{text}</p></li>)}</ol></section><section className="overflow-hidden rounded-2xl border border-[#d6c9e8] bg-[#f6f2fb]"><div className="flex items-center gap-3 bg-[#6c568f] px-5 py-4 text-white"><span className="text-3xl font-semibold">M</span><span className="text-xs font-bold tracking-[0.12em]">MEASUREMENT ? ??</span></div><ol className="space-y-3 p-5">{item.measurement.map((text, index) => <li key={text} className="flex gap-3 rounded-xl bg-white p-4"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#6c568f]/10 text-xs font-bold text-[#6c568f]">{index + 1}</span><p className="text-sm leading-7 text-slate-700">{text}</p></li>)}</ol><div className="mx-5 mb-5 rounded-xl border border-[#6c568f]/15 bg-white/70 p-4 text-xs leading-6 text-slate-600"><b className="text-ink">???????</b>?????????????????????????????</div></section></div></article>)}<p className="px-1 text-[11px] leading-6 text-slate-300">????????????????????????????????????????????????????</p></div>;
}

function dateRange(start: string, end: string): string[] {
  const result: string[] = [], current = new Date(`${start}T00:00:00Z`), last = new Date(`${end}T00:00:00Z`);
  while (current <= last) { result.push(current.toISOString().slice(0, 10)); current.setUTCDate(current.getUTCDate() + 1); }
  return result;
}

function App() {
  const reduceMotion = useReducedMotion();
  const reviewFacts = rows(reportData.reviewFacts), salesFacts = rows(reportData.salesFacts), productNameRows = rows(reportData.productNames);
  const priorityMeta = new Map(rows(reportData.priorityProducts).map((row) => [String(row["Product ID"]), row]));
  const [monthFilter, setMonthFilter] = useState("all"), [productFilter, setProductFilter] = useState("all"), [issueFilter, setIssueFilter] = useState("all"), [reasonFilter, setReasonFilter] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState(String(reportData.priorityProducts[0]?.["Product ID"] ?? ""));
  const [strategyMode, setStrategyMode] = useState<"product" | "comprehensive">("comprehensive");
  const reveal = reduceMotion ? {} : { initial: false as const, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: .3 } };

  useEffect(() => setStrategyMode(productFilter === "all" ? "comprehensive" : "product"), [productFilter]);

  const monthOptions: Option[] = [{ value: "all", label: "????" }, { value: "2026-03", label: "2026?3?" }, { value: "2026-04", label: "2026?4?" }];
  const productOptions: Option[] = [{ value: "all", label: "????" }, ...productNameRows.map((row) => ({ value: String(row.productId), label: String(row.productName) })).sort((a, b) => a.label.localeCompare(b.label, "zh-CN"))];
  const issueOptions: Option[] = [{ value: "all", label: "??????" }, ...[...new Set(reviewFacts.map((row) => String(row.primaryIssue)))].sort().map((value) => ({ value, label: value }))];
  const reasonOptions: Option[] = [{ value: "all", label: "??????" }, ...[...new Set(reviewFacts.filter((row) => issueFilter === "all" || row.primaryIssue === issueFilter).map((row) => String(row.reason)))].sort().map((value) => ({ value, label: value }))];

  const filteredReviews = useMemo(() => reviewFacts.filter((row) => (monthFilter === "all" || row.month === monthFilter) && (productFilter === "all" || row.productId === productFilter) && (issueFilter === "all" || row.primaryIssue === issueFilter) && (reasonFilter === "all" || row.reason === reasonFilter)), [reviewFacts, monthFilter, productFilter, issueFilter, reasonFilter]);
  const filteredSales = useMemo(() => salesFacts.filter((row) => (monthFilter === "all" || row.month === monthFilter) && (productFilter === "all" || row.productId === productFilter)), [salesFacts, monthFilter, productFilter]);
  const totalSales = filteredSales.reduce((sum, row) => sum + num(row.sales), 0), totalReviews = filteredReviews.length, overallRate = totalSales ? totalReviews / totalSales * 100 : 0;

  const productAgg = useMemo<DataRow[]>(() => {
    const nameMap = new Map(productNameRows.map((row) => [String(row.productId), row]));
    const salesMap = new Map<string, number>(), reviewMap = new Map<string, DataRow[]>();
    filteredSales.forEach((row) => salesMap.set(String(row.productId), (salesMap.get(String(row.productId)) ?? 0) + num(row.sales)));
    filteredReviews.forEach((row) => { const id = String(row.productId); reviewMap.set(id, [...(reviewMap.get(id) ?? []), row]); });
    const ids = [...new Set([...salesMap.keys(), ...reviewMap.keys()])];
    const preliminary = ids.map((id) => { const reviews = reviewMap.get(id) ?? [], sales = salesMap.get(id) ?? 0, name = nameMap.get(id); const issueCounts = new Map<string, number>(), responsibilityCounts = new Map<string, number>(); reviews.forEach((r) => { issueCounts.set(String(r.primaryIssue), (issueCounts.get(String(r.primaryIssue)) ?? 0) + 1); responsibilityCounts.set(String(r.responsibility), (responsibilityCounts.get(String(r.responsibility)) ?? 0) + 1); }); const topIssue = [...issueCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "???", topResponsibility = [...responsibilityCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "????"; return { productId: id, productName: String(name?.productName ?? id), aliases: String(name?.productAliases ?? ""), sales, count: reviews.length, share: totalReviews ? reviews.length / totalReviews : 0, rate: sales ? reviews.length / sales * 100 : 0, oneStar: reviews.filter((r) => r.star === "1?").length, twoStar: reviews.filter((r) => r.star === "2?").length, topIssue, topResponsibility, priority: String(priorityMeta.get(id)?.["?????"] ?? "????") } as DataRow; });
    const validRates = preliminary.filter((r) => num(r.sales) > 0).map((r) => num(r.rate)).sort((a, b) => a - b), counts = preliminary.map((r) => num(r.count)).sort((a, b) => a - b);
    const rateMedian = validRates[Math.floor(validRates.length / 2)] ?? 0, countMedian = counts[Math.floor(counts.length / 2)] ?? 0;
    return preliminary.map<DataRow>((row) => ({ ...row, quadrant: `${num(row.rate) >= rateMedian ? "??" : "??"}${num(row.count) >= countMedian ? "??" : "??"}` })).sort((a, b) => num(b.count) - num(a.count));
  }, [filteredReviews, filteredSales, productNameRows, totalReviews]);

  const monthFocusReviews = reviewFacts.filter((row) => monthFilter === "all" || row.month === monthFilter), monthFocusSales = salesFacts.filter((row) => monthFilter === "all" || row.month === monthFilter);
  const monthFocusReviewCounts = new Map<string, number>(), monthFocusSalesCounts = new Map<string, number>();
  monthFocusReviews.forEach((row) => monthFocusReviewCounts.set(String(row.productId), (monthFocusReviewCounts.get(String(row.productId)) ?? 0) + 1));
  monthFocusSales.forEach((row) => monthFocusSalesCounts.set(String(row.productId), (monthFocusSalesCounts.get(String(row.productId)) ?? 0) + num(row.sales)));
  const monthFocusProducts = [...priorityMeta.entries()].filter(([, meta]) => meta["?????"] !== "????").map(([productId]) => {
    const count = monthFocusReviewCounts.get(productId) ?? 0, sales = monthFocusSalesCounts.get(productId) ?? 0;
    return { productId, productName: String(productNameRows.find((row) => String(row.productId) === productId)?.productName ?? productId), count, rate: sales ? count / sales * 100 : 0 };
  }).filter((row) => row.count > 0).sort((a, b) => b.count - a.count || b.rate - a.rate).slice(0, 3);
  const monthFocusHeading = monthFilter === "all" ? "3?4?????" : "??????";
  const monthFocusText = monthFocusProducts.length ? `${monthFocusProducts.map((row) => row.productName).join("?")}??` : "????????";

  const fullNameMap = new Map(productNameRows.map((row) => [String(row.productId), String(row.productName)]));
  const fullSalesMap = new Map<string, number>(), fullReviewMap = new Map<string, DataRow[]>();
  salesFacts.forEach((row) => fullSalesMap.set(String(row.productId), (fullSalesMap.get(String(row.productId)) ?? 0) + num(row.sales)));
  reviewFacts.forEach((row) => { const id = String(row.productId); fullReviewMap.set(id, [...(fullReviewMap.get(id) ?? []), row]); });
  const fullProductRows = [...new Set([...fullSalesMap.keys(), ...fullReviewMap.keys()])].map((id) => { const reviews = fullReviewMap.get(id) ?? [], sales = fullSalesMap.get(id) ?? 0; return { productId: id, productName: fullNameMap.get(id) ?? id, sales, count: reviews.length, share: reviewFacts.length ? reviews.length / reviewFacts.length : 0, rate: sales ? reviews.length / sales * 100 : 0 } as DataRow; }).sort((a, b) => num(b.count) - num(a.count));
  const fullLeadingRateProduct = fullProductRows.filter((row) => num(row.sales) >= 500 && num(row.count) > 0).sort((a, b) => num(b.rate) - num(a.rate))[0];
  const fullLeadingScaleProduct = fullProductRows.find((row) => num(row.count) > 0);
  const fullScatterRows = fullProductRows.filter((row) => num(row.sales) > 0 && num(row.count) > 0);
  const fullRateValues = fullScatterRows.map((row) => num(row.rate)).sort((a, b) => a - b), fullCountValues = fullScatterRows.map((row) => num(row.count)).sort((a, b) => a - b);
  const fullRateMedian = fullRateValues[Math.floor(fullRateValues.length / 2)] ?? 0, fullCountMedian = fullCountValues[Math.floor(fullCountValues.length / 2)] ?? 0;
  const fullHighHigh = fullScatterRows.filter((row) => num(row.rate) >= fullRateMedian && num(row.count) >= fullCountMedian).sort((a, b) => num(b.count) - num(a.count));
  const fullCategoryCounts = new Map<string, number>(); reviewFacts.forEach((row) => fullCategoryCounts.set(String(row.primaryIssue), (fullCategoryCounts.get(String(row.primaryIssue)) ?? 0) + 1));
  const fullLeadingCategory = [...fullCategoryCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const fullMonthlyRows = ["2026-03", "2026-04"].map((month) => { const reviews = reviewFacts.filter((row) => row.month === month), sales = salesFacts.filter((row) => row.month === month).reduce((sum, row) => sum + num(row.sales), 0); return { month, label: month === "2026-03" ? "3?" : "4?", count: reviews.length, sales, rate: sales ? reviews.length / sales * 100 : 0 } as DataRow; });
  const fullHighestMonth = [...fullMonthlyRows].sort((a, b) => num(b.rate) - num(a.rate))[0];
  const fullDailyCounts = new Map<string, { oneStar: number; twoStar: number }>(); reviewFacts.forEach((row) => { const date = String(row.date), current = fullDailyCounts.get(date) ?? { oneStar: 0, twoStar: 0 }; if (row.star === "1?") current.oneStar += 1; if (row.star === "2?") current.twoStar += 1; fullDailyCounts.set(date, current); });
  const fullDailyPeak = [...fullDailyCounts.entries()].map(([date, value]) => ({ date, ...value })).sort((a, b) => b.oneStar + b.twoStar - a.oneStar - a.twoStar)[0];
  const rateInsightText = fullLeadingRateProduct ? `${fullLeadingRateProduct.productName}????${rate(fullLeadingRateProduct.rate)}?????3?4????????` : "3?4?????????????";
  const scaleInsightText = fullLeadingScaleProduct ? `${fullLeadingScaleProduct.productName}??${fmt(fullLeadingScaleProduct.count)}?????3?4????${pct(fullLeadingScaleProduct.share)}????????` : "3?4????????";
  const scatterInsightText = fullHighHigh.length ? `3?4?????????${fmt(fullHighHigh.length)}????${fullHighHigh[0].productName}?${fmt(fullHighHigh[0].count)}???????????????` : "3?4??????????????????????";
  const categoryInsightText = fullLeadingCategory ? `${fullLeadingCategory[0]}?${fmt(fullLeadingCategory[1])}???3?4????${pct(fullLeadingCategory[1] / reviewFacts.length)}????????????` : "3?4??????????";
  const monthlyInsightText = fullHighestMonth ? `${fullHighestMonth.label}???????${rate(fullHighestMonth.rate)}??3?4?????????????` : "3?4????????";
  const dailyInsightText = fullDailyPeak ? `${fullDailyPeak.date}?3?4???????${fmt(fullDailyPeak.oneStar + fullDailyPeak.twoStar)}????1?${fmt(fullDailyPeak.oneStar)}??2?${fmt(fullDailyPeak.twoStar)}??` : "3?4??????????";
  const strategyProductRow = productFilter === "all" ? undefined : fullProductRows.find((row) => String(row.productId) === productFilter);
  const strategyProductFacts = productFilter === "all" ? [] : reviewFacts.filter((row) => String(row.productId) === productFilter);
  const strategyReasonMap = new Map<string, DataRow[]>();
  strategyProductFacts.filter((row) => row.causeStatus === "???" && !["????", "??", "????"].includes(String(row.primaryIssue))).forEach((row) => {
    const key = `${row.primaryIssue}|||${row.reason}`;
    strategyReasonMap.set(key, [...(strategyReasonMap.get(key) ?? []), row]);
  });
  const strategyProductReasons: ProductStrategyReason[] = [...strategyReasonMap.entries()].map(([key, facts]) => {
    const [issue, reason] = key.split("|||"), ownerCounts = new Map<string, number>();
    facts.forEach((fact) => String(fact.responsibility || "????").split(/[??]/).forEach((owner) => { if (owner) ownerCounts.set(owner, (ownerCounts.get(owner) ?? 0) + 1); }));
    const responsibility = [...ownerCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([owner]) => owner).join("?") || "????";
    return { issue, reason, count: facts.length, share: strategyProductFacts.length ? facts.length / strategyProductFacts.length : 0, responsibility };
  }).sort((a, b) => b.count - a.count).slice(0, 3);
  const monthlyData = useMemo(() => ["2026-03", "2026-04"].filter((month) => monthFilter === "all" || monthFilter === month).map((month) => { const reviews = filteredReviews.filter((row) => row.month === month), sales = filteredSales.filter((row) => row.month === month).reduce((sum, row) => sum + num(row.sales), 0); return { month, label: month === "2026-03" ? "3?" : "4?", sales, count: reviews.length, rate: sales ? reviews.length / sales * 100 : 0 } as DataRow; }), [filteredReviews, filteredSales, monthFilter]);
  const monthlyMix = useMemo(() => { const map = new Map<string, number>(); filteredReviews.forEach((row) => { const key = `${row.month}|||${row.primaryIssue}`; map.set(key, (map.get(key) ?? 0) + 1); }); return [...map.entries()].map(([key, value]) => { const [month, issue] = key.split("|||"); return { month, issue, value } as DataRow; }).sort((a, b) => String(a.month).localeCompare(String(b.month))); }, [filteredReviews]);
  const categories = useMemo(() => { const map = new Map<string, number>(); filteredReviews.forEach((row) => map.set(String(row.primaryIssue), (map.get(String(row.primaryIssue)) ?? 0) + 1)); return [...map.entries()].map(([key, value]) => ({ key, label: key, value, share: totalReviews ? value / totalReviews : 0 } as DataRow)).sort((a, b) => num(b.value) - num(a.value)); }, [filteredReviews, totalReviews]);
  const noTextCauseCount = filteredReviews.filter((row) => row.causeStatus === "?????/???").length;
  const unclearCauseCount = filteredReviews.filter((row) => row.causeStatus === "?????????").length;
  const productSlices = useMemo(() => productAgg.filter((row) => num(row.count) > 0).map((row) => ({ key: row.productId, label: row.productName, value: row.count, rate: row.rate } as DataRow)), [productAgg]);
  const topRate = useMemo(() => productAgg.filter((row) => num(row.sales) >= 500).sort((a, b) => num(b.rate) - num(a.rate)).slice(0, 10), [productAgg]);
  const dailyTrend = useMemo(() => { const start = monthFilter === "2026-04" ? "2026-04-01" : "2026-03-01", end = monthFilter === "2026-03" ? "2026-03-31" : "2026-04-30"; const map = new Map<string, { oneStar: number; twoStar: number }>(); filteredReviews.forEach((row) => { const date = String(row.date), current = map.get(date) ?? { oneStar: 0, twoStar: 0 }; if (row.star === "1?") current.oneStar += 1; if (row.star === "2?") current.twoStar += 1; map.set(date, current); }); return dateRange(start, end).map((date) => ({ date, oneStar: map.get(date)?.oneStar ?? 0, twoStar: map.get(date)?.twoStar ?? 0 } as DataRow)); }, [filteredReviews, monthFilter]);

  useEffect(() => { if (productFilter !== "all") setSelectedProduct(productFilter); }, [productFilter]);
  const priorityRows = productAgg.filter((row) => row.priority !== "????" && ((issueFilter === "all" && reasonFilter === "all") || num(row.count) > 0)).slice(0, 12);
  const priorityIds = new Set(rows(reportData.priorityProducts).filter((row) => row["?????"] !== "????").map((row) => String(row["Product ID"])));
  const priorityDrillOptions = productNameRows.filter((row) => priorityIds.has(String(row.productId))).map((row) => productAgg.find((item) => String(item.productId) === String(row.productId)) ?? row);
  const linkedProductOption = productFilter !== "all" && !priorityIds.has(productFilter) ? productNameRows.find((row) => String(row.productId) === productFilter) : undefined;
  const drillProductOptions = linkedProductOption ? [...priorityDrillOptions, linkedProductOption] : priorityDrillOptions;
  useEffect(() => { if (!drillProductOptions.some((row) => String(row.productId) === selectedProduct) && drillProductOptions.length) setSelectedProduct(String(drillProductOptions[0].productId)); }, [drillProductOptions, selectedProduct]);
  const hasSelectedPriorityProduct = drillProductOptions.some((row) => String(row.productId) === selectedProduct);
  const selectedFacts = hasSelectedPriorityProduct ? filteredReviews.filter((row) => String(row.productId) === selectedProduct) : [];
  const reasonRows = useMemo(() => { const map = new Map<string, DataRow[]>(); selectedFacts.forEach((row) => { const reason = String(row.reason); map.set(reason, [...(map.get(reason) ?? []), row]); }); return [...map.entries()].map(([reason, facts]) => { const issueCounts = new Map<string, number>(), respCounts = new Map<string, number>(); facts.forEach((fact) => { issueCounts.set(String(fact.primaryIssue), (issueCounts.get(String(fact.primaryIssue)) ?? 0) + 1); respCounts.set(String(fact.responsibility), (respCounts.get(String(fact.responsibility)) ?? 0) + 1); }); const issue = [...issueCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "????", responsibility = [...respCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "????"; const overallReasonCount = filteredReviews.filter((row) => row.reason === reason).length, overallShare = totalReviews ? overallReasonCount / totalReviews : 0, productShare = selectedFacts.length ? facts.length / selectedFacts.length : 0; return { key: reason, label: reason, value: facts.length, issue, responsibility, share: productShare, concentration: overallShare ? productShare / overallShare : 0 } as DataRow; }).sort((a, b) => num(b.value) - num(a.value)); }, [selectedFacts, filteredReviews, totalReviews]);
  const fragranceFacts = selectedFacts.filter((row) => row.primaryIssue === "????");
  const fragranceRows = useMemo(() => {
    const map = new Map<string, DataRow[]>();
    fragranceFacts.forEach((row) => {
      const fragrance = String(row.fragrance || "?????");
      map.set(fragrance, [...(map.get(fragrance) ?? []), row]);
    });
    return [...map.entries()].map(([fragrance, facts]) => {
      const reasonCounts = new Map<string, number>();
      facts.forEach((fact) => reasonCounts.set(String(fact.reason), (reasonCounts.get(String(fact.reason)) ?? 0) + 1));
      const topReason = [...reasonCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "?????";
      return { key: fragrance, label: fragrance, value: facts.length, share: fragranceFacts.length ? facts.length / fragranceFacts.length : 0, topReason } as DataRow;
    }).sort((a, b) => num(b.value) - num(a.value));
  }, [fragranceFacts]);
  const selectedName = hasSelectedPriorityProduct ? productNameRows.find((row) => String(row.productId) === selectedProduct)?.productName ?? "?????" : "?????????????";
  const selectedFullFacts = hasSelectedPriorityProduct ? reviewFacts.filter((row) => String(row.productId) === selectedProduct) : [];
  const selectedFullReasonCounts = new Map<string, number>(); selectedFullFacts.forEach((row) => selectedFullReasonCounts.set(String(row.reason), (selectedFullReasonCounts.get(String(row.reason)) ?? 0) + 1));
  const selectedFullLeadingReason = [...selectedFullReasonCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const selectedFullScentFacts = selectedFullFacts.filter((row) => row.primaryIssue === "????");
  const selectedFullFragranceCounts = new Map<string, number>(); selectedFullScentFacts.forEach((row) => { const fragrance = String(row.fragrance || "?????"); selectedFullFragranceCounts.set(fragrance, (selectedFullFragranceCounts.get(fragrance) ?? 0) + 1); });
  const selectedFullLeadingFragrance = [...selectedFullFragranceCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const reasonInsightText = selectedFullLeadingReason ? `${selectedName}?3?4??????????${selectedFullLeadingReason[0]}??${fmt(selectedFullLeadingReason[1])}?????????????${pct(selectedFullLeadingReason[1] / selectedFullFacts.length)}?` : `${selectedName}?3?4????????????`;
  const fragranceInsightText = selectedFullLeadingFragrance ? `${selectedName}?3?4????????????${selectedFullLeadingFragrance[0]}??${fmt(selectedFullLeadingFragrance[1])}???????????????${pct(selectedFullLeadingFragrance[1] / selectedFullScentFacts.length)}?` : `${selectedName}?3?4????????????`;

  const handleProductSelect = (productId: string) => { setSelectedProduct(productId); setProductFilter((current) => current === productId ? "all" : productId); };
  const handleIssueSelect = (issue: string) => { setIssueFilter((current) => current === issue ? "all" : issue); setReasonFilter("all"); };
  const handleReasonSelect = (reason: string, issue?: string) => { if (issue) setIssueFilter(issue); setReasonFilter((current) => current === reason ? "all" : reason); };
  const handleProductFilter = (value: string) => { setProductFilter(value); if (value !== "all") setSelectedProduct(value); };
  const handleIssueFilter = (value: string) => { setIssueFilter(value); setReasonFilter("all"); };
  const handleReasonFilter = (value: string) => { setReasonFilter(value); if (value !== "all") { const parentIssue = reviewFacts.find((row) => row.reason === value)?.primaryIssue; if (parentIssue) setIssueFilter(String(parentIssue)); } };
  const resetFilters = () => { setMonthFilter("all"); setProductFilter("all"); setIssueFilter("all"); setReasonFilter("all"); };
  return (
    <div id="overview" className="min-h-screen bg-mist text-slate-900">
      <Header />
      <div className="sticky top-0 z-50"><ModuleNav /><FilterBar month={monthFilter} product={productFilter} issue={issueFilter} reason={reasonFilter} months={monthOptions} products={productOptions} issues={issueOptions} reasons={reasonOptions} onMonth={setMonthFilter} onProduct={handleProductFilter} onIssue={handleIssueFilter} onReason={handleReasonFilter} onReset={resetFilters} resultCount={totalReviews} /></div>
      <ModuleRail />
      <main>
        <section className="relative overflow-hidden px-5 pb-5 pt-7 lg:px-10 lg:pb-8 lg:pt-10"><div className="mx-auto grid max-w-[1480px] min-w-0 gap-5 lg:grid-cols-[1.35fr_.65fr]"><div className="dashboard-panel relative min-w-0 overflow-hidden p-7 sm:p-10 lg:p-12"><div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#5966ff]/[.07]" /><div className="absolute -bottom-28 right-28 h-52 w-52 rounded-full bg-[#31d7a1]/10" /><div className="relative"><div className="mb-7 flex max-w-full flex-wrap gap-2 overflow-hidden text-[10px] font-semibold tracking-[0.08em] text-cyan-800 sm:text-[11px]"><span className="rounded-lg bg-[#eef0ff] px-3 py-1.5">UK MARKET</span><span className="rounded-lg bg-[#eef0ff] px-3 py-1.5">1?2 STAR REVIEWS</span><span className="rounded-lg bg-[#eef0ff] px-3 py-1.5">MAR?APR 2026</span></div><p className="text-sm font-medium text-cyan-800">?? ? ?? ? ?? ? ????????</p><h1 className="mt-4 text-5xl font-semibold leading-none tracking-[-0.04em] text-ink sm:text-6xl">??????</h1><p className="mt-5 max-w-3xl text-xl font-semibold leading-snug text-ink sm:text-2xl">???????????????????</p><p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">??????{fmt(totalSales)}????{fmt(totalReviews)}?????????????????????????</p></div></div><aside className="relative min-w-0 self-stretch overflow-hidden rounded-2xl bg-gradient-to-br from-[#7b61ff] via-[#5966ff] to-[#3046ef] p-6 text-white shadow-[0_22px_55px_rgba(66,76,197,.24)] sm:p-7"><div className="absolute -right-12 -top-14 h-40 w-40 rounded-full bg-white/10" /><div className="relative"><div className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-white/85"><span className="h-2 w-2 rounded-full bg-[#31d7a1] shadow-[0_0_0_5px_rgba(49,215,161,.18)]" />????</div><p className="mt-5 text-xs font-semibold text-white/75">{monthFocusHeading}</p><p className="mt-2 text-xl font-semibold leading-snug text-white sm:text-2xl">{monthFocusText}</p><div className="mt-6 rounded-2xl bg-white/10 p-4"><p className="text-[10px] font-bold tracking-[0.08em] text-white/70">????</p><p className="mt-2 text-sm font-semibold leading-6 text-white">?????????{rate(overallRate)}???{productAgg.filter((row) => num(row.count) > 0).length}????</p><div className="mt-3 grid grid-cols-2 gap-3 text-xs"><div className="rounded-xl bg-white/10 p-3"><p className="text-white/65">????</p><p className="mt-1 text-base font-semibold text-white">{fmt(totalSales)}?</p></div><div className="rounded-xl bg-white/10 p-3"><p className="text-white/65">????</p><p className="mt-1 text-base font-semibold text-white">{fmt(totalReviews)}?</p></div></div></div></div></aside></div></section>

        <section className="mx-auto max-w-[1480px] px-5 py-10 lg:px-10"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"><KpiCard label="????" value={fmt(totalSales)} note="?????????" /><KpiCard label="?????" value={fmt(totalReviews)} note="??????" /><KpiCard label="??????" value={rate(overallRate)} note="??? ? ?? ? 100" tone="risk" /><KpiCard label="????" value={fmt(productAgg.filter((row) => num(row.count) > 0).length)} note="????1???" /><KpiCard label="1???" value={pct(totalReviews ? filteredReviews.filter((row) => row.star === "1?").length / totalReviews : 0)} note="??????1???" tone="amber" /></div><MetricGlossary overallRate={overallRate} /></section>

        <ConclusionsSection />

        <RecommendationsSection />

        <motion.section {...reveal} id="products" className="mx-auto max-w-[1480px] scroll-mt-36 px-5 py-16 lg:px-10"><SectionTitle eyebrow="PRODUCT RISK" title="????" description="???????????????????????????????????????????????????" /><div className="grid gap-6 xl:grid-cols-[.85fr_1.15fr]"><article className="dashboard-card p-5 md:p-7"><div className="mb-5"><p className="text-sm font-semibold text-ink">???????</p><p className="mt-1 text-xs text-slate-500">???500????????</p></div><ChartInsight text={rateInsightText} /><BarRanking data={topRate} valueKey="rate" unit="" onSelect={(row) => handleProductSelect(String(row.productId))} selectedKey={productFilter} /></article><article className="dashboard-card p-5 md:p-7"><div className="mb-3"><p className="text-sm font-semibold text-ink">??????????</p><p className="mt-1 text-xs text-slate-500">???????????</p></div><ChartInsight text={scaleInsightText} /><DonutChart data={productSlices} emptyText="??????????????" centerLabel="??????" onSelect={(row) => handleProductSelect(String(row.key))} selectedKey={productFilter} /></article></div><article className="dashboard-card mt-6 p-4 sm:p-7"><div className="mb-5"><p className="text-sm font-semibold text-ink">??? ? ???????</p><p className="mt-1 text-xs text-slate-500">??????????????????????</p></div><ScatterQuadrant data={productAgg.filter((row) => num(row.sales) > 0 && num(row.count) > 0)} insightText={scatterInsightText} onSelect={(row) => handleProductSelect(String(row.productId))} selectedKey={productFilter} /></article></motion.section>

        <section className="bg-white/55 py-14"><motion.div {...reveal} className="mx-auto max-w-[1480px] px-5 lg:px-10"><div className="mb-6"><h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink">??????</h2><p className="mt-2 text-sm text-slate-600">????????????????????????????</p></div><CompactTable data={priorityRows} onRowSelect={(row) => handleProductSelect(String(row.productId))} selectedRowKey={productFilter} columns={[{ key: "productName", label: "????" }, { key: "priority", label: "?????" }, { key: "sales", label: "??", format: fmt }, { key: "count", label: "???", format: fmt }, { key: "share", label: "????", format: pct }, { key: "rate", label: "??????", format: rate }, { key: "topIssue", label: "????" }, { key: "topResponsibility", label: "????" }]} /></motion.div></section>

        <section id="causes" className="scroll-mt-36 bg-ink pt-16 text-white"><motion.div {...reveal} className="mx-auto max-w-[1480px] px-5 lg:px-10"><SectionTitle dark eyebrow="ROOT CAUSES" title="????" description="??????????????????????????" /><div className="mb-6 flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-sm font-bold text-cyan-200">01</span><div><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300">CAUSE LEVEL</p><h3 className="mt-1 text-2xl font-semibold text-white">????</h3><p className="mt-2 text-sm text-slate-300">?????????????????????????</p></div></div><div className="grid gap-8 xl:grid-cols-[1.15fr_.85fr]"><div className="rounded-3xl bg-white p-6 text-slate-900 shadow-xl"><p className="mb-1 text-sm font-semibold text-ink">??????</p><p className="mb-4 text-xs text-slate-500">??????????????</p><ChartInsight text={categoryInsightText} /><DonutChart data={categories} emptyText="????????????????" centerLabel="????" onSelect={(row) => handleIssueSelect(String(row.key))} selectedKey={issueFilter} /><details className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-400"><summary className="cursor-pointer list-none">? ????????</summary><p className="mt-2 leading-6">???{fmt(noTextCauseCount + unclearCauseCount)}???????????????{fmt(noTextCauseCount)}??????{fmt(unclearCauseCount)}?????????????????????????????</p></details></div><div className="rounded-3xl border border-white/15 bg-white/[0.06] p-6"><p className="text-sm font-semibold text-white">??????</p><div className="mt-5 space-y-4">{categories.slice(0, 3).map((row, index) => <button type="button" key={String(row.key)} aria-pressed={issueFilter === String(row.key)} onClick={() => handleIssueSelect(String(row.key))} className={`w-full rounded-2xl border p-5 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-300 ${issueFilter === String(row.key) ? "border-cyan-300 bg-white/15" : "border-white/10 bg-white/[0.06] hover:bg-white/10"}`}><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.14em] text-cyan-300">TOP {index + 1}</p><h3 className="mt-2 text-lg font-semibold text-white">{row.label}</h3></div><p className="text-2xl font-semibold tabular-nums text-white">{pct(row.share)}</p></div><p className="mt-3 text-xs text-slate-300">{fmt(row.value)}???</p></button>)}</div></div></div></motion.div></section>

        <motion.section {...reveal} className="bg-ink px-5 py-14 text-white lg:px-10"><div className="mx-auto max-w-[1480px]"><div className="mb-6 flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-sm font-bold text-cyan-200">02</span><div><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300">CAUSE LEVEL</p><h3 className="mt-1 text-2xl font-semibold text-white">????</h3><p className="mt-2 text-sm text-slate-300">????????????????????????????</p></div></div><div className="mb-6 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="????">{drillProductOptions.map((row) => { const id = String(row.productId); return <button key={id} role="tab" aria-selected={selectedProduct === id} onClick={() => handleProductSelect(id)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-300 ${selectedProduct === id ? "border-white bg-white text-ink" : "border-white/15 bg-white/[0.06] text-slate-300 hover:border-white/40 hover:text-white"}`}>{row.productName}</button>; })}</div><div className="mb-5"><p className="text-xl font-semibold text-white">{selectedName}</p><p className="mt-1 text-xs text-slate-400">{selectedFacts.length ? `${fmt(selectedFacts.length)}??????????100%` : "????????????"}</p></div><div className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]"><article className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl"><p className="mb-3 text-sm font-semibold text-ink">?????????</p><ChartInsight text={reasonInsightText} /><DonutChart data={reasonRows} emptyText="?????????????????" centerLabel="????" onSelect={(row) => handleReasonSelect(String(row.key), String(row.issue))} selectedKey={reasonFilter} /></article><div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-1">{reasonRows.slice(0, 3).map((row, index) => <button type="button" key={String(row.key)} aria-pressed={reasonFilter === String(row.key)} onClick={() => handleReasonSelect(String(row.key), String(row.issue))} className={`rounded-3xl border bg-white p-5 text-left shadow-xl transition focus:outline-none focus:ring-2 focus:ring-cyan-300 ${reasonFilter === String(row.key) ? "border-cyan-300 ring-1 ring-cyan-300" : "border-white/10 hover:border-cyan-300/70"}`}><div className="flex items-center justify-between"><span className="rounded-full bg-cyan-100 px-3 py-1 text-[11px] font-bold text-cyan-800">#{index + 1} ? {row.issue}</span><span className="text-xs font-semibold text-risk">{fmt(row.value)}? ? {pct(row.share)}</span></div><h3 className="mt-3 text-lg font-semibold text-ink">{row.label}</h3><div className="mt-3 grid grid-cols-2 gap-3 text-xs"><div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">????</p><p className="mt-1 font-semibold text-ink">{row.responsibility}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">????</p><p className="mt-1 font-semibold text-ink">{fmt(row.concentration, 2)}?</p></div></div></button>)}</div></div></div></motion.section>

        {selectedFullScentFacts.length > 0 && <motion.section {...reveal} className="mx-auto -mt-8 max-w-[1480px] px-5 pb-16 lg:px-10"><article className="overflow-hidden rounded-3xl border border-cyan-700/15 bg-[#eef6f5] p-6 shadow-sm sm:p-8"><div className="mb-6"><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-700">SCENT DRILLDOWN</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-ink sm:text-2xl">??????</h3><p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">{selectedName}????????{fmt(fragranceFacts.length)}????????????????????????????</p></div><div className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]"><div className="rounded-3xl border border-slate-200 bg-white p-6"><p className="mb-3 text-sm font-semibold text-ink">?????????</p><ChartInsight text={fragranceInsightText} /><DonutChart data={fragranceRows} emptyText="????????????????????" centerLabel="????" /></div><div className="rounded-3xl border border-slate-200 bg-white p-6"><p className="text-sm font-semibold text-ink">??????????</p><div className="mt-5 space-y-3">{fragranceRows.map((row, index) => <div key={String(row.key)} className="grid grid-cols-[32px_minmax(88px,1fr)_auto] items-center gap-3 rounded-2xl bg-slate-50 p-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[11px] font-bold text-slate-500">{index + 1}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{row.label}</p><p className="mt-1 truncate text-xs text-slate-500">?????{row.topReason}</p></div><div className="text-right"><p className="text-sm font-semibold tabular-nums text-risk">{fmt(row.value)}?</p><p className="mt-1 text-xs tabular-nums text-slate-500">{pct(row.share)}</p></div></div>)}</div><p className="mt-4 text-[11px] text-slate-400">??SKU???????????????????</p></div></div></article></motion.section>}

        <motion.section {...reveal} id="monthly" className="mx-auto max-w-[1480px] scroll-mt-36 px-5 py-16 lg:px-10"><SectionTitle eyebrow="MONTHLY CHANGE" title="????" description="??3??4???????????????1?/2??????" /><div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]"><div className="dashboard-card p-6"><MonthlyComparison data={monthlyData} insightText={monthlyInsightText} /></div><div className="dashboard-card p-6"><p className="mb-5 text-sm font-semibold text-ink">??????</p><IssueMix data={monthlyMix} insightText={categoryInsightText} onSelectIssue={handleIssueSelect} selectedIssue={issueFilter} /></div></div><div className="mt-6"><DailyTrend data={dailyTrend} insightText={dailyInsightText} /></div><div className="mt-6 flex gap-3 rounded-2xl bg-amber/10 p-5"><span className="mt-1 text-amber"><Icon name="alert" /></span><p className="text-sm leading-7 text-slate-700"><b className="text-ink">?????</b>???????????????????????????????????????</p></div></motion.section>

        <section id="actions" className="scroll-mt-36 bg-[#e9ecff] py-16"><motion.div {...reveal} className="mx-auto max-w-[1480px] px-5 lg:px-10"><SectionTitle eyebrow="OPTIMIZATION STRATEGY ? OSM" title="????" description="???????????????????????????????????????????????" /><div className="dashboard-panel mb-6 flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"><div className="inline-flex w-full rounded-xl bg-[#eef0ff] p-1 sm:w-auto" role="group" aria-label="??????"><button type="button" disabled={productFilter === "all"} onClick={() => setStrategyMode("product")} aria-pressed={strategyMode === "product"} className={`flex-1 rounded-lg px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none ${strategyMode === "product" ? "bg-cyan-700 text-white shadow-sm" : "text-slate-600 hover:text-cyan-800"}`}>????</button><button type="button" onClick={() => setStrategyMode("comprehensive")} aria-pressed={strategyMode === "comprehensive"} className={`flex-1 rounded-lg px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-700 sm:flex-none ${strategyMode === "comprehensive" ? "bg-cyan-700 text-white shadow-sm" : "text-slate-600 hover:text-cyan-800"}`}>????</button></div><p className="px-2 text-xs leading-6 text-slate-500">{productFilter === "all" ? "???????????????????" : `?????${strategyProductRow?.productName ?? productFilter}`}</p></div>{strategyMode === "product" && strategyProductRow ? <ProductOsmStrategy productName={String(strategyProductRow.productName)} sales={num(strategyProductRow.sales)} count={num(strategyProductRow.count)} currentRate={num(strategyProductRow.rate)} reasons={strategyProductReasons} /> : <OsmStrategyFramework />}</motion.div></section>

        <motion.section {...reveal} id="trust" className="mx-auto max-w-[1480px] scroll-mt-36 px-5 py-16 lg:px-10"><SectionTitle eyebrow="TRUST & CAVEATS" title="???" description="???????????????????????????????????" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="????" value="2026.03?04" note="????" /><KpiCard label="????" value={fmt(reportData.kpi["???"])} note="?" /><KpiCard label="?????" value={fmt(reportData.kpi["?????"])} note="?" /><KpiCard label="???????" value={pct(num(reportData.kpi["?????"]) / (num(reportData.kpi["?????"]) + num(reportData.kpi["???????"])), 2)} note="38??????" /></div><div className="mt-6 grid gap-4 lg:grid-cols-3">{[{ t: "????", d: "???????1?2????????????????????????" }, { t: "????", d: "??????????????????????????????????" }, { t: "????", d: "??????????????????????????????????" }].map((item) => <article key={item.t} className="dashboard-card p-5"><p className="text-sm font-semibold text-ink">{item.t}</p><p className="mt-2 text-xs leading-6 text-slate-600">{item.d}</p></article>)}</div></motion.section>
      </main>
      <footer className="border-t border-[#e3e8f5] bg-white"><div className="mx-auto grid max-w-[1480px] gap-6 px-5 py-10 text-xs text-slate-500 lg:grid-cols-[1fr_auto] lg:px-10"><div><p className="font-semibold text-ink">2026?3?4?????????</p><p className="mt-2 leading-6">????????????????????1?2???? ? Items sold ? 100?</p><a href="https://www.esthercui.cn/" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(89,102,255,.2)] transition hover:bg-cyan-800 focus:outline-none focus:ring-2 focus:ring-cyan-700 focus:ring-offset-2">???? <Icon name="arrow" /></a></div><div className="flex flex-col gap-2 lg:items-end"><span className="inline-flex items-center gap-2"><Icon name="source" />???</span><span>?????.xlsx</span><span>??????.xlsx</span></div></div></footer>
    </div>
  );
}

export default App;
