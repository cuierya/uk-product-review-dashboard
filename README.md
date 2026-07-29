# 英国商品差评分析看板

面向产品、质量、商品运营、供应链与数据团队的英国市场评论分析报告。看板基于 2026 年 3–4 月销量与 1–2 星评论数据，综合展示风险规模、差评发生率、原因诊断、行动建议和 OSM 优化策略。

线上地址：[https://analysis.esthercui.cn](https://analysis.esthercui.cn)

## 核心功能

- 月份、产品、一级原因和二级原因全局联动筛选
- 销量、差评数、每百件差评数、产品数和 1 星占比等关键指标
- 产品差评率排名、差评规模占比和风险四象限
- 一级原因、二级原因及产品场景下钻
- 3 月与 4 月指标、问题结构和每日评论趋势对比
- 表格化行动建议，包含行动对象、责任归属、衡量指标和交付结果
- 分类产品与综合策略两种 OSM 展示模式
- 指标口径、时间边界和归因限制说明

## 技术栈

- React 19
- TypeScript
- Vite 8
- Tailwind CSS 4
- Framer Motion
- pnpm

项目不依赖数据库或运行时环境变量，数据快照保存在 `src/data/reportData.ts`。

## 项目结构

Git 仓库根目录用于保存项目说明和版本记录，Vercel 应用根目录为：

```text
uk-product-review-dashboard/
├── public/
│   └── favicon.svg
├── src/
│   ├── data/
│   │   └── reportData.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── pnpm-lock.yaml
├── vercel.json
└── vite.config.ts
```

## 本地运行

进入应用目录：

```bash
cd uk-product-review-dashboard
pnpm install --frozen-lockfile
pnpm dev
```

生产构建：

```bash
pnpm build
pnpm preview
```

构建结果输出到 `dist/`。

## Vercel 部署

现有 Vercel 项目名称为 `uk-product-review-dashboard`，Root Directory 设置为 `uk-product-review-dashboard`。

仓库中的 `vercel.json` 固定使用：

- Install Command：`pnpm install --frozen-lockfile`
- Build Command：`pnpm build`
- Output Directory：`dist`

无需配置环境变量。推送到 GitHub `main` 分支后，可以由 Vercel Git Integration 自动触发生产部署，也可以在应用目录运行：

```bash
vercel --prod
```

## 数据与指标口径

- 分析周期：2026 年 3–4 月
- 市场：英国
- 评论范围：1–2 星评论
- 每百件差评数：`1–2 星评论数 ÷ 同期销量 × 100`
- 管理结论与综合策略固定基于完整分析周期，不随页面筛选变化
- 原因标签和责任归属用于提出排查方向，最终根因仍需结合订单、SKU、批次、复测或履约证据确认

更新分析数据时，需要重新生成并替换 `src/data/reportData.ts`，随后执行生产构建与页面校验。

## 主页

[进入 Esther Cui 主页](https://www.esthercui.cn/)
