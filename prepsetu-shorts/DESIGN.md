# Design System

## Overview

PrepSetu is a focused SaaS experience for Indian engineering students preparing for campus placements. The site alternates between a dark, photographic hero/report mode and clean white or slate-tinted dashboard sections. The visual language is practical and high-confidence: heavy black headings, compact 8px UI cards, readiness bars, chat bubbles, score rings, and pricing cards. The brand should feel like a serious placement coach, not a generic education app.

## Colors

- **Ink Surface**: `#020617` - dark hero, report, nav button, and privacy-section background.
- **Primary Surface**: `#FFFFFF` - main section and card background.
- **Soft Surface**: `#F8FAFC` - dashboard and process-section background.
- **Primary Text**: `#0F172A` - slate-black headings and dense UI text.
- **Secondary Text**: `#475569` - paragraph and supporting UI copy.
- **Border Quiet**: `#E2E8F0` - card borders, progress tracks, and dividers.
- **Emerald Action**: `#059669` - primary CTA and active progress.
- **Emerald Signal**: `#34D399` - live status, readiness bars, and success emphasis.
- **Teal Highlight**: `#99F6E4` - dark-mode label and micro-signal color.
- **Amber Proof**: `#FCD34D` - improvement-plan, urgency, and benchmark accents.

## Typography

- **Primary Sans**: `ui-sans-serif`, `system-ui`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `sans-serif`. The site uses system UI typography rather than custom fonts.
- **Heading Style**: 900 weight, large, compact, and direct. Hero headline is 72px on desktop; video headlines should stay 78px+ in portrait.
- **Body Style**: 600-700 weight for short readable phrases; avoid thin body text over image backgrounds.
- **Data Style**: Tabular numerals for scores, timers, and pricing. Numbers should feel like UI evidence, not decorative stats.

## Elevation

Depth comes from quiet card borders, soft shadows, and surface changes rather than heavy glass or dramatic drop shadows. The site uses `0 18px 60px rgba(15, 23, 42, 0.10)` for soft lift, plus dark panels with `rgba(255,255,255,0.10)` borders. In video, preserve this by layering UI panels and score surfaces with subtle shadows and emerald/amber bars.

## Components

- **Hero Photo Overlay**: Full-bleed student interview image with a dark readable overlay and bold white headline.
- **Readiness Signal Mark**: Message-square brand mark paired with four ascending emerald bars.
- **Live Mock Console**: Dark interview panel with status dots, AI listening badge, chat bubbles, timer, and live readiness signal.
- **Readiness Ring**: Circular score visualization with emerald progress and amber benchmark accent.
- **Score Bar Stack**: Label, horizontal track, emerald-to-amber fill, and right-aligned number.
- **Setup Card**: Compact label/value rows for target role, company type, difficulty, and personalization.
- **Pricing Cards**: Three 8px cards with one featured emerald-ring plan.

## Do's and Don'ts

### Do's

- Use dark hero/report moments to create contrast, then return to white or `#F8FAFC` UI sections.
- Keep headings heavy, short, and highly readable on mobile video.
- Reuse emerald bars, score rings, chat bubbles, and compact dashboard cards as brand motifs.
- Show real placement-prep vocabulary: DSA, DBMS, OS, projects, HR, TCS, readiness, follow-ups.
- Keep card radius close to 8px and borders quiet.

### Don'ts

- Do not use purple/blue neon gradients or generic AI-glow styling.
- Do not turn the brand into a playful student app; keep it focused and outcome-oriented.
- Do not use oversized rounded-pill cards everywhere; the site mostly uses 8px UI cards.
- Do not invent unrelated stats beyond the captured `500+ diagnostic mocks`, `72/100`, and listed plan prices.
- Do not make text-only scenes; every beat needs a UI, score, or captured asset layer.
