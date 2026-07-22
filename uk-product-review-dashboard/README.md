# 英国商品差评分析看板

2026年3–4月英国商品差评分析与治理看板。项目使用 React、TypeScript、Vite 和 Tailwind CSS 构建，数据已经固化在 `src/data/reportData.ts`，不需要数据库或环境变量。

## 本地运行

```bash
pnpm install --frozen-lockfile
pnpm dev
```

生产构建：

```bash
pnpm build
pnpm preview
```

构建结果输出到 `dist/`。

## 上传到 GitHub

在当前目录执行：

```bash
git init
git add .
git commit -m "Initial dashboard release"
git branch -M main
git remote add origin <你的 GitHub 仓库地址>
git push -u origin main
```

## 部署到 Vercel

1. 在 Vercel 中选择 **Add New → Project**。
2. 导入刚才上传的 GitHub 仓库。
3. Framework Preset 选择 **Vite**；项目根目录保持仓库根目录。
4. Build Command 使用 `pnpm build`，Output Directory 使用 `dist`。
5. 不需要添加环境变量，直接部署即可。

仓库中的 `vercel.json` 已包含对应构建配置。GitHub 后续推送到分支时，Vercel Git Integration 可以自动生成预览或生产部署。

## 数据说明

- 分析周期：2026年3–4月
- 市场：英国
- 主要指标：每百件差评数 = 1–2星差评数 ÷ 同期销量 × 100
- 当前为静态数据快照；更新数据时需要同步更新 `src/data/reportData.ts`
