# zone-less · Signal Graph

Portfolio concept **"Signal Graph"** for **Mohamed Alaa**, Angular Frontend Developer.
Live: <https://zone-less-signal-graph.vercel.app> · Arabic: <https://zone-less-signal-graph.vercel.app/ar>

> The site *is* a living Signals dependency graph. Click anywhere in the hero and a signal travels only
> along the dependent edges: only those nodes "re-render". That is zoneless change detection, made visible.

## What's inside

- **Hero graph**: a dependency-free 2D-canvas engine (`src/app/graph/engine.ts`, ~4 kB gzipped) with pointer
  attraction, directed k-nearest edges that flow with the reading direction (LTR →, RTL ←), click pulses,
  ambient pulses and named-signal nodes. Lazy-loaded with `@defer (on idle)` after first paint; the server
  HTML ships a CSS dot-grid poster. The loop pauses off-screen (IntersectionObserver) and in hidden tabs,
  DPR ≤ 1.5 (1.25 on mobile), fewer nodes on mobile. `prefers-reduced-motion` gets one static frame.
- **Headline "computes"**: `signal('Mohamed Alaa')` types in, the role scrambles and resolves on every pulse.
  Arabic scrambles with connecting Arabic letters and resolves **per word**, so letters stay joined.
- **EN ⇄ AR mirrored flip**: the language switch arms a View Transition where the logo, nav, title, CTAs…
  glide to their mirrored RTL/LTR positions while the page wipes in from the new reading-start side.
- **Theme pulse**: dark (neon on near-black) / light (ink-on-paper blueprint). Toggling is a circular
  View Transition plus a signal pulse from the button.
- **Project nodes** with ports and a signal running around the border; cards morph into case studies
  (shared-element View Transitions). Experience is a **signal wire** filled by CSS scroll-driven animations.
  Skills are **dependency trees** whose edges light up on hover. Home has a scroll-synced `effect()` section.
- **Terminal easter egg**: press `~` (or the footer button). `help`, `whoami`, `projects`, `open work`,
  `lang ar`, `theme light`, `zone`, `hire`, Arabic aliases (`مساعدة`, `مشاريع`…). Lazy chunk.
- Magnetic buttons and a custom cursor on fine pointers only.

## Stack

Angular 22 (standalone, **zoneless**, Signals, new control flow), SSR + full prerender (`outputMode: static`,
20 routes: EN at `/`, AR at `/ar`, hreflang + sitemap), Web3Forms contact form, hand-written SCSS, self-hosted
fonts (Space Grotesk, Manrope, JetBrains Mono, IBM Plex Sans Arabic). No UI, animation or WebGL libraries.

Content (9 projects, experience, skills) lives in `src/app/data/profile.ts` and `ui.ts`; concept copy in `ui-sg.ts`.

```bash
npm ci
npm run build              # prerendered site in dist/zone-less/browser
npm run serve:static       # http://localhost:4200
```
