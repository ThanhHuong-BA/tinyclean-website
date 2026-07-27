# Chat

_Started 2026-07-27 02:28 UTC_

---

## User

Continuing from "Apply 2a to TinyClean".

## Assistant

We were refining the TinyClean landing + upgrade page with full VN/EN i18n, progressively aligning it with the source code base structure. Started with layout/typography tuning, then moved to header styling, mobile menu structure, feature cards with image swipe, testimonials, FAQ, and CTA hover effects.

Key decisions made:
- Header desktop scroll: switched to `supports-[backdrop-filter]:bg-white/60` (60% transparent + blur) instead of 95% opaque white — matches source.
- Mobile menu: removed explicit `bg-white`, inherit transparent from header; converted layout to `space-y-4` stacked (LanguageSwitch centered, CTA full-width below) — no rounded/hover-bg styling.
- Feature cards mobile: added "Xem app" CTA button that expands iPhone frame with stacked preloaded images; swipe via `translateX` + `opacity` (not src-reload) for smooth 400ms transitions; added dot pagination.
- Testimonials: fixed VN content (`sp_q1`, `sp_q2`) — replaced literal template strings with full Vietnamese text matching EN versions.
- FAQ: converted from hardcoded `this.faqs` array to `FAQS = { vn: [...], en: [...] }` object with 5 Q&A pairs; `_renderFAQ` now selects by `s.lang`.
- CTA styling: standardized hover lift (`scale-1.03` + brightness) across all buttons; fixed chained `a:hover` color rule preventing white text on "Dùng thử miễn phí" links in hero/header; aligned `rounded-md` → `rounded-xl` for all CTAs.

Current state:
- `TinyClean.dc.html` live, fully i18n'd (VN/EN), header/mobile menu/feature cards/testimonials/FAQ/CTAs aligned with source base structure and styling.

Next steps: any other sections to refine or final QA pass?

Files: `TinyClean.dc.html`

