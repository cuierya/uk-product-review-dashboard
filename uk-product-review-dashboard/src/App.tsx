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
  高率高量: "#ef5b4b",
  高率低量: "#f4a340",
  低率高量: "#5966ff",
  低率低量: "#a5aec1",
};

const issueColor: Record<string, string> = {
  产品功效: "#5966ff",
  气味体验: "#31d7a1",
  信息不足: "#a5aec1",
  价值与预期: "#f4a340",
  包装与容量: "#8b72f6",
  错漏发: "#ef7aa8",
  物流履约: "#3494ff",
  产品质量: "#38bfa0",
  客服与退换: "#d18a58",
  使用体验: "#68b8e8",
  安全与刺激: "#ef5b4b",
  其他问题: "#d9deeb",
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
  ["overview", "总览"], ["conclusions", "核心结论"], ["recommendations", "行动建议"], ["products", "产品风险"], ["causes", "原因下钻"], ["monthly", "月度变化"],
  ["actions", "优化策略"], ["trust", "可信度"],
];

function Header() {
  return (
    <header className="bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1480px] min-w-0 items-center justify-between gap-3 px-5 py-3.5 lg:px-10">
        <a href="#overview" className="flex min-w-0 items-center gap-3" aria-label="返回报告总览">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-xl shadow-[0_8px_22px_rgba(40,35,53,.2)]"><BrandMark /></span>
          <span className="min-w-0"><span className="block truncate text-sm font-semibold text-ink">英国商品差评分析</span><span className="block text-[11px] tracking-[0.1em] text-slate-500">MAR—APR 2026</span></span>
        </a>
        <a href="#actions" aria-label="查看优化策略" className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-700 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(89,102,255,.22)] transition hover:bg-cyan-800 focus:outline-none focus:ring-2 focus:ring-cyan-700 focus:ring-offset-2 sm:h-auto sm:w-auto sm:px-4 sm:py-2"><span className="hidden sm:inline">查看策略</span><Icon name="arrow" /></a>
      </div>
    </header>
  );
}

