# Storyboard

**Format:** 1080x1920 vertical short.
**Audio:** Silent-first with optional VO from SCRIPT.md; no narration file generated in this version.
**VO direction:** Calm, confident placement mentor. Short pauses between claims.
**Style basis:** DESIGN.md, captured page tokens, captured hero image, and site UI components.

## Asset Audit

| Asset | Type | Assign to Beat | Role |
| --- | --- | --- | --- |
| `capture/assets/prepsetu-hero.png` | Hero image | Beat 1 | Full-bleed student mock-interview visual with slow push-in |
| `capture/assets/svgs/logo-3b1348a1.svg` | Brand SVG | Beats 1 and 5 | Message-square logo mark inside CSS brand lockup |
| `capture/assets/svgs/svg-9ecc76e1.svg` | Mic icon | Beat 2 | Live mock / answer recording signal |
| `capture/assets/svgs/svg-e5d8f233.svg` | Target icon | Beats 3 and 4 | Readiness and next-action motif |
| `capture/assets/svgs/svg-1bf51e37.svg` | File icon | Beat 3 | Report and sample-report signal |

## Beat 1 - Hook (0.00s-4.20s)

**Concept:** Start inside the actual website hero. The student image slowly pushes forward while the brand signal assembles over it. The viewer should immediately understand this is about interview practice before the real campus round.

**Visual:** Full-bleed hero image, dark radial overlay, PrepSetu mark, bold headline, proof chips for 500+ diagnostic mocks, question-level scoring, and a 7-day improvement plan. A small mock-report card floats in the lower layer.

**Animation:** Hero photo breathes forward. Brand lockup drops in. Headline rises with weight. Proof chips cascade. Mock card tilts in as a secondary focal point.

**Transition:** Zoom through into Beat 2.

## Beat 2 - Adaptive Interview (4.20s-8.05s)

**Concept:** The website becomes a live mock console. The candidate answers, the AI follows up, and the system watches for evidence rather than surface confidence.

**Visual:** Dark mock-interview shell with status lights, AI listening badge, chat bubbles, timer, question counter, and live readiness signal. Three feature tiles sit below: structured answer practice, practice/real modes, readiness engine.

**Animation:** Console slides up, chat bubbles cascade, readiness bar fills, timer snaps into place, feature tiles fan in with separate rhythms.

**Transition:** Vertical push into Beat 3.

## Beat 3 - Readiness Report (8.05s-11.95s)

**Concept:** The video moves from practice to proof. The answer turns into a report the student can act on.

**Visual:** Split dark/light report canvas. A 72/100 readiness ring dominates, with score bars for technical accuracy, conceptual depth, communication, confidence, problem-solving, and follow-up performance.

**Animation:** Ring draws around the score. The number counts to 72. Bars grow in staggered order, and a small report file icon draws attention to the sample report.

**Transition:** Push slide into Beat 4.

## Beat 4 - Coaching Loop (11.95s-15.30s)

**Concept:** Weak answers are not the end; they become the next useful practice task.

**Visual:** Soft-slate dashboard with four cards: first readiness score, attempt-by-attempt history, weak topics, and recommended task. Below it, a compact daily-practice stack shows DSA, CS fundamentals, HR, aptitude, and project drills.

**Animation:** Cards arrive as a structured dashboard, progress rows fill, and the next-action card gets an amber pulse.

**Transition:** Blur crossfade into Beat 5.

## Beat 5 - CTA (15.30s-18.50s)

**Concept:** Resolve into a clean action moment. The viewer has seen the promise, the product loop, and the proof; now the CTA is simple.

**Visual:** PrepSetu brand lockup, headline "Start your mock before the real one", Start Interview button, pricing chips for Rs 149, Rs 299, and Rs 699, and a View Sample Report secondary path.

**Animation:** Brand mark locks up. CTA button fills from emerald. Pricing chips step in. Final scene fades to dark at the end.

## Production Architecture

```
prepsetu-shorts/
├── index.html
├── DESIGN.md
├── SCRIPT.md
├── STORYBOARD.md
├── capture/
│   ├── screenshots/
│   ├── assets/
│   │   ├── prepsetu-hero.png
│   │   └── svgs/
│   └── extracted/
└── snapshots/
```
