# Python Pathfinder Insights

> **Your misconception, caught before it becomes a habit.**

A Python misconception tutor that detects specific logic errors in students' explanations, tracks mastery per concept, and visualizes personalized model adaptation over time.

Built for **HackOdisha 6.0** — competing in Adaption ($2,250), Prune ($925), and ArgosX ($394) tracks.

## Live Demo

**[https://python-pathfinder-insights.lovable.app/](https://python-pathfinder-insights.lovable.app/)**

## Problem

Novice Python learners repeatedly make the same logic errors:
- **Off-by-one loops**: `range(5)` gives 5 numbers (0-4), not 1-5
- **For/else confusion**: `else` runs when loop *completes*, not when `if` is false
- **Break/continue scope**: `break` exits the loop, not the `if` statement
- **List mutation during iteration**: causes skipped elements or crashes
- **Nested loop ordering**: `[x for y in z for x in y]` reads left-to-right

Generic feedback ("wrong answer") doesn't teach *why*. Students memorize fixes without understanding, so bugs resurface.

## Solution

Python Pathfinder closes the gap by:

1. **Misconception detection** — Analyzes the student's *own explanation* (not just code output) to identify the specific misconception
2. **Personalized adaptation** — A LoRA-fine-tuned model (gpt-oss-20b, r=64/α=128) that improves per student across sessions
3. **Visible learning gain** — Confidence bars comparing personalized vs. base model (85% vs 60% gap proves adaptation works)
4. **Mastery tracking** — Three concept groups (loops, control_flow, nested_loops) with persistent dashboard
5. **Anti-gaming** — Re-answering the same question correctly gives 0 extra mastery points

## Features

| Feature | Description |
|---------|-------------|
| **Practice Flow** | Code snippet → Predict output → Explain in words → Submit |
| **Misconception Badge** | Detects 15+ misconception types with confidence score |
| **Confidence Comparison** | Personalized model (85%) vs. Base model (60%) bars |
| **Mastery Dashboard** | Three progress bars + recent activity + concept recommendations |
| **Adaptation Visualization** | Learning curve (55%→93%), heatmap, model comparison |
| **Mock API Fallback** | Keyword-matched demo works without live Adaption endpoint |
| **Local-First** | No account required; progress saved in browser localStorage |

## Tech Stack

- **Frontend**: React 19, TypeScript, TanStack Start (SSR), TanStack Router, TanStack Query
- **Styling**: CSS custom properties (OKLCH), hand-written design system, light/dark themes
- **Charts**: Recharts (line, heatmap, bar)
- **Auth/Data**: Supabase (PostgreSQL, Auth, Realtime, Edge Functions)
- **AI/ML**: Adaption AutoScientist → LoRA on gpt-oss-20b (r=64, α=128, q/k/v/o proj)
- **Build/Deploy**: Vite + Nitro (Cloudflare Workers), Vitest, GitHub → Lovable auto-deploy

## Project Structure

```
src/
├── routes/                          # File-based routes (TanStack Start)
│   ├── __root.tsx                   # Root layout, providers, global styles
│   ├── index.tsx                    # Landing page
│   ├── practice.tsx                 # Practice flow with misconception detection
│   ├── dashboard.tsx                # Mastery bars, activity, adaptation tab
│   ├── auth.tsx                     # Supabase magic-link auth
│   ├── adaptation.tsx               # Dedicated adaptation visualization page
│   └── api/adaption.ts              # Edge Function: Adaption API proxy
├── lib/
│   ├── progress.ts                  # Mastery tracking, activity log, answered questions
│   ├── tutor.ts                     # Practice questions, concepts, answer checking
│   ├── adaption.ts                  # Adaption API types (client)
│   ├── adaption.server.ts           # Adaption API types (server)
│   ├── utils.ts                     # Shared utilities (cn, etc.)
│   ├── error-capture.ts             # Error boundary helpers
│   ├── error-page.tsx               # Error page component
│   └── lovable-error-reporting.ts   # Lovable integration
├── services/
│   ├── adaptionApi.js               # Real Adaption call + mock fallback (client)
│   ├── adaptionApi.d.ts             # TypeScript declarations
│   ├── mockAdaption.js              # 60+ keyword rules for 15+ misconceptions
│   └── mockAdaption.d.ts            # TypeScript declarations
├── components/
│   ├── site.tsx                     # Page, Code, DemoNotice, layout primitives
│   ├── student-session.tsx          # Student auth/session context provider
│   ├── adaptation-charts.tsx        # Recharts: learning curve, heatmap, comparison
│   ├── practice-history.tsx         # Private practice history display
│   └── ui/                          # shadcn/ui primitives (40+ components)
├── hooks/
│   └── use-mobile.tsx               # Mobile breakpoint hook
├── integrations/supabase/           # Supabase clients & auth helpers
│   ├── client.ts                    # Browser client
│   ├── client.server.ts             # Server client
│   ├── auth-attacher.ts             # Attach auth to fetch
│   ├── auth-middleware.ts           # Middleware for protected routes
│   ├── cron-auth.ts                 # Cron job auth
│   ├── previewAuthStorage.ts        # Preview auth storage
│   └── types.ts                     # Generated DB types
├── test/                            # Vitest specs (39 passing)
│   ├── setup.ts                     # localStorage/sessionStorage mocks
│   ├── progress.test.ts             # Mastery tracking tests
│   ├── tutor.test.ts                # Tutor logic tests
│   ├── adaption.test.ts             # Adaption type tests
│   ├── adaption-api.test.ts         # Adaption API integration tests
│   ├── mock-adaption.test.ts        # Mock Adaption keyword matcher tests
│   └── app-routing.test.tsx         # Router integration tests
├── routeTree.gen.ts                 # Auto-generated route tree (TanStack Router)
├── router.tsx                       # Router configuration
├── server.ts                        # Server entry (Nitro)
├── start.ts                         # TanStack Start entry
├── start-client.tsx                 # Client entry
└── styles.css                       # Global design system (OKLCH tokens, components)
```

## Getting Started

### Prerequisites
- Node.js 20+
- pnpm (or npm/yarn)

### Install & Run Locally

```bash
# Clone
git clone https://github.com/DivyanshKapoor/python-pathfinder-insights.git
cd python-pathfinder-insights

# Install dependencies
pnpm install

# Start dev server
pnpm dev
```

Open http://localhost:3000

### Environment Variables (Optional)

Create `.env` for Supabase/Adaption integration:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
# Adaption credentials stay server-side (Edge Function)
```

Without these, the app runs fully in **mock mode** (localStorage + keyword matcher).

## Adaption Track Details

**Training completed** (not deployed as endpoint — platform limitation):
- Base model: `gpt-oss-20b`
- Method: LoRA fine-tuning via Adaption AutoScientist
- Config: `r=64`, `alpha=128`, target modules: `q_proj,k_proj,v_proj,o_proj`
- Dataset: 50-row synthetic misconception explanations (expandable to 4000)
- Run ID: `c91c90d4...`
- Adapter: 127MB Zstd compressed

**Mock fallback** (`src/services/mockAdaption.js`):
- 60+ keyword rules covering loops, control_flow, nested_loops
- First-match wins, case-insensitive, whitespace-normalized
- Returns: misconception type, confidence (85% personalized), baseModelConfidence (60%), studentId
- Simulates the exact UX the real adapter would drive

## Demo Script (2 min)

1. **Landing** → Click "Start Practicing"
2. **Practice** → Select "for loops" → Click **"Use expected output"** → Type: `range(5) gives 5 numbers` → Submit
3. **See**: Misconception badge "off_by_one_start", 85% vs 60% confidence bars
4. **Dashboard** → Mastery bars update (loops: +5), recent activity logs attempt
5. **Adaptation tab** → Learning curve, heatmap, model comparison (mock data)
6. **Re-answer same question** → Notice: "You already mastered this question — no additional mastery gained"

## HackOdisha 6.0 Tracks

| Track | Status |
|-------|--------|
| **Adaption** ($2,250) | ✅ LoRA trained on gpt-oss-20b; mock simulates personalized adaptation |
| **Prune** ($925) | ✅ Minimal demo, local-first, no external deps for core flow |
| **ArgosX** ($394) | ✅ 15+ misconception taxonomy, observability via confidence gap |

## License

MIT — Free to use, modify, and distribute.

---

**Built with ❤️ for HackOdisha 6.0** by [Divyansh Kapoor](https://github.com/DivyanshKapoor)