function ModuleNav() {
  return (
    <nav aria-label="报告模块" className="border-b border-[#e3e8f5] bg-white/98 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1480px] items-center gap-1 overflow-x-auto px-5 py-2 [scrollbar-width:none] lg:px-10 [&::-webkit-scrollbar]:hidden">
        {moduleLinks.map(([id, label], index) => <a key={id} href={`#${id}`} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-700 ${index === 0 ? "bg-[#eef0ff] text-cyan-800" : "text-slate-600 hover:bg-[#f4f6ff] hover:text-cyan-800"}`}>{label}</a>)}
      </div>
    </nav>
  );
}

function ModuleRail() {
  return (
    <aside aria-label="快速跳转模块" className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1 rounded-2xl bg-white/95 p-2 shadow-[0_16px_42px_rgba(58,73,148,.13)] backdrop-blur min-[1600px]:flex">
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
        <span className="mr-1 inline-flex shrink-0 items-center gap-2 text-xs font-bold text-ink"><Icon name="filter" />筛选</span>
        <SelectControl label="月份" value={month} options={months} onChange={onMonth} />
        <SelectControl label="产品" value={product} options={products} onChange={onProduct} />
        <SelectControl label="一级原因" value={issue} options={issues} onChange={onIssue} />
        <SelectControl label="二级原因" value={reason} options={reasons} onChange={onReason} />
        <span className="ml-auto shrink-0 text-[11px] text-slate-500">当前{fmt(resultCount)}条差评</span>
        <button type="button" disabled={!active} onClick={onReset} className="shrink-0 rounded-xl bg-white px-3 py-2 text-[11px] font-semibold text-cyan-800 shadow-[0_6px_18px_rgba(58,73,148,.07)] transition hover:bg-[#f8f9ff] disabled:cursor-not-allowed disabled:opacity-35">重置</button>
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
  return <div className="mb-5 rounded-xl bg-[#eef0ff] px-4 py-3"><p className="text-[10px] font-bold tracking-[0.1em] text-cyan-800">图表洞察 · 3–4月整体</p><p className="mt-1 text-xs leading-6 text-slate-700">{text}</p></div>;
}

function MetricGlossary({ overallRate }: { overallRate: number }) {
  return (
    <details className="mt-5 rounded-2xl bg-[#eef0ff] p-5">
      <summary title="详细信息" className="group flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-cyan-700"><span className="text-cyan-700"><Icon name="info" /></span>指标解释<span className="ml-auto rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-cyan-800 opacity-0 shadow-sm transition group-hover:opacity-100 group-focus:opacity-100">详细信息</span></summary>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div><p className="text-xs font-bold text-cyan-800">整体率倍数</p><p className="mt-1 text-xs leading-6 text-slate-600">某产品每百件差评数 ÷ 当前整体每百件差评数。2.0×表示该产品发生率是整体的2倍。当前整体率为{rate(overallRate)}。</p></div>
        <div><p className="text-xs font-bold text-cyan-800">集中倍数</p><p className="mt-1 text-xs leading-6 text-slate-600">某原因在该产品内的占比 ÷ 该原因在全部产品中的占比。2.0×表示该原因在该产品中出现得相对更集中，不等于已经确认工程根因。</p></div>
      </div>
    </details>
  );
}

const conclusionItems = [
  {
    title: "风险高度集中，应优先治理前五个产品",
    bullets: ["前五个“最高优先”产品合计产生780条差评，占可匹配差评的73.2%。", "魔法刷贡献313条，占29.4%，是影响整体差评规模最大的产品。", "集中资源治理少数重点产品，比平均分配改进资源更有效。"],
  },
  {
    title: "产品功效与气味体验是主要矛盾",
    bullets: ["产品功效问题共379条，占35.6%；气味体验问题共211条，占19.8%。", "两类问题合计占55.3%，构成当前差评的主要矛盾。", "治理重点应放在清洁效果是否达到承诺，以及香味强度、留香时长是否符合消费者预期。"],
  },
  {
    title: "不同产品需要采用两条治理路径",
    bullets: ["魔法刷、去油王、油污净应联合验证配方、工具结构、使用条件和页面承诺。", "洗衣精华300ML、衣柜留香珠套装应验证香味强度、释放曲线、推荐剂量和宣传描述。", "评论语义只用于提出根因假设，不能直接认定为配方或生产问题。"],
  },
];

const actionItems = [
  { priority: "P0", timing: "1周内", target: "全量评论标签", owner: "数据分析牵头、业务复核", action: "完成200条人工抽检，高风险与安全类评论100%复核；记录误标类型并修订标签规则。", metrics: "抽检完成率100%；标签准确率≥85%；高风险复核率100%", output: "抽检签字记录、标签修订清单" },
  { priority: "P0", timing: "2周内", target: "魔法刷、洗衣精华300ML、去油王、油污净", owner: "商品运营牵头、内容协同", action: "修正无法由测试支持的强功效、强留香表述，补充适用/不适用场景、标准用量、步骤和效果边界。", metrics: "预期不符类差评/百件；页面转化率；退款率", output: "页面修改清单、上线版本号、实验分组" },
  { priority: "P0", timing: "2–4周", target: "魔法刷、去油王、油污净、小白鞋清洁剂", owner: "产品研发牵头、质量协同", action: "把高频失败场景转成标准测试用例，按材质、污渍、剂量和停留时间复测，区分产品能力、使用方式与宣传边界。", metrics: "功效类差评占比；每百件差评数；退款/退货率", output: "功效测试矩阵、批次结果、调整建议" },
  { priority: "P0", timing: "2–3周", target: "洗衣精华300ML、衣柜留香珠套装、衣物清新喷雾500ml、洗衣精华凝珠", owner: "产品研发牵头、质量与供应链协同", action: "测试不同剂量、面料和空间下的初始香味与1/3/7天留香曲线，并核查香型与批次一致性。", metrics: "气味类差评占比；无味/过淡每百件发生数；难闻/过浓护栏", output: "盲测结果、留香曲线、推荐用量标准" },
  { priority: "P1", timing: "2周内", target: "订单级数据链路", owner: "数据牵头、运营协同", action: "将评论与购买日期、订单、SKU、生产批次、仓库及页面版本关联，解决跨月错位并支持分组实验。", metrics: "订单/SKU/批次/页面版本关联覆盖率≥95%", output: "可用于实验评估的订单级数据表" },
  { priority: "P1", timing: "4周内", target: "197条信息不足评论", owner: "客服牵头、数据协同", action: "增加结构化回访，收集使用方法、问题场景、具体SKU、批次及用户预期。", metrics: "明确原因覆盖率≥90%；问卷完成率；可归因原因新增量", output: "回访问卷、原因补全明细" },
  { priority: "P1", timing: "4周内", target: "包装、套装与履约异常", owner: "供应链牵头、仓储与质量协同", action: "按批次、仓库和套装BOM治理包装破损/渗漏30条、错漏发29条、未收到/丢失25条。", metrics: "破损/渗漏率；错漏发率；丢件率；出库扫码核验率", output: "异常订单明细、责任节点和拦截措施" },
  { priority: "P2", timing: "4–8周", target: "产品、页面与履约方案", owner: "各牵头团队、数据评估", action: "各类方案分别开展对照实验，避免多项改动同时上线；达到预设样本量后再决定扩大、调整或停止。", metrics: "每百件差评数；核心原因发生数；转化、退款、退货护栏", output: "实验报告及扩大、调整或停止决策" },
];

function ConclusionsSection() {
  const tones = ["bg-[#eef0ff]", "bg-[#effbf7]", "bg-[#eef8ff]"];
  const markers = ["marker:text-cyan-700", "marker:text-[#22ad85]", "marker:text-[#3494ff]"];
  return <motion.section {...{ initial: false, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } }} id="conclusions" className="mx-auto max-w-[1480px] scroll-mt-36 px-5 py-14 lg:px-10"><SectionTitle eyebrow="MANAGEMENT CONCLUSIONS" title="核心结论" description="以下判断固定基于2026年3–4月完整周期，不随页面筛选变化。" /><div className="grid gap-4 lg:grid-cols-3">{conclusionItems.map((item, index) => <article key={item.title} className={`relative overflow-hidden rounded-2xl p-6 shadow-[0_16px_42px_rgba(58,73,148,.08)] sm:p-7 ${tones[index]}`}><span className="absolute right-5 top-3 text-5xl font-semibold tracking-[-0.04em] text-white/70">0{index + 1}</span><div className="relative"><span className="inline-flex rounded-lg bg-white/80 px-3 py-1 text-[10px] font-bold tracking-[0.08em] text-cyan-800">核心结论 {index + 1}</span><h3 className="mt-5 max-w-[22rem] text-xl font-semibold leading-snug text-ink">{item.title}</h3><ul className={`mt-4 list-disc space-y-2.5 pl-5 text-sm leading-7 text-slate-600 ${markers[index]}`}>{item.bullets.map((bullet) => <li key={bullet} className="pl-1">{bullet}</li>)}</ul></div></article>)}</div></motion.section>;
}

function RecommendationsSection() {
  return <motion.section {...{ initial: false, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } }} id="recommendations" className="scroll-mt-36 bg-[#eef0ff] py-14"><div className="mx-auto max-w-[1480px] px-5 lg:px-10"><SectionTitle eyebrow="ACTION PLAN" title="行动建议" description="先止损、再补证据、后实验验证；表格统一展示行动对象、建议归属、衡量指标与交付结果。" /><div className="mb-3 flex items-center justify-between gap-4 lg:hidden"><p className="text-xs leading-6 text-slate-500">左右滑动表格，查看完整执行信息</p><span className="shrink-0 rounded-lg bg-white px-3 py-1 text-[10px] font-semibold text-cyan-800 shadow-sm">共{actionItems.length}项</span></div><div className="max-w-full overflow-x-auto rounded-2xl bg-white shadow-[0_16px_42px_rgba(58,73,148,.09)]"><table className="w-full min-w-[1310px] border-collapse text-left"><caption className="sr-only">2026年3至4月英国商品差评治理行动建议</caption><colgroup><col className="w-[76px]" /><col className="w-[88px]" /><col className="w-[190px]" /><col className="w-[170px]" /><col className="w-[330px]" /><col className="w-[230px]" /><col className="w-[226px]" /></colgroup><thead><tr className="bg-gradient-to-r from-[#3447f2] to-[#5966ff] text-[11px] font-bold leading-6 tracking-[0.06em] text-white"><th scope="col" className="sticky left-0 z-10 bg-[#3447f2] px-4 py-4">优先级</th><th scope="col" className="px-4 py-4">时限</th><th scope="col" className="px-4 py-4">行动对象</th><th scope="col" className="px-4 py-4">建议责任归属</th><th scope="col" className="px-4 py-4">建议行动</th><th scope="col" className="bg-[#4d55dc] px-4 py-4">衡量指标</th><th scope="col" className="px-4 py-4">交付结果</th></tr></thead><tbody className="divide-y divide-[#e7eaf5]">{actionItems.map((item, index) => { const rowTone = index % 2 ? "bg-[#fafbff]" : "bg-white"; return <tr key={`${item.priority}-${index}`} className={`${rowTone} align-top transition-colors hover:bg-[#f2f4ff]`}><td className={`sticky left-0 z-[1] px-4 py-5 ${rowTone}`}><span className={`inline-flex min-w-10 justify-center rounded-lg px-2.5 py-1 text-xs font-bold leading-6 ${item.priority === "P0" ? "bg-risk text-white" : item.priority === "P1" ? "bg-amber/15 text-[#9a601d]" : "bg-[#eef0ff] text-cyan-800"}`}>{item.priority}</span></td><td className="px-4 py-5 text-sm font-semibold leading-7 text-ink">{item.timing}</td><td className="px-4 py-5 text-sm font-semibold leading-7 text-ink">{item.target}</td><td className="px-4 py-5 text-sm font-semibold leading-7 text-cyan-800">{item.owner}</td><td className="px-4 py-5 text-sm leading-7 text-slate-700">{item.action}</td><td className="bg-[#f1f2ff] px-4 py-5 text-sm font-medium leading-7 text-slate-700">{item.metrics}</td><td className="px-4 py-5 text-sm font-medium leading-7 text-cyan-800">{item.output}</td></tr>; })}</tbody></table></div><div className="mt-4 flex flex-col gap-2 text-xs leading-6 text-slate-500 sm:flex-row sm:items-start sm:justify-between"><p>责任归属为建议牵头与协同关系；最终认定仍需结合订单、批次、页面版本、复测或履约证据。</p><p className="shrink-0 font-semibold text-cyan-800">固定口径：2026年3–4月</p></div></div></motion.section>;
}

function BarRanking({ data, valueKey, unit, maxItems = 10, onSelect, selectedKey }: { data: DataRow[]; valueKey: string; unit: string; maxItems?: number; onSelect?: (row: DataRow) => void; selectedKey?: string }) {
  const shown = data.slice(0, maxItems);
  const max = Math.max(...shown.map((row) => num(row[valueKey])), 1);
  if (!shown.length) return <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">当前筛选条件下没有可绘制数据。</p>;
  return <div className="space-y-2" aria-label={`产品${valueKey}排名`}>{shown.map((row, index) => <button type="button" key={String(row.productId)} aria-pressed={selectedKey === String(row.productId)} onClick={() => onSelect?.(row)} className={`grid w-full min-w-0 grid-cols-[minmax(92px,180px)_1fr_auto] items-center gap-3 rounded-lg px-2 py-1.5 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-700 ${selectedKey === String(row.productId) ? "bg-[#eef0ff]" : "hover:bg-[#f6f7ff]"}`}><div className="min-w-0 text-right"><span className="mr-2 text-[10px] tabular-nums text-slate-400">{String(index + 1).padStart(2, "0")}</span><span className="inline-block max-w-[135px] truncate align-bottom text-xs font-medium text-slate-700 sm:max-w-[180px]" title={String(row.productName)}>{row.productName}</span></div><div className="h-6 overflow-hidden rounded-md bg-[#edf0f8]"><div className={`h-full rounded-md ${index < 3 ? "bg-gradient-to-r from-[#5966ff] to-[#7281ff]" : "bg-[#31d7a1]"}`} style={{ width: `${Math.max((num(row[valueKey]) / max) * 100, 2)}%` }} /></div><span className="w-16 text-right text-xs font-semibold tabular-nums text-ink">{valueKey.includes("rate") ? rate(row[valueKey]) : fmt(row[valueKey])}{unit}</span></button>)}</div>;
}

function DonutChart({ data, emptyText, centerLabel = "差评构成", onSelect, selectedKey }: { data: DataRow[]; emptyText: string; centerLabel?: string; onSelect?: (row: DataRow) => void; selectedKey?: string }) {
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
        <svg viewBox="0 0 220 220" className="h-full w-full" role="img" aria-label={`${centerLabel}饼图`}>
          <circle cx="110" cy="110" r="78" fill="none" stroke="#e8eef2" strokeWidth="28" />
          {positive.map((row, index) => {
            const share = num(row.value) / total;
            const currentOffset = offset;
            offset += share;
            return <circle key={String(row.key)} cx="110" cy="110" r="78" pathLength="100" fill="none" stroke={donutPalette[index % donutPalette.length]} strokeWidth={index === activeIndex || selectedKey === String(row.key) ? 34 : 28} strokeDasharray={`${share * 100} ${100 - share * 100}`} strokeDashoffset={-currentOffset * 100} strokeLinecap="butt" transform="rotate(-90 110 110)" className="cursor-pointer transition-all focus:outline-none" tabIndex={0} onMouseEnter={() => setActiveIndex(index)} onFocus={() => setActiveIndex(index)} onClick={() => onSelect?.(row)}><title>{`${row.label}: ${fmt(row.value)}条，占比${pct(share)}`}</title></circle>;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center px-14 text-center"><p className="line-clamp-2 text-xs font-semibold text-slate-600">{active.label}</p><p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{fmt(active.value)}</p><p className="text-[11px] text-slate-500">{pct(num(active.value) / total)}</p></div>
      </div>
      <div className="max-h-[280px] space-y-1 overflow-y-auto pr-2">
        {positive.map((row, index) => <button key={String(row.key)} type="button" aria-pressed={selectedKey === String(row.key)} onMouseEnter={() => setActiveIndex(index)} onFocus={() => setActiveIndex(index)} onClick={() => { setActiveIndex(index); onSelect?.(row); }} className={`grid w-full grid-cols-[12px_1fr_auto_auto] items-center gap-2 rounded-lg px-2 py-2 text-left text-xs transition ${index === activeIndex || selectedKey === String(row.key) ? "bg-slate-100 text-ink" : "text-slate-600 hover:bg-slate-50"}`}><i className="h-2.5 w-2.5 rounded-sm" style={{ background: donutPalette[index % donutPalette.length] }} /><span className="truncate" title={String(row.label)}>{row.label}</span><span className="font-semibold tabular-nums">{fmt(row.value)}条</span><span className="w-12 text-right tabular-nums text-slate-400">{pct(num(row.value) / total)}</span></button>)}
      </div>
    </div>
  );
}

function ScatterQuadrant({ data, insightText, onSelect, selectedKey }: { data: DataRow[]; insightText: string; onSelect?: (row: DataRow) => void; selectedKey?: string }) {
  const width = 860, height = 470;
  const pad = { left: 72, right: 28, top: 28, bottom: 54 };
  const [activeId, setActiveId] = useState(String(data[0]?.productId ?? ""));
  useEffect(() => setActiveId(String(data[0]?.productId ?? "")), [data]);
  if (!data.length) return <div><ChartInsight text={insightText} /><p className="rounded-xl bg-slate-50 p-6 text-sm text-slate-500">当前筛选条件下没有可绘制产品。</p></div>;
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
      <div className="mb-3 flex min-h-[62px] flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-xs shadow-[0_8px_24px_rgba(58,73,148,.06)]"><div><p className="font-semibold text-ink">{active.productName}</p><p className="mt-1 text-slate-400">{active.aliases && active.aliases !== active.productName ? `其他名称：${active.aliases}` : "将鼠标移到任意圆点查看产品"}</p></div><div className="flex flex-wrap gap-4 text-slate-600"><span>差评 <b className="text-ink">{fmt(active.count)}条</b></span><span>占比 <b className="text-ink">{pct(active.share)}</b></span><span>每百件 <b className="text-ink">{rate(active.rate)}</b></span><span>销量 <b className="text-ink">{fmt(active.sales)}</b></span></div></div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="产品差评率与差评规模四象限散点图">
        <rect x={pad.left} y={pad.top} width={width - pad.left - pad.right} height={height - pad.top - pad.bottom} rx="16" fill="#f8fafc" />
        {[0, .25, .5, .75, 1].map((t) => <g key={t}><line x1={pad.left} x2={width - pad.right} y1={y(yMax * t)} y2={y(yMax * t)} stroke="#e3e8f5" /><text x={pad.left - 12} y={y(yMax * t) + 4} textAnchor="end" fontSize="11" fill="#718391">{Math.round(yMax * t)}</text></g>)}
        <line x1={x(xMedian)} x2={x(xMedian)} y1={pad.top} y2={height - pad.bottom} stroke="#6f8796" strokeDasharray="6 6" /><line x1={pad.left} x2={width - pad.right} y1={y(yMedian)} y2={y(yMedian)} stroke="#6f8796" strokeDasharray="6 6" />
        <text x={x(xMedian) + 7} y={pad.top + 15} fontSize="11" fontWeight="700" fill="#526775" style={{ paintOrder: "stroke", stroke: "#f8fafc", strokeWidth: 4 }}>率中位数 {rate(xMedian)}</text>
        <text x={width - pad.right - 8} y={y(yMedian) - 9} textAnchor="end" fontSize="11" fontWeight="700" fill="#526775" style={{ paintOrder: "stroke", stroke: "#f8fafc", strokeWidth: 4 }}>规模中位数 {fmt(yMedian)}条</text>
        {data.map((row) => { const cx = x(num(row.rate)), cy = y(num(row.count)), radius = 5 + Math.sqrt(num(row.sales)) / 38, id = String(row.productId), quadrant = `${num(row.rate) >= xMedian ? "高率" : "低率"}${num(row.count) >= yMedian ? "高量" : "低量"}`, selected = id === selectedKey; return <g key={id} tabIndex={0} className="cursor-pointer focus:outline-none" onMouseEnter={() => setActiveId(id)} onFocus={() => setActiveId(id)} onClick={() => onSelect?.(row)}><circle cx={cx} cy={cy} r={Math.min(radius, 18)} fill={quadrantColor[quadrant] ?? "#92a5b3"} fillOpacity={id === activeId || selected ? 1 : .78} stroke={id === activeId || selected ? "#0b2033" : "white"} strokeWidth={id === activeId || selected ? 3 : 2}><title>{`${row.productName}｜差评${fmt(row.count)}条｜占比${pct(row.share)}｜每百件${rate(row.rate)}`}</title></circle>{topLabels.has(id) && <text x={Math.min(cx + 10, width - 150)} y={cy - 9} fontSize="11" fontWeight="600" fill="#0b2033">{row.productName}</text>}</g>; })}
        <text x={width / 2} y={height - 12} textAnchor="middle" fontSize="12" fontWeight="600" fill="#526775">每百件差评数 →</text><text x="16" y={height / 2} textAnchor="middle" fontSize="12" fontWeight="600" fill="#526775" transform={`rotate(-90 16 ${height / 2})`}>差评数 →</text>
      </svg>
      <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[11px] text-slate-600">{Object.entries(quadrantColor).map(([label, color]) => <span key={label} className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{label}</span>)}</div>
    </div>
  );
}

function MonthlyComparison({ data, insightText }: { data: DataRow[]; insightText: string }) {
  const max = Math.max(...data.map((r) => num(r.rate)), 1);
  if (!data.length) return <div><ChartInsight text={insightText} /><p className="text-sm text-slate-500">当前筛选条件下没有月度数据。</p></div>;
  return <div><ChartInsight text={insightText} /><div className="grid gap-5 sm:grid-cols-2">{data.map((row, index) => <div key={String(row.month)} className={`rounded-2xl p-5 ${index === 0 ? "bg-[#eef0ff]" : "bg-[#effbf7]"}`}><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.1em] text-cyan-700">{row.label}</p><p className="mt-2 text-3xl font-semibold tabular-nums text-ink">{rate(row.rate)}</p><p className="text-xs text-slate-500">每百件差评数</p></div><div className="text-right text-xs leading-6 text-slate-500"><p>销量 <b className="text-slate-800">{fmt(row.sales)}</b></p><p>差评 <b className="text-slate-800">{fmt(row.count)}</b></p></div></div><div className="mt-5 h-2.5 rounded-full bg-white"><div className={`h-full rounded-full ${index === 0 ? "bg-cyan-700" : "bg-[#31d7a1]"}`} style={{ width: `${(num(row.rate) / max) * 100}%` }} /></div></div>)}</div></div>;
}

function IssueMix({ data, insightText, onSelectIssue, selectedIssue }: { data: DataRow[]; insightText: string; onSelectIssue?: (issue: string) => void; selectedIssue?: string }) {
  const months = [...new Set(data.map((row) => String(row.month)))];
  if (!months.length) return <div><ChartInsight text={insightText} /><p className="text-sm text-slate-500">当前筛选条件下没有问题结构数据。</p></div>;
  return <div className="space-y-5"><ChartInsight text={insightText} />{months.map((month) => { const items = data.filter((row) => row.month === month), total = items.reduce((sum, row) => sum + num(row.value), 0); return <div key={month}><div className="mb-2 flex justify-between text-xs font-semibold text-slate-700"><span>{month === "2026-03" ? "3月" : "4月"}</span><span>{fmt(total)}条</span></div><div className="flex h-10 overflow-hidden rounded-xl" aria-label={`${month}问题类型构成`}>{items.map((row) => <button type="button" key={String(row.issue)} aria-pressed={selectedIssue === String(row.issue)} onClick={() => onSelectIssue?.(String(row.issue))} className={`h-full cursor-pointer border-0 p-0 transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white ${selectedIssue === String(row.issue) ? "ring-2 ring-inset ring-white" : ""}`} title={`${row.issue}: ${pct(num(row.value) / total)}`} style={{ width: `${(num(row.value) / total) * 100}%`, background: issueColor[String(row.issue)] ?? "#d9e1e6" }} />)}</div></div>; })}<div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-slate-600">{[...new Set(data.map((row) => String(row.issue)))].map((label) => <button type="button" key={label} onClick={() => onSelectIssue?.(label)} className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 transition hover:bg-slate-100"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: issueColor[label] ?? "#d9e1e6" }} />{label}</button>)}</div></div>;
}

function DailyTrend({ data, insightText }: { data: DataRow[]; insightText: string }) {
  const width = 1000, height = 360, pad = { left: 52, right: 22, top: 25, bottom: 52 };
  const [activeIndex, setActiveIndex] = useState(Math.max(data.length - 1, 0));
  useEffect(() => setActiveIndex(Math.max(data.length - 1, 0)), [data]);
  if (!data.length) return <div><ChartInsight text={insightText} /><p className="rounded-xl bg-slate-50 p-6 text-sm text-slate-500">当前筛选条件下没有日度评论数据。</p></div>;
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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold text-ink">差评留评趋势</p><p className="mt-1 text-xs text-slate-500">按评论日期统计；无评论日补0</p></div><div className="flex gap-4 text-xs"><span className="inline-flex items-center gap-2 text-slate-600"><i className="h-0.5 w-5 bg-risk" />1星</span><span className="inline-flex items-center gap-2 text-slate-600"><i className="h-0.5 w-5 bg-cyan-700" />2星</span></div></div>
      <ChartInsight text={insightText} />
      <div className="mb-2 rounded-xl bg-slate-50 px-4 py-2 text-xs text-slate-600"><b className="text-ink">{active.date}</b><span className="ml-5">1星 <b className="text-risk">{fmt(active.oneStar)}条</b></span><span className="ml-5">2星 <b className="text-cyan-700">{fmt(active.twoStar)}条</b></span><span className="ml-5">合计 <b className="text-ink">{fmt(num(active.oneStar) + num(active.twoStar))}条</b></span></div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="每日1星和2星评论数折线图">
        {[0, .25, .5, .75, 1].map((t) => <g key={t}><line x1={pad.left} x2={width - pad.right} y1={y(maxY * t)} y2={y(maxY * t)} stroke="#e1e8ed" /><text x={pad.left - 10} y={y(maxY * t) + 4} textAnchor="end" fontSize="10" fill="#718391">{Math.round(maxY * t)}</text></g>)}
        <path d={path("oneStar")} fill="none" stroke="#ef5b4b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d={path("twoStar")} fill="none" stroke="#5966ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1={x(activeIndex)} x2={x(activeIndex)} y1={pad.top} y2={height - pad.bottom} stroke="#172033" strokeDasharray="4 4" opacity=".45" /><circle cx={x(activeIndex)} cy={y(num(active.oneStar))} r="5" fill="#ef5b4b" stroke="white" strokeWidth="2" /><circle cx={x(activeIndex)} cy={y(num(active.twoStar))} r="5" fill="#5966ff" stroke="white" strokeWidth="2" />
        {data.map((row, index) => <g key={String(row.date)}><rect x={x(index) - Math.max((width - pad.left - pad.right) / data.length / 2, 3)} y={pad.top} width={Math.max((width - pad.left - pad.right) / data.length, 6)} height={height - pad.top - pad.bottom} fill="transparent" className="cursor-crosshair" tabIndex={0} onMouseEnter={() => setActiveIndex(index)} onFocus={() => setActiveIndex(index)}><title>{`${row.date}｜1星${fmt(row.oneStar)}条｜2星${fmt(row.twoStar)}条`}</title></rect>{index % 7 === 0 && <text x={x(index)} y={height - 23} textAnchor="middle" fontSize="10" fill="#718391">{String(row.date).slice(5)}</text>}</g>)}
      </svg>
    </div>
  );
}

function CompactTable({ columns, data, onRowSelect, selectedRowKey }: { columns: { key: string; label: string; format?: (value: unknown) => string }[]; data: DataRow[]; onRowSelect?: (row: DataRow) => void; selectedRowKey?: string }) {
  return <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_16px_42px_rgba(58,73,148,.08)]"><table className="w-full min-w-[960px] border-collapse text-left text-xs"><thead className="bg-[#eef0ff] text-cyan-800"><tr>{columns.map((c) => <th key={c.key} className="border-b border-[#e3e8f5] px-4 py-3 font-semibold">{c.label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{data.map((row, index) => { const rowKey = String(row.productId ?? row[columns[0].key]); return <tr key={`${rowKey}-${index}`} tabIndex={onRowSelect ? 0 : undefined} onClick={() => onRowSelect?.(row)} onKeyDown={(event) => { if (onRowSelect && (event.key === "Enter" || event.key === " ")) onRowSelect(row); }} className={`align-top transition ${onRowSelect ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-cyan-700" : ""} ${selectedRowKey === rowKey ? "bg-[#eef0ff]" : "hover:bg-[#f6f7ff]"}`}>{columns.map((c) => <td key={c.key} className="max-w-[360px] px-4 py-3 leading-5 text-slate-700">{c.format ? c.format(row[c.key]) : String(row[c.key] ?? "—")}</td>)}</tr>; })}</tbody></table></div>;
}

const osmStrategies = [
  {
    id: "01",
    category: "产品优化",
    title: "验证真实功效与香味表现",
    scope: "功效型与香味型高风险产品",
    owner: "产品研发牵头 · 质量与供应链协同",
    objective: ["8周内，试点产品每百件差评数较同口径基线下降至少20%。", "功效或无味/过淡等首要原因每百件发生数下降至少25%。", "退款、退货及难闻/过浓投诉不得恶化。"],
    baselines: ["功效型：魔法刷1.30 · 去油王1.00 · 油污净2.43", "香味型：洗衣精华300ML 2.24 · 衣柜留香珠套装2.17"],
    strategy: ["把评论中的失败场景转成标准测试用例，按材质、污渍、剂量和停留时间复测。", "为香味产品建立初始强度与1/3/7天留香曲线，按面料、空间和推荐用量盲测。", "检查不同批次、香型和SKU的一致性，区分偶发波动与稳定能力不足。", "核心场景仍不达标时，推进配方、材料、结构、香精负载或缓释方案调整。"],
    measurement: ["产品版本编码盲测，记录批次、SKU、剂量、材质、环境和测试人员。", "追踪每百件差评数、首要原因发生数、退款率、退货率及复购率。", "先做小样方案筛选，再以旧版/新版批次分层对照；达到样本量后再扩大。"],
  },
  {
    id: "02",
    category: "页面优化",
    title: "收窄承诺边界，降低预期落差",
    scope: "魔法刷 · 洗衣精华300ML · 去油王 · 油污净及其他价值感知问题产品",
    owner: "商品运营牵头 · 内容与产品协同",
    objective: ["8周内，“价值与预期”问题较基线下降至少20%。", "所有核心卖点均有对应测试条件、使用边界和验收证据。", "页面转化率不得出现显著下降，退款率不得恶化。"],
    baselines: ["预期不符类差评 → 较3–4月基线下降20%", "核心卖点证据覆盖率 → 100%"],
    strategy: ["删除无法稳定验证的绝对化描述，明确适用/不适用材质、污渍、空间和效果边界。", "补充标准用量、步骤、等待时间及真实条件下的前后对比。", "香味产品明确香调、强度等级、推荐用量和预计留香时间。", "将高频差评转为FAQ；对价格问题解释单位用量、可用次数和价值锚点。"],
    measurement: ["页面版本随机A/B测试，产品与批次保持一致，单独判断页面改动作用。", "追踪预期不符类差评/百件、页面转化率、退款率、跳出率及FAQ触达率。", "页面上线前建立卖点—测试证据清单；每两周复盘并决定保留、调整或回滚。"],
  },
  {
    id: "03",
    category: "供应链与质量优化",
    title: "把批次、套装与履约异常变成可拦截问题",
    scope: "包装破损/渗漏 · 错漏发 · 未收到/丢失 · 批次波动",
    owner: "供应链牵头 · 质量、仓储与履约协同",
    objective: ["包装、错漏发和物流异常在8周试点内下降至少30%。", "套装BOM扫码核验率达到100%，异常订单可追溯覆盖率达到95%以上。", "安全、刺激与过敏类评论保持100%人工复核。"],
    baselines: ["包装破损/渗漏30条", "错漏发29条 · 未收到/丢失25条"],
    strategy: ["按SKU、批次、仓库、班次、承运商和线路回溯异常订单。", "套装商品维护清晰BOM，出库前增加扫码、称重与异常件拦截。", "将高频失败场景纳入进料、过程和出货质检；按批次追踪功效与香味异常。", "对密封、跌落、运输振动及渗漏建立专项测试和复发预警。"],
    measurement: ["追踪破损/渗漏率、错漏发率、丢件率、扫码核验率和异常拦截率。", "采用分仓、分班次或分承运商阶梯上线，对照改造前后的订单级异常率。", "每周复盘复发问题；未完成证据定位前不将履约异常归因于产品配方。"],
  },
  {
    id: "04",
    category: "数据治理与复盘",
    title: "补齐归因证据，建立周级闭环",
    scope: "全量评论 · 订单 · SKU · 批次 · 页面版本",
    owner: "数据分析牵头 · 运营、客服与业务负责人复核",
    objective: ["完成200条人工抽检并达到标签准确率≥85%。", "信息不足占比由18.5%降至10%以下，明确原因覆盖率达到90%以上。", "订单、SKU、批次及页面版本关联覆盖率达到95%以上。"],
    baselines: ["无有效文本141条 · 无同期销量分母38条", "200条人工抽检尚待业务签字"],
    strategy: ["低星评价后触发结构化回访，补充产品版本、使用场景、剂量和失败原因。", "将评论、销量、退款、退货、客服、质量检测与页面版本汇入订单级数据表。", "自动生成高风险产品与重复问题清单，由业务人工复核核心结论和责任归属。", "建立问题负责人、目标指标、截止时间、验证结果与复发状态台账。"],
    measurement: ["追踪标签准确率、明确原因覆盖率、订单级关联率、问题关闭率和重复问题复发率。", "产品、页面与履约改动分别建实验组和对照组，不将多项改变同时上线。", "周级监控、双周复盘；未达到样本量时只报告方向，不下因果结论。"],
  },
];

function productStrategyCopy(issue: string, reason: string) {
  if (reason.includes("清洁") || reason.includes("去污") || issue === "产品功效") return {
    category: "产品优化",
    owner: "产品研发牵头 · 质量协同",
    validate: "按高频污渍、材质、剂量和接触时间完成对照复测；同步核查批次，并暂停无法由测试支持的强效果素材。",
    optimize: "依据复测结果调整配方、工具结构或使用说明，并让页面承诺与同一套功效测试标准对应。",
  };
  if (issue === "气味体验") return {
    category: "产品优化",
    owner: "产品研发牵头 · 质量与供应链协同",
    validate: "按标准剂量完成开封、使用后及2/12/24/48小时感官盲测，核对香精添加量、释放曲线和批次波动。",
    optimize: "验证香精负载、缓释或定香方案，并统一香调名称、强度等级、推荐剂量和预期留香边界。",
  };
  if (issue === "价值与预期") return {
    category: "页面优化",
    owner: "商品运营牵头 · 内容与产品协同",
    validate: "将差评中的失败场景逐项与商品页、达人素材和包装承诺对照，先下线无法验证的绝对化表述。",
    optimize: "用真实对照测试重写卖点，明确效果边界、适用对象、规格和价格锚点，减少预期落差。",
  };
  if (issue === "包装与容量" || issue === "产品质量") return {
    category: "供应链与质量优化",
    owner: "供应链牵头 · 质量与包装协同",
    validate: "按相关批次完成密封、跌落、运输振动或净含量抽检，区分生产、包装与履约环节。",
    optimize: "根据测试结果调整密封、缓冲、灌装或过程控制标准，并建立异常批次快速追溯与拦截机制。",
  };
  if (issue === "错漏发" || issue === "物流履约") return {
    category: "供应链与质量优化",
    owner: "仓储履约牵头 · 供应链协同",
    validate: "按SKU、仓库、班次、承运商和线路回溯异常订单，定位拣配、首扫、运输或妥投失败节点。",
    optimize: "增加BOM复核、扫码称重和异常件升级机制，并将错漏发率、丢件率和拦截率纳入验收。",
  };
  return {
    category: "数据治理与复盘",
    owner: "数据分析牵头 · 客服与业务复核",
    validate: "通过结构化回访补齐订单、SKU、批次、使用方法和失败场景，在证据完整后再确认责任与改进方向。",
    optimize: "先完善原因信息覆盖与订单级关联，再决定产品、页面、客服或履约流程的具体优化方案。",
  };
}

function ProductOsmStrategy({ productName, sales, count, currentRate, reasons }: { productName: string; sales: number; count: number; currentRate: number; reasons: ProductStrategyReason[] }) {
  const leadIssue = reasons[0]?.issue ?? "信息不足";
  const isScent = leadIssue === "气味体验";
  return <div className="space-y-5 rounded-[2rem] border border-white/10 bg-[#102b3b] p-4 shadow-[0_24px_70px_rgba(7,30,45,.22)] sm:p-6 lg:p-8"><div className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#0b2033] text-white lg:grid-cols-[1.4fr_.6fr]"><div className="p-6 sm:p-8"><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300">PRODUCT OSM · CURRENT PRODUCT FILTER</p><h3 className="mt-3 text-2xl font-semibold leading-snug sm:text-3xl">{productName}</h3><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">策略取该产品3–4月完整周期中数量最高的三个可归因原因；页面其他月份或原因筛选不会改写策略基线。</p></div><div className="grid grid-cols-3 border-t border-white/10 lg:border-l lg:border-t-0 lg:grid-cols-1"><div className="p-4 sm:p-5"><p className="text-[10px] text-slate-400">销量</p><p className="mt-1 text-xl font-semibold">{fmt(sales)}</p></div><div className="border-l border-white/10 p-4 sm:p-5 lg:border-l-0 lg:border-t"><p className="text-[10px] text-slate-400">差评</p><p className="mt-1 text-xl font-semibold">{fmt(count)}条</p></div><div className="border-l border-white/10 p-4 sm:p-5 lg:border-l-0 lg:border-t"><p className="text-[10px] text-slate-400">每百件</p><p className="mt-1 text-xl font-semibold">{rate(currentRate)}</p></div></div></div><div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]"><section className="overflow-hidden rounded-2xl border border-[#f2c7bc] bg-[#fff5f1]"><div className="flex items-center gap-3 bg-risk px-5 py-4 text-white"><span className="text-3xl font-semibold">O</span><span className="text-xs font-bold tracking-[0.12em]">OBJECTIVE · 目标</span></div><div className="p-5"><h4 className="text-xl font-semibold text-ink">8周内降低该产品核心差评</h4><div className="mt-5 space-y-3"><div className="rounded-xl bg-white p-4"><p className="text-xs text-slate-500">每百件差评数</p><p className="mt-2 text-lg font-semibold text-risk">{rate(currentRate)} → ≤{rate(currentRate * .8)}</p></div><div className="rounded-xl bg-white p-4"><p className="text-xs text-slate-500">首要原因</p><p className="mt-2 text-base font-semibold leading-6 text-ink">{reasons[0]?.reason ?? "需补充原因证据"}</p><p className="mt-1 text-xs text-slate-500">目标：每百件发生数下降至少25%</p></div><div className="rounded-xl bg-white p-4"><p className="text-xs text-slate-500">护栏指标</p><p className="mt-2 text-sm font-semibold leading-6 text-ink">{isScent ? "退款率不升；难闻/过浓投诉不升" : "退款、退货率不升；页面转化不显著下降"}</p></div></div><p className="mt-4 text-xs leading-6 text-slate-500">目标为试点门槛，正式阈值需在订单 cohort 基线建立后复核。</p></div></section><div className="space-y-5"><section className="overflow-hidden rounded-2xl border border-[#acd7dc] bg-[#eef8f8]"><div className="flex items-center gap-3 bg-cyan-700 px-5 py-4 text-white"><span className="text-3xl font-semibold">S</span><span className="text-xs font-bold tracking-[0.12em]">STRATEGY · 策略</span></div><div className="space-y-4 p-5">{reasons.length ? reasons.map((reason, index) => { const copy = productStrategyCopy(reason.issue, reason.reason); return <article key={`${reason.issue}-${reason.reason}`} className="rounded-2xl border border-cyan-900/10 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold text-cyan-800">{copy.category} · 策略 {index + 1}</p><h4 className="mt-2 text-xl font-semibold text-ink">{reason.reason}</h4><p className="mt-2 text-sm leading-6 text-slate-500">{reason.issue} · {fmt(reason.count)}条 · 占该产品差评{pct(reason.share)}</p></div><div className="min-w-[210px] rounded-xl bg-cyan-50 px-4 py-3"><p className="text-[10px] font-bold tracking-wide text-cyan-700">建议责任归属</p><p className="mt-1 text-sm font-semibold leading-6 text-cyan-950">{copy.owner}</p><p className="mt-2 text-[10px] leading-5 text-slate-500">评论标签：{reason.responsibility}</p></div></div><div className="mt-4 grid gap-3 lg:grid-cols-2"><div className="rounded-xl border-l-4 border-risk bg-[#fff8f5] p-4"><p className="text-xs font-bold text-risk">立即验证</p><p className="mt-2 text-sm leading-7 text-slate-700">{copy.validate}</p></div><div className="rounded-xl border-l-4 border-cyan-700 bg-[#f4faf9] p-4"><p className="text-xs font-bold text-cyan-800">具体优化</p><p className="mt-2 text-sm leading-7 text-slate-700">{copy.optimize}</p></div></div></article>; }) : <p className="rounded-xl bg-white p-5 text-sm leading-7 text-slate-600">该产品暂无足够可归因原因，先通过结构化回访补齐证据。</p>}</div></section><section className="overflow-hidden rounded-2xl border border-[#d6c9e8] bg-[#f6f2fb]"><div className="flex items-center gap-3 bg-[#6c568f] px-5 py-4 text-white"><span className="text-3xl font-semibold">M</span><span className="text-xs font-bold tracking-[0.12em]">MEASUREMENT · 验证</span></div><ol className="grid gap-3 p-5 lg:grid-cols-3">{["按购买日期建立实验 cohort，关联订单、SKU、批次和页面版本。", "追踪每百件差评数、首要原因发生数及退款、退货和转化护栏。", "产品改动与页面改动分别对照；达到样本量后再判断是否全面上线。"].map((text, index) => <li key={text} className="flex gap-3 rounded-xl bg-white p-4"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#6c568f]/10 text-xs font-bold text-[#6c568f]">{index + 1}</span><p className="text-sm leading-7 text-slate-700">{text}</p></li>)}</ol></section></div></div><p className="px-1 text-[11px] leading-6 text-slate-300">责任归属为建议牵头环节，不代表最终工程根因；上线改版或责任认定前，应完成批次、订单、复测或售后证据确认。</p></div>;
}

function OsmStrategyFramework() {
  return <div className="space-y-6 rounded-[2rem] border border-white/10 bg-[#102b3b] p-4 shadow-[0_24px_70px_rgba(7,30,45,.22)] sm:p-6 lg:p-8"><div className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#0b2033] text-white lg:grid-cols-[1.4fr_.6fr]"><div className="p-6 sm:p-8"><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300">OSM STRATEGY · MAR—APR BASELINE</p><h3 className="mt-3 max-w-3xl text-2xl font-semibold leading-snug sm:text-3xl">四类治理策略，共用一套目标与验证纪律</h3><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">策略固定基于3–4月整期证据，不随页面筛选变化。按产品、页面、供应链质量和数据治理分工，分别验证后再决定是否扩大改版。</p></div><div className="grid grid-cols-3 border-t border-white/10 lg:border-l lg:border-t-0 lg:grid-cols-1"><div className="p-4 sm:p-5"><p className="text-[10px] text-slate-400">策略类别</p><p className="mt-1 text-xl font-semibold">4类</p></div><div className="border-l border-white/10 p-4 sm:p-5 lg:border-l-0 lg:border-t"><p className="text-[10px] text-slate-400">试点周期</p><p className="mt-1 text-xl font-semibold">8周</p></div><div className="border-l border-white/10 p-4 sm:p-5 lg:border-l-0 lg:border-t"><p className="text-[10px] text-slate-400">归因要求</p><p className="mt-1 text-sm font-semibold sm:text-base">订单级对照</p></div></div></div>{osmStrategies.map((item) => <article key={item.id} className="overflow-hidden rounded-3xl border border-white/10 bg-[#f7faf9] shadow-sm"><header className="grid gap-4 border-b border-slate-200 bg-white px-5 py-6 md:grid-cols-[80px_1fr_auto] md:items-center sm:px-7"><span className="text-4xl font-semibold tracking-[-0.06em] text-slate-200">{item.id}</span><div><p className="text-[10px] font-bold tracking-[0.14em] text-cyan-700">OSM CATEGORY · {item.category}</p><h3 className="mt-1 text-xl font-semibold text-ink sm:text-2xl">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">适用范围：{item.scope}</p></div><div className="rounded-xl bg-cyan-50 px-4 py-3"><p className="text-[10px] font-bold tracking-wide text-cyan-700">建议责任归属</p><p className="mt-1 text-sm font-semibold leading-6 text-cyan-950">{item.owner}</p></div></header><div className="grid gap-4 p-4 sm:p-6 xl:grid-cols-3"><section className="overflow-hidden rounded-2xl border border-[#f2c7bc] bg-[#fff5f1]"><div className="flex items-center gap-3 bg-risk px-5 py-4 text-white"><span className="text-3xl font-semibold">O</span><span className="text-xs font-bold tracking-[0.12em]">OBJECTIVE · 目标</span></div><div className="p-5"><ul className="list-disc space-y-3 pl-5 text-sm leading-7 text-slate-700 marker:text-risk">{item.objective.map((text) => <li key={text} className="pl-1">{text}</li>)}</ul><div className="mt-5 space-y-2 border-t border-risk/15 pt-4">{item.baselines.map((text) => <p key={text} className="rounded-xl bg-white px-4 py-3 text-sm font-semibold leading-6 text-risk">{text}</p>)}</div><p className="mt-4 text-xs leading-6 text-slate-500">目标为首轮试点门槛，正式阈值需在订单 cohort 基线建立后复核。</p></div></section><section className="overflow-hidden rounded-2xl border border-[#acd7dc] bg-[#eef8f8]"><div className="flex items-center gap-3 bg-cyan-700 px-5 py-4 text-white"><span className="text-3xl font-semibold">S</span><span className="text-xs font-bold tracking-[0.12em]">STRATEGY · 策略</span></div><ol className="space-y-3 p-5">{item.strategy.map((text, index) => <li key={text} className="flex gap-3 rounded-xl bg-white p-4"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cyan-700/10 text-xs font-bold text-cyan-800">{index + 1}</span><p className="text-sm leading-7 text-slate-700">{text}</p></li>)}</ol></section><section className="overflow-hidden rounded-2xl border border-[#d6c9e8] bg-[#f6f2fb]"><div className="flex items-center gap-3 bg-[#6c568f] px-5 py-4 text-white"><span className="text-3xl font-semibold">M</span><span className="text-xs font-bold tracking-[0.12em]">MEASUREMENT · 验证</span></div><ol className="space-y-3 p-5">{item.measurement.map((text, index) => <li key={text} className="flex gap-3 rounded-xl bg-white p-4"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#6c568f]/10 text-xs font-bold text-[#6c568f]">{index + 1}</span><p className="text-sm leading-7 text-slate-700">{text}</p></li>)}</ol><div className="mx-5 mb-5 rounded-xl border border-[#6c568f]/15 bg-white/70 p-4 text-xs leading-6 text-slate-600"><b className="text-ink">统一决策规则：</b>实验前计算样本量；未达到样本量时只报告方向，不下因果结论。</div></section></div></article>)}<p className="px-1 text-[11px] leading-6 text-slate-300">责任归属为建议牵头环节，不代表最终工程根因；上线改版或责任认定前，应完成批次、订单、复测或售后证据确认。</p></div>;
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

  const monthOptions: Option[] = [{ value: "all", label: "全部月份" }, { value: "2026-03", label: "2026年3月" }, { value: "2026-04", label: "2026年4月" }];
  const productOptions: Option[] = [{ value: "all", label: "全部产品" }, ...productNameRows.map((row) => ({ value: String(row.productId), label: String(row.productName) })).sort((a, b) => a.label.localeCompare(b.label, "zh-CN"))];
  const issueOptions: Option[] = [{ value: "all", label: "全部一级原因" }, ...[...new Set(reviewFacts.map((row) => String(row.primaryIssue)))].sort().map((value) => ({ value, label: value }))];
  const reasonOptions: Option[] = [{ value: "all", label: "全部二级原因" }, ...[...new Set(reviewFacts.filter((row) => issueFilter === "all" || row.primaryIssue === issueFilter).map((row) => String(row.reason)))].sort().map((value) => ({ value, label: value }))];

  const filteredReviews = useMemo(() => reviewFacts.filter((row) => (monthFilter === "all" || row.month === monthFilter) && (productFilter === "all" || row.productId === productFilter) && (issueFilter === "all" || row.primaryIssue === issueFilter) && (reasonFilter === "all" || row.reason === reasonFilter)), [reviewFacts, monthFilter, productFilter, issueFilter, reasonFilter]);
  const filteredSales = useMemo(() => salesFacts.filter((row) => (monthFilter === "all" || row.month === monthFilter) && (productFilter === "all" || row.productId === productFilter)), [salesFacts, monthFilter, productFilter]);
  const totalSales = filteredSales.reduce((sum, row) => sum + num(row.sales), 0), totalReviews = filteredReviews.length, overallRate = totalSales ? totalReviews / totalSales * 100 : 0;

  const productAgg = useMemo<DataRow[]>(() => {
    const nameMap = new Map(productNameRows.map((row) => [String(row.productId), row]));
    const salesMap = new Map<string, number>(), reviewMap = new Map<string, DataRow[]>();
    filteredSales.forEach((row) => salesMap.set(String(row.productId), (salesMap.get(String(row.productId)) ?? 0) + num(row.sales)));
    filteredReviews.forEach((row) => { const id = String(row.productId); reviewMap.set(id, [...(reviewMap.get(id) ?? []), row]); });
    const ids = [...new Set([...salesMap.keys(), ...reviewMap.keys()])];
    const preliminary = ids.map((id) => { const reviews = reviewMap.get(id) ?? [], sales = salesMap.get(id) ?? 0, name = nameMap.get(id); const issueCounts = new Map<string, number>(), responsibilityCounts = new Map<string, number>(); reviews.forEach((r) => { issueCounts.set(String(r.primaryIssue), (issueCounts.get(String(r.primaryIssue)) ?? 0) + 1); responsibilityCounts.set(String(r.responsibility), (responsibilityCounts.get(String(r.responsibility)) ?? 0) + 1); }); const topIssue = [...issueCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "无差评", topResponsibility = [...responsibilityCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "无法判断"; return { productId: id, productName: String(name?.productName ?? id), aliases: String(name?.productAliases ?? ""), sales, count: reviews.length, share: totalReviews ? reviews.length / totalReviews : 0, rate: sales ? reviews.length / sales * 100 : 0, oneStar: reviews.filter((r) => r.star === "1星").length, twoStar: reviews.filter((r) => r.star === "2星").length, topIssue, topResponsibility, priority: String(priorityMeta.get(id)?.["治理优先级"] ?? "常规监测") } as DataRow; });
    const validRates = preliminary.filter((r) => num(r.sales) > 0).map((r) => num(r.rate)).sort((a, b) => a - b), counts = preliminary.map((r) => num(r.count)).sort((a, b) => a - b);
    const rateMedian = validRates[Math.floor(validRates.length / 2)] ?? 0, countMedian = counts[Math.floor(counts.length / 2)] ?? 0;
    return preliminary.map<DataRow>((row) => ({ ...row, quadrant: `${num(row.rate) >= rateMedian ? "高率" : "低率"}${num(row.count) >= countMedian ? "高量" : "低量"}` })).sort((a, b) => num(b.count) - num(a.count));
  }, [filteredReviews, filteredSales, productNameRows, totalReviews]);

  const monthFocusReviews = reviewFacts.filter((row) => monthFilter === "all" || row.month === monthFilter), monthFocusSales = salesFacts.filter((row) => monthFilter === "all" || row.month === monthFilter);
  const monthFocusReviewCounts = new Map<string, number>(), monthFocusSalesCounts = new Map<string, number>();
  monthFocusReviews.forEach((row) => monthFocusReviewCounts.set(String(row.productId), (monthFocusReviewCounts.get(String(row.productId)) ?? 0) + 1));
  monthFocusSales.forEach((row) => monthFocusSalesCounts.set(String(row.productId), (monthFocusSalesCounts.get(String(row.productId)) ?? 0) + num(row.sales)));
  const monthFocusProducts = [...priorityMeta.entries()].filter(([, meta]) => meta["治理优先级"] !== "常规监测").map(([productId]) => {
    const count = monthFocusReviewCounts.get(productId) ?? 0, sales = monthFocusSalesCounts.get(productId) ?? 0;
    return { productId, productName: String(productNameRows.find((row) => String(row.productId) === productId)?.productName ?? productId), count, rate: sales ? count / sales * 100 : 0 };
  }).filter((row) => row.count > 0).sort((a, b) => b.count - a.count || b.rate - a.rate).slice(0, 3);
  const monthFocusHeading = monthFilter === "all" ? "3–4月重点关注" : "本月重点关注";
  const monthFocusText = monthFocusProducts.length ? `${monthFocusProducts.map((row) => row.productName).join("、")}产品` : "暂无优先治理产品";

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
  const fullMonthlyRows = ["2026-03", "2026-04"].map((month) => { const reviews = reviewFacts.filter((row) => row.month === month), sales = salesFacts.filter((row) => row.month === month).reduce((sum, row) => sum + num(row.sales), 0); return { month, label: month === "2026-03" ? "3月" : "4月", count: reviews.length, sales, rate: sales ? reviews.length / sales * 100 : 0 } as DataRow; });
  const fullHighestMonth = [...fullMonthlyRows].sort((a, b) => num(b.rate) - num(a.rate))[0];
  const fullDailyCounts = new Map<string, { oneStar: number; twoStar: number }>(); reviewFacts.forEach((row) => { const date = String(row.date), current = fullDailyCounts.get(date) ?? { oneStar: 0, twoStar: 0 }; if (row.star === "1星") current.oneStar += 1; if (row.star === "2星") current.twoStar += 1; fullDailyCounts.set(date, current); });
  const fullDailyPeak = [...fullDailyCounts.entries()].map(([date, value]) => ({ date, ...value })).sort((a, b) => b.oneStar + b.twoStar - a.oneStar - a.twoStar)[0];
  const rateInsightText = fullLeadingRateProduct ? `${fullLeadingRateProduct.productName}以每百件${rate(fullLeadingRateProduct.rate)}条差评位居3–4月高差评率榜首。` : "3–4月暂无满足销量门槛的产品。";
  const scaleInsightText = fullLeadingScaleProduct ? `${fullLeadingScaleProduct.productName}贡献${fmt(fullLeadingScaleProduct.count)}条差评，占3–4月差评的${pct(fullLeadingScaleProduct.share)}，规模贡献最高。` : "3–4月暂无产品差评。";
  const scatterInsightText = fullHighHigh.length ? `3–4月高率高量象限共有${fmt(fullHighHigh.length)}个产品，${fullHighHigh[0].productName}以${fmt(fullHighHigh[0].count)}条差评成为其中规模最大的产品。` : "3–4月没有产品同时进入高差评率、高差评规模象限。";
  const categoryInsightText = fullLeadingCategory ? `${fullLeadingCategory[0]}共${fmt(fullLeadingCategory[1])}条，占3–4月差评的${pct(fullLeadingCategory[1] / reviewFacts.length)}，是最大的一级问题类型。` : "3–4月暂无一级问题数据。";
  const monthlyInsightText = fullHighestMonth ? `${fullHighestMonth.label}每百件差评数为${rate(fullHighestMonth.rate)}，是3–4月中差评发生率更高的月份。` : "3–4月暂无月度数据。";
  const dailyInsightText = fullDailyPeak ? `${fullDailyPeak.date}为3–4月留评峰值，共${fmt(fullDailyPeak.oneStar + fullDailyPeak.twoStar)}条，其中1星${fmt(fullDailyPeak.oneStar)}条、2星${fmt(fullDailyPeak.twoStar)}条。` : "3–4月暂无日度评论数据。";
  const strategyProductRow = productFilter === "all" ? undefined : fullProductRows.find((row) => String(row.productId) === productFilter);
  const strategyProductFacts = productFilter === "all" ? [] : reviewFacts.filter((row) => String(row.productId) === productFilter);
  const strategyReasonMap = new Map<string, DataRow[]>();
  strategyProductFacts.filter((row) => row.causeStatus === "可归因" && !["信息不足", "其他", "其他问题"].includes(String(row.primaryIssue))).forEach((row) => {
    const key = `${row.primaryIssue}|||${row.reason}`;
    strategyReasonMap.set(key, [...(strategyReasonMap.get(key) ?? []), row]);
  });
  const strategyProductReasons: ProductStrategyReason[] = [...strategyReasonMap.entries()].map(([key, facts]) => {
    const [issue, reason] = key.split("|||"), ownerCounts = new Map<string, number>();
    facts.forEach((fact) => String(fact.responsibility || "无法判断").split(/[；、]/).forEach((owner) => { if (owner) ownerCounts.set(owner, (ownerCounts.get(owner) ?? 0) + 1); }));
    const responsibility = [...ownerCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([owner]) => owner).join("、") || "无法判断";
    return { issue, reason, count: facts.length, share: strategyProductFacts.length ? facts.length / strategyProductFacts.length : 0, responsibility };
  }).sort((a, b) => b.count - a.count).slice(0, 3);
  const monthlyData = useMemo(() => ["2026-03", "2026-04"].filter((month) => monthFilter === "all" || monthFilter === month).map((month) => { const reviews = filteredReviews.filter((row) => row.month === month), sales = filteredSales.filter((row) => row.month === month).reduce((sum, row) => sum + num(row.sales), 0); return { month, label: month === "2026-03" ? "3月" : "4月", sales, count: reviews.length, rate: sales ? reviews.length / sales * 100 : 0 } as DataRow; }), [filteredReviews, filteredSales, monthFilter]);
  const monthlyMix = useMemo(() => { const map = new Map<string, number>(); filteredReviews.forEach((row) => { const key = `${row.month}|||${row.primaryIssue}`; map.set(key, (map.get(key) ?? 0) + 1); }); return [...map.entries()].map(([key, value]) => { const [month, issue] = key.split("|||"); return { month, issue, value } as DataRow; }).sort((a, b) => String(a.month).localeCompare(String(b.month))); }, [filteredReviews]);
  const categories = useMemo(() => { const map = new Map<string, number>(); filteredReviews.forEach((row) => map.set(String(row.primaryIssue), (map.get(String(row.primaryIssue)) ?? 0) + 1)); return [...map.entries()].map(([key, value]) => ({ key, label: key, value, share: totalReviews ? value / totalReviews : 0 } as DataRow)).sort((a, b) => num(b.value) - num(a.value)); }, [filteredReviews, totalReviews]);
  const noTextCauseCount = filteredReviews.filter((row) => row.causeStatus === "无评论文本/仅星级").length;
  const unclearCauseCount = filteredReviews.filter((row) => row.causeStatus === "有文本但原因不明确").length;
  const productSlices = useMemo(() => productAgg.filter((row) => num(row.count) > 0).map((row) => ({ key: row.productId, label: row.productName, value: row.count, rate: row.rate } as DataRow)), [productAgg]);
  const topRate = useMemo(() => productAgg.filter((row) => num(row.sales) >= 500).sort((a, b) => num(b.rate) - num(a.rate)).slice(0, 10), [productAgg]);
  const dailyTrend = useMemo(() => { const start = monthFilter === "2026-04" ? "2026-04-01" : "2026-03-01", end = monthFilter === "2026-03" ? "2026-03-31" : "2026-04-30"; const map = new Map<string, { oneStar: number; twoStar: number }>(); filteredReviews.forEach((row) => { const date = String(row.date), current = map.get(date) ?? { oneStar: 0, twoStar: 0 }; if (row.star === "1星") current.oneStar += 1; if (row.star === "2星") current.twoStar += 1; map.set(date, current); }); return dateRange(start, end).map((date) => ({ date, oneStar: map.get(date)?.oneStar ?? 0, twoStar: map.get(date)?.twoStar ?? 0 } as DataRow)); }, [filteredReviews, monthFilter]);

  useEffect(() => { if (productFilter !== "all") setSelectedProduct(productFilter); }, [productFilter]);
  const priorityRows = productAgg.filter((row) => row.priority !== "常规监测" && ((issueFilter === "all" && reasonFilter === "all") || num(row.count) > 0)).slice(0, 12);
  const priorityIds = new Set(rows(reportData.priorityProducts).filter((row) => row["治理优先级"] !== "常规监测").map((row) => String(row["Product ID"])));
  const priorityDrillOptions = productNameRows.filter((row) => priorityIds.has(String(row.productId))).map((row) => productAgg.find((item) => String(item.productId) === String(row.productId)) ?? row);
  const linkedProductOption = productFilter !== "all" && !priorityIds.has(productFilter) ? productNameRows.find((row) => String(row.productId) === productFilter) : undefined;
  const drillProductOptions = linkedProductOption ? [...priorityDrillOptions, linkedProductOption] : priorityDrillOptions;
  useEffect(() => { if (!drillProductOptions.some((row) => String(row.productId) === selectedProduct) && drillProductOptions.length) setSelectedProduct(String(drillProductOptions[0].productId)); }, [drillProductOptions, selectedProduct]);
  const hasSelectedPriorityProduct = drillProductOptions.some((row) => String(row.productId) === selectedProduct);
  const selectedFacts = hasSelectedPriorityProduct ? filteredReviews.filter((row) => String(row.productId) === selectedProduct) : [];
  const reasonRows = useMemo(() => { const map = new Map<string, DataRow[]>(); selectedFacts.forEach((row) => { const reason = String(row.reason); map.set(reason, [...(map.get(reason) ?? []), row]); }); return [...map.entries()].map(([reason, facts]) => { const issueCounts = new Map<string, number>(), respCounts = new Map<string, number>(); facts.forEach((fact) => { issueCounts.set(String(fact.primaryIssue), (issueCounts.get(String(fact.primaryIssue)) ?? 0) + 1); respCounts.set(String(fact.responsibility), (respCounts.get(String(fact.responsibility)) ?? 0) + 1); }); const issue = [...issueCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "信息不足", responsibility = [...respCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "无法判断"; const overallReasonCount = filteredReviews.filter((row) => row.reason === reason).length, overallShare = totalReviews ? overallReasonCount / totalReviews : 0, productShare = selectedFacts.length ? facts.length / selectedFacts.length : 0; return { key: reason, label: reason, value: facts.length, issue, responsibility, share: productShare, concentration: overallShare ? productShare / overallShare : 0 } as DataRow; }).sort((a, b) => num(b.value) - num(a.value)); }, [selectedFacts, filteredReviews, totalReviews]);
  const fragranceFacts = selectedFacts.filter((row) => row.primaryIssue === "气味体验");
  const fragranceRows = useMemo(() => {
    const map = new Map<string, DataRow[]>();
    fragranceFacts.forEach((row) => {
      const fragrance = String(row.fragrance || "香味未标明");
      map.set(fragrance, [...(map.get(fragrance) ?? []), row]);
    });
    return [...map.entries()].map(([fragrance, facts]) => {
      const reasonCounts = new Map<string, number>();
      facts.forEach((fact) => reasonCounts.set(String(fact.reason), (reasonCounts.get(String(fact.reason)) ?? 0) + 1));
      const topReason = [...reasonCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "原因不明确";
      return { key: fragrance, label: fragrance, value: facts.length, share: fragranceFacts.length ? facts.length / fragranceFacts.length : 0, topReason } as DataRow;
    }).sort((a, b) => num(b.value) - num(a.value));
  }, [fragranceFacts]);
  const selectedName = hasSelectedPriorityProduct ? productNameRows.find((row) => String(row.productId) === selectedProduct)?.productName ?? "请选择产品" : "当前筛选下暂无优先治理产品";
  const selectedFullFacts = hasSelectedPriorityProduct ? reviewFacts.filter((row) => String(row.productId) === selectedProduct) : [];
  const selectedFullReasonCounts = new Map<string, number>(); selectedFullFacts.forEach((row) => selectedFullReasonCounts.set(String(row.reason), (selectedFullReasonCounts.get(String(row.reason)) ?? 0) + 1));
  const selectedFullLeadingReason = [...selectedFullReasonCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const selectedFullScentFacts = selectedFullFacts.filter((row) => row.primaryIssue === "气味体验");
  const selectedFullFragranceCounts = new Map<string, number>(); selectedFullScentFacts.forEach((row) => { const fragrance = String(row.fragrance || "香味未标明"); selectedFullFragranceCounts.set(fragrance, (selectedFullFragranceCounts.get(fragrance) ?? 0) + 1); });
  const selectedFullLeadingFragrance = [...selectedFullFragranceCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const reasonInsightText = selectedFullLeadingReason ? `${selectedName}在3–4月最主要的二级原因是${selectedFullLeadingReason[0]}，共${fmt(selectedFullLeadingReason[1])}条，占该产品完整周期差评的${pct(selectedFullLeadingReason[1] / selectedFullFacts.length)}。` : `${selectedName}在3–4月暂无可归因的二级原因。`;
  const fragranceInsightText = selectedFullLeadingFragrance ? `${selectedName}在3–4月的气味类差评主要集中于${selectedFullLeadingFragrance[0]}，共${fmt(selectedFullLeadingFragrance[1])}条，占该产品完整周期气味问题的${pct(selectedFullLeadingFragrance[1] / selectedFullScentFacts.length)}。` : `${selectedName}在3–4月暂无可识别的香味问题。`;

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
        <section className="relative overflow-hidden px-5 pb-5 pt-7 lg:px-10 lg:pb-8 lg:pt-10"><div className="mx-auto grid max-w-[1480px] min-w-0 gap-5 lg:grid-cols-[1.35fr_.65fr]"><div className="dashboard-panel relative min-w-0 overflow-hidden p-7 sm:p-10 lg:p-12"><div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#5966ff]/[.07]" /><div className="absolute -bottom-28 right-28 h-52 w-52 rounded-full bg-[#31d7a1]/10" /><div className="relative"><div className="mb-7 flex max-w-full flex-wrap gap-2 overflow-hidden text-[10px] font-semibold tracking-[0.08em] text-cyan-800 sm:text-[11px]"><span className="rounded-lg bg-[#eef0ff] px-3 py-1.5">UK MARKET</span><span className="rounded-lg bg-[#eef0ff] px-3 py-1.5">1–2 STAR REVIEWS</span><span className="rounded-lg bg-[#eef0ff] px-3 py-1.5">MAR—APR 2026</span></div><p className="text-sm font-medium text-cyan-800">产品 · 质量 · 运营 · 履约联合治理报告</p><h1 className="mt-4 text-5xl font-semibold leading-none tracking-[-0.04em] text-ink sm:text-6xl">评论分析总览</h1><p className="mt-5 max-w-3xl text-xl font-semibold leading-snug text-ink sm:text-2xl">把差评从“声音”变成可执行的产品优先级</p><p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">当前筛选覆盖{fmt(totalSales)}件销量与{fmt(totalReviews)}条差评，重点识别高发生率、高规模产品及其主要问题。</p></div></div><aside className="relative min-w-0 self-stretch overflow-hidden rounded-2xl bg-gradient-to-br from-[#7b61ff] via-[#5966ff] to-[#3046ef] p-6 text-white shadow-[0_22px_55px_rgba(66,76,197,.24)] sm:p-7"><div className="absolute -right-12 -top-14 h-40 w-40 rounded-full bg-white/10" /><div className="relative"><div className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-white/85"><span className="h-2 w-2 rounded-full bg-[#31d7a1] shadow-[0_0_0_5px_rgba(49,215,161,.18)]" />月度重点</div><p className="mt-5 text-xs font-semibold text-white/75">{monthFocusHeading}</p><p className="mt-2 text-xl font-semibold leading-snug text-white sm:text-2xl">{monthFocusText}</p><div className="mt-6 rounded-2xl bg-white/10 p-4"><p className="text-[10px] font-bold tracking-[0.08em] text-white/70">当前筛选</p><p className="mt-2 text-sm font-semibold leading-6 text-white">当前每百件差评数为{rate(overallRate)}，涉及{productAgg.filter((row) => num(row.count) > 0).length}个产品。</p><div className="mt-3 grid grid-cols-2 gap-3 text-xs"><div className="rounded-xl bg-white/10 p-3"><p className="text-white/65">当前销量</p><p className="mt-1 text-base font-semibold text-white">{fmt(totalSales)}件</p></div><div className="rounded-xl bg-white/10 p-3"><p className="text-white/65">当前差评</p><p className="mt-1 text-base font-semibold text-white">{fmt(totalReviews)}条</p></div></div></div></div></aside></div></section>

        <section className="mx-auto max-w-[1480px] px-5 py-10 lg:px-10"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"><KpiCard label="筛选销量" value={fmt(totalSales)} note="当前月份与产品范围" /><KpiCard label="筛选差评数" value={fmt(totalReviews)} note="当前筛选范围" /><KpiCard label="每百件差评数" value={rate(overallRate)} note="差评数 ÷ 销量 × 100" tone="risk" /><KpiCard label="涉及产品" value={fmt(productAgg.filter((row) => num(row.count) > 0).length)} note="至少出现1条差评" /><KpiCard label="1星占比" value={pct(totalReviews ? filteredReviews.filter((row) => row.star === "1星").length / totalReviews : 0)} note="当前差评中的1星比例" tone="amber" /></div><MetricGlossary overallRate={overallRate} /></section>

        <ConclusionsSection />

        <RecommendationsSection />

        <motion.section {...reveal} id="products" className="mx-auto max-w-[1480px] scroll-mt-36 px-5 py-16 lg:px-10"><SectionTitle eyebrow="PRODUCT RISK" title="产品风险" description="发生率回答‘哪个产品更容易产生差评’，规模占比回答‘哪个产品贡献了最多差评’。点击产品即可联动全看板。" /><div className="grid gap-6 xl:grid-cols-[.85fr_1.15fr]"><article className="dashboard-card p-5 md:p-7"><div className="mb-5"><p className="text-sm font-semibold text-ink">高差评率产品榜</p><p className="mt-1 text-xs text-slate-500">销量≥500件｜每百件差评数</p></div><ChartInsight text={rateInsightText} /><BarRanking data={topRate} valueKey="rate" unit="" onSelect={(row) => handleProductSelect(String(row.productId))} selectedKey={productFilter} /></article><article className="dashboard-card p-5 md:p-7"><div className="mb-3"><p className="text-sm font-semibold text-ink">所有产品差评规模占比</p><p className="mt-1 text-xs text-slate-500">点击产品可联动其他图表</p></div><ChartInsight text={scaleInsightText} /><DonutChart data={productSlices} emptyText="当前筛选条件下没有产品差评。" centerLabel="产品差评规模" onSelect={(row) => handleProductSelect(String(row.key))} selectedKey={productFilter} /></article></div><article className="dashboard-card mt-6 p-4 sm:p-7"><div className="mb-5"><p className="text-sm font-semibold text-ink">差评率 × 差评规模四象限</p><p className="mt-1 text-xs text-slate-500">圆点大小代表销量；悬浮查看详情，点击联动筛选</p></div><ScatterQuadrant data={productAgg.filter((row) => num(row.sales) > 0 && num(row.count) > 0)} insightText={scatterInsightText} onSelect={(row) => handleProductSelect(String(row.productId))} selectedKey={productFilter} /></article></motion.section>

        <section className="bg-white/55 py-14"><motion.div {...reveal} className="mx-auto max-w-[1480px] px-5 lg:px-10"><div className="mb-6"><h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink">优先治理产品</h2><p className="mt-2 text-sm text-slate-600">综合差评发生率与差评规模，点击任一行可联动查看产品详情。</p></div><CompactTable data={priorityRows} onRowSelect={(row) => handleProductSelect(String(row.productId))} selectedRowKey={productFilter} columns={[{ key: "productName", label: "产品名称" }, { key: "priority", label: "治理优先级" }, { key: "sales", label: "销量", format: fmt }, { key: "count", label: "差评数", format: fmt }, { key: "share", label: "差评占比", format: pct }, { key: "rate", label: "每百件差评数", format: rate }, { key: "topIssue", label: "主要问题" }, { key: "topResponsibility", label: "责任环节" }]} /></motion.div></section>

        <section id="causes" className="scroll-mt-36 bg-ink pt-16 text-white"><motion.div {...reveal} className="mx-auto max-w-[1480px] px-5 lg:px-10"><SectionTitle dark eyebrow="ROOT CAUSES" title="原因下钻" description="点击一级或二级原因即可联动查看对应产品、规模和趋势。" /><div className="mb-6 flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-sm font-bold text-cyan-200">01</span><div><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300">CAUSE LEVEL</p><h3 className="mt-1 text-2xl font-semibold text-white">一级原因</h3><p className="mt-2 text-sm text-slate-300">先识别差评属于哪类问题，再进入具体原因和责任环节。</p></div></div><div className="grid gap-8 xl:grid-cols-[1.15fr_.85fr]"><div className="rounded-3xl bg-white p-6 text-slate-900 shadow-xl"><p className="mb-1 text-sm font-semibold text-ink">一级问题类型</p><p className="mb-4 text-xs text-slate-500">当前筛选范围｜差评数量与占比</p><ChartInsight text={categoryInsightText} /><DonutChart data={categories} emptyText="当前筛选条件下没有一级问题数据。" centerLabel="一级问题" onSelect={(row) => handleIssueSelect(String(row.key))} selectedKey={issueFilter} /><details className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-400"><summary className="cursor-pointer list-none">ⓘ 原因信息覆盖说明</summary><p className="mt-2 leading-6">当前有{fmt(noTextCauseCount + unclearCauseCount)}条评论未形成明确二级原因，其中{fmt(noTextCauseCount)}条仅有星级、{fmt(unclearCauseCount)}条文本未指出具体问题；均计入差评总数，不进入具体原因排序。</p></details></div><div className="rounded-3xl border border-white/15 bg-white/[0.06] p-6"><p className="text-sm font-semibold text-white">主要问题洞察</p><div className="mt-5 space-y-4">{categories.slice(0, 3).map((row, index) => <button type="button" key={String(row.key)} aria-pressed={issueFilter === String(row.key)} onClick={() => handleIssueSelect(String(row.key))} className={`w-full rounded-2xl border p-5 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-300 ${issueFilter === String(row.key) ? "border-cyan-300 bg-white/15" : "border-white/10 bg-white/[0.06] hover:bg-white/10"}`}><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.14em] text-cyan-300">TOP {index + 1}</p><h3 className="mt-2 text-lg font-semibold text-white">{row.label}</h3></div><p className="text-2xl font-semibold tabular-nums text-white">{pct(row.share)}</p></div><p className="mt-3 text-xs text-slate-300">{fmt(row.value)}条差评</p></button>)}</div></div></div></motion.div></section>

        <motion.section {...reveal} className="bg-ink px-5 py-14 text-white lg:px-10"><div className="mx-auto max-w-[1480px]"><div className="mb-6 flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-sm font-bold text-cyan-200">02</span><div><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300">CAUSE LEVEL</p><h3 className="mt-1 text-2xl font-semibold text-white">二级原因</h3><p className="mt-2 text-sm text-slate-300">在选定产品内定位具体失败场景，并关联责任环节与集中程度。</p></div></div><div className="mb-6 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="选择产品">{drillProductOptions.map((row) => { const id = String(row.productId); return <button key={id} role="tab" aria-selected={selectedProduct === id} onClick={() => handleProductSelect(id)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-300 ${selectedProduct === id ? "border-white bg-white text-ink" : "border-white/15 bg-white/[0.06] text-slate-300 hover:border-white/40 hover:text-white"}`}>{row.productName}</button>; })}</div><div className="mb-5"><p className="text-xl font-semibold text-white">{selectedName}</p><p className="mt-1 text-xs text-slate-400">{selectedFacts.length ? `${fmt(selectedFacts.length)}条差评｜原因构成合计100%` : "请选择产品或调整筛选条件"}</p></div><div className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]"><article className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl"><p className="mb-3 text-sm font-semibold text-ink">二级原因数量与占比</p><ChartInsight text={reasonInsightText} /><DonutChart data={reasonRows} emptyText="当前筛选条件下该产品没有原因数据。" centerLabel="二级原因" onSelect={(row) => handleReasonSelect(String(row.key), String(row.issue))} selectedKey={reasonFilter} /></article><div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-1">{reasonRows.slice(0, 3).map((row, index) => <button type="button" key={String(row.key)} aria-pressed={reasonFilter === String(row.key)} onClick={() => handleReasonSelect(String(row.key), String(row.issue))} className={`rounded-3xl border bg-white p-5 text-left shadow-xl transition focus:outline-none focus:ring-2 focus:ring-cyan-300 ${reasonFilter === String(row.key) ? "border-cyan-300 ring-1 ring-cyan-300" : "border-white/10 hover:border-cyan-300/70"}`}><div className="flex items-center justify-between"><span className="rounded-full bg-cyan-100 px-3 py-1 text-[11px] font-bold text-cyan-800">#{index + 1} · {row.issue}</span><span className="text-xs font-semibold text-risk">{fmt(row.value)}条 · {pct(row.share)}</span></div><h3 className="mt-3 text-lg font-semibold text-ink">{row.label}</h3><div className="mt-3 grid grid-cols-2 gap-3 text-xs"><div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">责任环节</p><p className="mt-1 font-semibold text-ink">{row.responsibility}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">集中倍数</p><p className="mt-1 font-semibold text-ink">{fmt(row.concentration, 2)}×</p></div></div></button>)}</div></div></div></motion.section>

        {selectedFullScentFacts.length > 0 && <motion.section {...reveal} className="mx-auto -mt-8 max-w-[1480px] px-5 pb-16 lg:px-10"><article className="overflow-hidden rounded-3xl border border-cyan-700/15 bg-[#eef6f5] p-6 shadow-sm sm:p-8"><div className="mb-6"><p className="text-[11px] font-bold tracking-[0.16em] text-cyan-700">SCENT DRILLDOWN</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-ink sm:text-2xl">问题香味款式</h3><p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">{selectedName}在当前筛选下共有{fmt(fragranceFacts.length)}条气味类差评，图表展示各香型的差评数量、占比和主要问题。</p></div><div className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]"><div className="rounded-3xl border border-slate-200 bg-white p-6"><p className="mb-3 text-sm font-semibold text-ink">香味差评数量与占比</p><ChartInsight text={fragranceInsightText} /><DonutChart data={fragranceRows} emptyText="当前筛选条件下没有可用于香味下钻的差评。" centerLabel="问题香味" /></div><div className="rounded-3xl border border-slate-200 bg-white p-6"><p className="text-sm font-semibold text-ink">各香味的主要气味问题</p><div className="mt-5 space-y-3">{fragranceRows.map((row, index) => <div key={String(row.key)} className="grid grid-cols-[32px_minmax(88px,1fr)_auto] items-center gap-3 rounded-2xl bg-slate-50 p-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[11px] font-bold text-slate-500">{index + 1}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{row.label}</p><p className="mt-1 truncate text-xs text-slate-500">主要问题：{row.topReason}</p></div><div className="text-right"><p className="text-sm font-semibold tabular-nums text-risk">{fmt(row.value)}条</p><p className="mt-1 text-xs tabular-nums text-slate-500">{pct(row.share)}</p></div></div>)}</div><p className="mt-4 text-[11px] text-slate-400">部分SKU未注明香型，统一显示为“香味未标明”。</p></div></div></article></motion.section>}

        <motion.section {...reveal} id="monthly" className="mx-auto max-w-[1480px] scroll-mt-36 px-5 py-16 lg:px-10"><SectionTitle eyebrow="MONTHLY CHANGE" title="月度变化" description="比较3月与4月的差评发生率、问题结构和每日1星/2星留评节奏。" /><div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]"><div className="dashboard-card p-6"><MonthlyComparison data={monthlyData} insightText={monthlyInsightText} /></div><div className="dashboard-card p-6"><p className="mb-5 text-sm font-semibold text-ink">问题结构对比</p><IssueMix data={monthlyMix} insightText={categoryInsightText} onSelectIssue={handleIssueSelect} selectedIssue={issueFilter} /></div></div><div className="mt-6"><DailyTrend data={dailyTrend} insightText={dailyInsightText} /></div><div className="mt-6 flex gap-3 rounded-2xl bg-amber/10 p-5"><span className="mt-1 text-amber"><Icon name="alert" /></span><p className="text-sm leading-7 text-slate-700"><b className="text-ink">解读提示：</b>评论日期不等于购买日期，日度曲线反映留评节奏，月度差评率可能受到跨月评价影响。</p></div></motion.section>

        <section id="actions" className="scroll-mt-36 bg-[#e9ecff] py-16"><motion.div {...reveal} className="mx-auto max-w-[1480px] px-5 lg:px-10"><SectionTitle eyebrow="OPTIMIZATION STRATEGY · OSM" title="优化策略" description="可按当前筛选产品查看专属策略，也可按产品、页面、供应链质量与数据治理四类责任体系查看综合策略。" /><div className="dashboard-panel mb-6 flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"><div className="inline-flex w-full rounded-xl bg-[#eef0ff] p-1 sm:w-auto" role="group" aria-label="选择策略视图"><button type="button" disabled={productFilter === "all"} onClick={() => setStrategyMode("product")} aria-pressed={strategyMode === "product"} className={`flex-1 rounded-lg px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none ${strategyMode === "product" ? "bg-cyan-700 text-white shadow-sm" : "text-slate-600 hover:text-cyan-800"}`}>分类产品</button><button type="button" onClick={() => setStrategyMode("comprehensive")} aria-pressed={strategyMode === "comprehensive"} className={`flex-1 rounded-lg px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-700 sm:flex-none ${strategyMode === "comprehensive" ? "bg-cyan-700 text-white shadow-sm" : "text-slate-600 hover:text-cyan-800"}`}>综合策略</button></div><p className="px-2 text-xs leading-6 text-slate-500">{productFilter === "all" ? "当前未筛选具体产品，默认展示综合策略。" : `当前产品：${strategyProductRow?.productName ?? productFilter}`}</p></div>{strategyMode === "product" && strategyProductRow ? <ProductOsmStrategy productName={String(strategyProductRow.productName)} sales={num(strategyProductRow.sales)} count={num(strategyProductRow.count)} currentRate={num(strategyProductRow.rate)} reasons={strategyProductReasons} /> : <OsmStrategyFramework />}</motion.div></section>

        <motion.section {...reveal} id="trust" className="mx-auto max-w-[1480px] scroll-mt-36 px-5 py-16 lg:px-10"><SectionTitle eyebrow="TRUST & CAVEATS" title="可信度" description="覆盖范围足以支持产品优先级判断；以下限制会影响差评率和月度变化的解读。" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="分析周期" value="2026.03–04" note="英国市场" /><KpiCard label="销售覆盖" value={fmt(reportData.kpi["总销量"])} note="件" /><KpiCard label="可匹配差评" value={fmt(reportData.kpi["匹配差评数"])} note="条" /><KpiCard label="评论关联覆盖率" value={pct(num(reportData.kpi["匹配差评数"]) / (num(reportData.kpi["匹配差评数"]) + num(reportData.kpi["无销售分母评论"])), 2)} note="38条无销售分母" /></div><div className="mt-6 grid gap-4 lg:grid-cols-3">{[{ t: "指标口径", d: "每百件差评数是1–2星评论数除以同期销量，不是全部评论中的差评占比。" }, { t: "时间口径", d: "评论日期不等于购买日期，月度变化反映留评时间，可能受到跨月评价影响。" }, { t: "归因边界", d: "原因标签用于定位排查方向，最终责任仍需结合批次、订单和履约证据确认。" }].map((item) => <article key={item.t} className="dashboard-card p-5"><p className="text-sm font-semibold text-ink">{item.t}</p><p className="mt-2 text-xs leading-6 text-slate-600">{item.d}</p></article>)}</div></motion.section>
      </main>
      <footer className="border-t border-[#e3e8f5] bg-white"><div className="mx-auto grid max-w-[1480px] gap-6 px-5 py-10 text-xs text-slate-500 lg:grid-cols-[1fr_auto] lg:px-10"><div><p className="font-semibold text-ink">2026年3–4月英国商品差评分析</p><p className="mt-2 leading-6">筛选器联动月份、产品和一级原因；主指标为1–2星差评数 ÷ Items sold × 100。</p><a href="https://www.esthercui.cn/" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(89,102,255,.2)] transition hover:bg-cyan-800 focus:outline-none focus:ring-2 focus:ring-cyan-700 focus:ring-offset-2">进入主页 <Icon name="arrow" /></a></div><div className="flex flex-col gap-2 lg:items-end"><span className="inline-flex items-center gap-2"><Icon name="source" />数据源</span><span>评论登记表.xlsx</span><span>英国产品数据.xlsx</span></div></div></footer>
    </div>
  );
}

export default App;
