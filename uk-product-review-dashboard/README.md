# UK Product Review Dashboard

Interactive management dashboard for the March-April 2026 UK product review analysis. It combines product risk ranking, issue drilldowns, daily review trends, and product-level optimization strategies in one responsive report.

## Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion

## Local development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Production build

```bash
pnpm build
pnpm preview
```

The dashboard uses a reviewed, embedded analytical snapshot in `src/data/reportData.ts`. It does not require a backend or runtime environment variables.

## Deployment

The repository includes a minimal `vercel.json`. Import the repository into Vercel or run `vercel --prod` from the project root. Vercel installs dependencies with the committed lockfile and publishes `dist`.
