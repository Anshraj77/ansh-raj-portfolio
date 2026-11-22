# Ansh Raj Portfolio

A fast, responsive portfolio for project coordination, business analysis, and AI & software engineering. It is built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, and React Flow.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Check the production version before deployment:

```bash
npm run build
npm start
```

## Optional integrations

Copy `.env.example` to `.env.local` and add only the integrations you want.

- `FORMSPREE_ENDPOINT`: enables the contact form. Without it, the form shows the direct email fallback.
- `GITHUB_TOKEN`: enables real pinned GitHub repositories using the GitHub GraphQL API. Without it, the portfolio shows a live public repository feed instead.
- `NEXT_PUBLIC_SITE_URL`: set this to the final HTTPS URL, for example `https://anshraj.dev`, so canonical URLs, sitemap and structured data point to the correct domain.

The chat widget is intentionally local and answers only from the portfolio’s known content; it does not send prompts or visitor messages to an AI provider.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Add the optional environment variables above in Vercel Project Settings.
4. Deploy. Vercel detects Next.js automatically.
5. In Vercel, connect the custom domain when it is ready and update `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS address.

## Launch checklist

- [ ] Add a Formspree form endpoint and send a real test message.
- [ ] Add a GitHub token if you want actual pinned repositories rather than recent public repositories.
- [ ] Replace project GitHub profile fallbacks with the individual project repository links.
- [ ] Add the marked screenshots, diagrams and demo links to the case studies.
- [ ] Connect a custom domain such as `anshraj.dev` and set `NEXT_PUBLIC_SITE_URL`.
- [ ] Add the deployed link to LinkedIn, GitHub and the resume header.
- [ ] Add the domain property to Google Search Console and submit `/sitemap.xml`.
- [ ] Run Lighthouse in a production deployment and resolve any project-specific findings.
