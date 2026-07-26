<div align="center">

<img src="public/prepsetu-hero.png" alt="PrepSetu AI placement coach preview" width="100%" />

# PrepSetu

### AI Placement Coach for Indian Engineers

Practice realistic technical, HR, and coding interviews for Indian campus placements. PrepSetu gives students adaptive questions, AI scoring, follow-up prompts, interview history, and a personalised improvement plan.

[![Live Website](https://img.shields.io/badge/Live%20Website-16A34A?style=for-the-badge&logo=vercel&logoColor=white)](https://placement-prep-ai-one.vercel.app)
[![Start Mock Interview](https://img.shields.io/badge/Start%20Mock%20Interview-2563EB?style=for-the-badge)](https://placement-prep-ai-one.vercel.app/interview/setup)
[![Sample Report](https://img.shields.io/badge/Sample%20Report-7C3AED?style=for-the-badge)](https://placement-prep-ai-one.vercel.app/sample-report)

![Next.js](https://img.shields.io/badge/Next.js-15-111827?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)
![Postgres](https://img.shields.io/badge/Neon-Postgres-00E599?style=flat-square&logo=postgresql&logoColor=111827)
![Razorpay](https://img.shields.io/badge/Razorpay-Checkout-0B72E7?style=flat-square)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?style=flat-square&logo=stripe&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Ready-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## Live Product

| Page | Link |
| --- | --- |
| Website | <https://placement-prep-ai-one.vercel.app> |
| Mock interview setup | <https://placement-prep-ai-one.vercel.app/interview/setup> |
| Student dashboard | <https://placement-prep-ai-one.vercel.app/student-dashboard> |
| Company prep kits | <https://placement-prep-ai-one.vercel.app/company-prep> |
| College pilots | <https://placement-prep-ai-one.vercel.app/colleges> |
| Pricing | <https://placement-prep-ai-one.vercel.app/pricing> |
| Sample report | <https://placement-prep-ai-one.vercel.app/sample-report> |
| Security | <https://placement-prep-ai-one.vercel.app/security> |

## What It Does

PrepSetu is a placement preparation platform for Indian engineering students. It combines a curated interview question bank with AI evaluation, student accounts, session history, college readiness dashboards, billing, and admin review tools.

The product is designed around realistic campus placement workflows: students choose their role, branch, company type, interview round, focus topics, and difficulty, then receive a structured interview with scoring and next-step guidance.

## Core Features

- Role, branch, interview round, company type, difficulty, topic, and question-count setup.
- Curated static question bank for DSA, CS fundamentals, and HR/behavioral rounds.
- Bank-first question selection with unseen-question tracking per session.
- Optional AI rephrasing for fresher-friendly variation.
- AI answer evaluation with a shared 0-5 rubric.
- One follow-up maximum per answer to keep interviews focused.
- Explicit skip handling for empty answers, `skip`, `pass`, `i don't know`, `i dont know`, and `idk`.
- Session summary with strengths, topics to revise, and next steps.
- Password-authenticated student accounts with signed HTTP-only sessions.
- Neon Postgres persistence for dashboards, interview history, institutions, and support flows.
- Protected admin review for sessions, institutions, pilot requests, and onboarding.
- India-first Razorpay checkout with Stripe fallback, billing verification, and webhook-ready payment handling.
- Optional ElevenLabs question audio with browser speech fallback.
- Marketing pages for colleges, company prep, pricing, sample reports, security, privacy, refund, and support.

## Tech Stack

| Layer | Tools |
| --- | --- |
| App framework | Next.js App Router, React 19, TypeScript |
| UI | Tailwind CSS, Framer Motion, Lucide React |
| AI | Anthropic API through the AI SDK |
| Voice | ElevenLabs API with browser speech fallback |
| Database | Neon Postgres, SQL migrations, repository helpers |
| Auth | Signed HTTP-only session cookies |
| Billing | Razorpay orders and verification, Stripe checkout and webhook routes |
| Hosting | Vercel |
| Tests | Node test runner through `tsx --test` |
| Video assets | HyperFrames and Remotion short-form video projects |

## Product Structure

```txt
app/
  (marketing)/          Public pages, pricing, sample reports, college pages
  admin/                Protected admin dashboard and institution tooling
  api/                  Auth, billing, interview, admin, student, support routes
  interview/            Candidate interview experience
components/             Shared UI and product components
db/                     Schema and versioned migrations
lib/                    Auth, billing, AI, repositories, security, site config
public/                 Favicons, manifest, PrepSetu hero artwork
scripts/                Database migration runner
tests/                  Unit and integration-style tests
prepsetu-shorts/        HyperFrames vertical marketing short
prepsetu-remotion/      Remotion video composition source
```

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run migrate
npm run dev
```

Open <http://localhost:3000>.

## Environment Variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon Postgres connection string for accounts, dashboards, interview history, billing, and institutions. |
| `AUTH_SECRET` | Yes in production | Long random secret used to sign HTTP-only session cookies. |
| `ADMIN_PASSWORD` | Yes in production | Strong password for the protected admin dashboard. |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | Canonical deployed origin, currently `https://placement-prep-ai-one.vercel.app`. |
| `ANTHROPIC_API_KEY` | Yes for real AI evaluation | Without it, the app returns safe fallback evaluations so the UI does not crash. |
| `ANTHROPIC_MODEL` | No | Overrides the default Anthropic model. |
| `REPHRASE_QUESTIONS` | No | Set `false` to use bank wording exactly. |
| `ELEVENLABS_API_KEY` | No | Enables natural interviewer question audio through a protected server route. |
| `ELEVENLABS_VOICE_ID` | No | Overrides the default interviewer voice. |
| `ELEVENLABS_MODEL_ID` | No | Defaults to the configured multilingual model for English and Hindi question audio. |
| `RAZORPAY_KEY_ID` | Yes for India checkout | Razorpay key used to create India-first orders. |
| `RAZORPAY_KEY_SECRET` | Yes for India checkout | Razorpay secret used only on the server. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Yes for paid checkout | Stripe publishable key used by client billing flows. |
| `STRIPE_SECRET_KEY` | Yes for paid checkout | Stripe secret key used by server checkout and verification routes. |
| `STRIPE_WEBHOOK_SECRET` | Yes for production billing | Stripe webhook signing secret. |

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Next.js development server. |
| `npm run build` | Build the production app. |
| `npm run vercel-build` | Run migrations, then build for Vercel. |
| `npm run migrate` | Apply SQL migrations from `db/migrations`. |
| `npm run start` | Start the production server after a build. |
| `npm run lint` | Run ESLint across JS, JSX, TS, and TSX files. |
| `npm run typecheck` | Run TypeScript without emitting files. |
| `npm test` | Run tests from `tests/*.test.ts`. |

## Database

Versioned SQL migrations live in `db/migrations` and are tracked through the `prepsetu_schema_migrations` table.

```bash
npm run migrate
```

Vercel runs the same migration command before `next build` through the `vercel-build` script. New schema changes should be added as ordered migration files.

## Video And Marketing Assets

This repository includes two video workspaces for short-form PrepSetu marketing:

- `prepsetu-shorts/`: HyperFrames vertical short with storyboard, script, design notes, and preview source.
- `prepsetu-remotion/`: Remotion composition for a programmatic 1080x1920 product short.

Rendered videos, snapshots, and local video build outputs are ignored so the repository stays lightweight.

These assets are useful for website media, launch posts, GitHub profile previews, and social clips.

## Production Checklist

- Configure `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`, AI provider keys, and payment provider keys in Vercel.
- Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before promotion.
- Confirm Razorpay verification and Stripe webhook delivery in production mode.
- Confirm admin access and institution onboarding flows.
- Review sample reports and dashboard history after a real interview session.

## Status

PrepSetu is an active full-stack product build with the live deployment available at:

<https://placement-prep-ai-one.vercel.app>
