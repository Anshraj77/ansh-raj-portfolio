# Ansh Raj Portfolio

An animated Next.js portfolio with illustrated case studies, a downloadable résumé, and a chat assistant that answers questions about Ansh’s work.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check a production build, run `npm run build` and then `npm start`.

## Enable the live assistant

Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY` to an [OpenAI API project key](https://platform.openai.com/api-keys) with API billing enabled. Restart the development server after editing the file. Keep the key in a server environment variable.

Visitors can ask free-form questions and follow-ups without an account. The server sends the most recent turns to the OpenAI Responses API along with public portfolio facts from `lib/content.ts`. It requests `store: false`. The site holds the conversation in memory until the visitor starts a new chat or reloads. When the API key is missing or the provider is unavailable, the chat labels its answers as coming from the portfolio guide and offers links to the relevant pages.

| Variable | Use |
| --- | --- |
| `OPENAI_API_KEY` | Enables live AI responses. |
| `OPENAI_MODEL` | Optional Responses API model override. Defaults to `gpt-4.1-mini`. |
| `NEXT_PUBLIC_SITE_URL` | Canonical HTTPS URL for metadata, the sitemap, and structured data. |
| `CONTACT_EMAIL_PROVIDER` | Set to `formsubmit` to deliver to the verified inbox in `lib/content.ts`. |
| `FORMSPREE_ENDPOINT` | Enables direct contact form delivery through Formspree. |
| `GITHUB_TOKEN` | Enables pinned GitHub repositories. The public feed shows recent repositories by default. |

## Deploy on Vercel

1. Push this repository to GitHub and import it as a Next.js project in [Vercel](https://vercel.com/new).
2. In Project Settings → Environment Variables, add `OPENAI_API_KEY` for the environments where you want live AI. Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS address and add any optional integrations you use.
3. Deploy and open the site. Ask the assistant what Ansh worked on at Intuitive Robotics, then ask a follow-up about the models he evaluated.

The chat route is a Node.js Vercel Function. It limits request size, recent turns, output length, and request frequency within each running instance. For a shared limit across production instances, configure a [Vercel WAF rate-limit rule](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for `POST /api/chat`.

## Connect the contact form

Production uses FormSubmit when `CONTACT_EMAIL_PROVIDER=formsubmit`. The visitor's browser submits directly to FormSubmit from the verified portfolio domain. The first submission requests one-time activation from the inbox listed in `lib/content.ts`. Once the address is verified, submit a test through the deployed contact form and confirm it appears in that inbox.

To use Formspree, leave `CONTACT_EMAIL_PROVIDER` unset and configure its endpoint.

1. [Create a form in Formspree](https://help.formspree.io/articles/building-your-form/building-an-html-form) and set its target email to `anshr8872@gmail.com`. Verify the address in Formspree.
2. Copy the form’s Integration endpoint, such as `https://formspree.io/f/YOUR_FORM_ID`, into `FORMSPREE_ENDPOINT` in Vercel Project Settings → Environment Variables. For local delivery, set the same variable in `.env.local` and restart the development server.
3. Redeploy the updated project. Submit a test from the deployed contact form and confirm it appears under Formspree Submissions and in the target inbox.

When delivery is unavailable, the form keeps the visitor’s text and lets them copy it or open a draft in their email app.

## Update the portfolio

Edit `lib/content.ts` for case studies, experience, and skills. Notes live in `content/notes/`. The project covers are illustrations of the work, and the project pages include interactive diagrams of the actual workflows.
