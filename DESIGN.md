---
name: SmartEdu CRM — Public Landing
description: The public marketing landing world (Persuade mode), scoped to .se-landing. Not the logged-in app's system.
colors:
  indigo: "#5051D9"
  indigo-600: "#4142C2"
  indigo-700: "#3536A6"
  indigo-100: "#DFE0FB"
  indigo-50: "#EFEFFD"
  ink: "#0B0D1F"
  slate-text: "#4B5068"
  muted: "#61677F"
  line: "#E4E6EE"
  line-strong: "#D3D6E2"
  panel: "#F5F6FA"
  white: "#FFFFFF"
  hot: "#E5484D"
  hot-ink: "#B8282D"
  hot-50: "#FDEEEE"
  warm: "#E59A1A"
  warm-ink: "#8F5600"
  warm-50: "#FDF3E2"
  cold: "#7A82A6"
  cold-ink: "#4F5675"
  cold-50: "#EFF0F6"
  paid: "#1F9D63"
  paid-ink: "#157049"
  paid-50: "#E7F6EE"
typography:
  display:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(2.4rem, 1.3rem + 3.6vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.032em"
  headline:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 1.9vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: "-0.025em"
  headline-cta:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(2.1rem, 1.2rem + 2.8vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.14
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  lede:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.06rem, 1rem + 0.35vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  small:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  ui-sm:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 500
  ui-xs:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 600
  label:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 600
    letterSpacing: "0.02em"
  figure:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
rounded:
  xs: "6px"
  chip: "7px"
  sm: "8px"
  btn: "10px"
  md: "12px"
  lg: "18px"
  full: "50%"
spacing:
  gutter: "clamp(20px, 4vw, 40px)"
  wrap: "1200px"
  grid-gap: "16px"
  tile-pad: "28px"
  plan-pad: "32px"
  section-y: "clamp(80px, 10vw, 136px)"
  head-gap: "18px"
  head-bottom: "clamp(40px, 5vw, 64px)"
components:
  button-primary:
    backgroundColor: "{colors.indigo}"
    textColor: "{colors.white}"
    rounded: "{rounded.btn}"
    height: "48px"
    padding: "0 22px"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "{colors.indigo-600}"
  button-primary-active:
    backgroundColor: "{colors.indigo-700}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.btn}"
    height: "48px"
    padding: "0 22px"
  button-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.indigo-700}"
    rounded: "{rounded.btn}"
    height: "48px"
    padding: "0 22px"
  button-light-hover:
    backgroundColor: "{colors.indigo-50}"
  button-sm:
    rounded: "9px"
    height: "38px"
    padding: "0 14px"
  chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.slate-text}"
    rounded: "{rounded.chip}"
    height: "26px"
    padding: "0 10px"
  chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  score-hot:
    backgroundColor: "{colors.hot-50}"
    textColor: "{colors.hot-ink}"
    rounded: "{rounded.sm}"
    height: "28px"
    padding: "0 10px"
  score-warm:
    backgroundColor: "{colors.warm-50}"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.sm}"
    height: "28px"
    padding: "0 10px"
  score-cold:
    backgroundColor: "{colors.cold-50}"
    textColor: "{colors.cold-ink}"
    rounded: "{rounded.sm}"
    height: "28px"
    padding: "0 10px"
  tile:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.lg}"
    padding: "{spacing.tile-pad}"
  tile-art:
    backgroundColor: "{colors.panel}"
  plan:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.lg}"
    padding: "{spacing.plan-pad}"
  app-window:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  simulator:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  simulator-action:
    backgroundColor: "{colors.indigo-50}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "16px"
  screenshot-frame:
    backgroundColor: "{colors.white}"
    rounded: "14px"
  nav:
    height: "68px"
  badge:
    backgroundColor: "{colors.indigo-50}"
    textColor: "{colors.indigo-700}"
    rounded: "{rounded.xs}"
    padding: "3px 9px"
---

# Design System: SmartEdu CRM — Public Landing

> **Scope.** This system governs only the public marketing landing page on the main domain (`src/features/landing/`), written as plain, unlayered CSS scoped under `.se-landing` with `--lp-*` custom properties. The logged-in application (Ant Design v6 + Tailwind: lead boards, LMS, finance, platform admin) keeps its own incumbent look and was **not** redesigned by this build. Do not apply these tokens, the Be Vietnam Pro display ramp, the indigo bands or the bento pattern to app screens. The registration and login modals opened from the landing (`RegisterCenterModal`, `CenterLoginModal`) are part of this record and use its `.lp-modal*` and form classes.

## Overview

**Creative North Star: "The Working Product, Shown Large"**

The category-standard SaaS landing played straight at Stripe and Attio finish. One product, shown working, at large scale: the hero is not an illustration or a gradient field but a ranked call list ("Hôm nay cần gọi") rendered as authored product UI, re-ranking live as sample leads arrive. Every other section repeats the move at a smaller size: the scoring simulator as a white panel on a light indigo band, followed by one real screenshot of the demo, bento tiles whose lower half is a slice of the real screen, a pricing grid, a plain FAQ.

The ground is white with a cool panel tint; the brand indigo is committed at page scale rather than sprinkled (primary actions, the full-bleed field the hero panel lands on, the closing CTA band), with one flat light-indigo band carrying the AI section. There is no dark band: the page moves between white, cool panel, light indigo and full indigo only. Saturated colour beyond indigo is reserved for data: hot, warm, cold and paid each mean exactly one thing. Type is a single family, Be Vietnam Pro, heavy and tightly tracked for the hero and the closing call, a step lighter (700) for section heads, and plain for reading. Depth is hairline borders plus soft, offset-down shadows; nothing glows.

The world explicitly refuses the template's AI tells: gradient text, violet glow fields, pill kickers over headings, emoji, and numbered equal-card rows. Every authored product vignette is labelled as an illustration and every name and number in it is sample data; the one raster on the page is a real capture of the demo, never a mockup.

**Key Characteristics:**
- White ground, cool panel #F5F6FA bands, one light indigo band and full indigo bands for emphasis; no dark band.
- One brand hue (indigo) at page scale; four data hues used only for data.
- Be Vietnam Pro 800 display at negative tracking (capped near 68px), 700 section heads (capped near 44px), tabular numerals for every figure.
- Authored product UI as the imagery, plus exactly one real demo screenshot; no photography, no stock, no generated art.
- Hairline 1px borders, 12–18px radii, soft offset shadows.
- Motion that explains (re-rank, tilt-to-flat, line reveals), always with a static path.

## Colors

A cool, near-monochrome white-and-ink field with one committed indigo and a strict four-colour data vocabulary.

### Primary
- **Signal Indigo** (indigo): the brand hue from `public/smartedu-mark.svg`. Primary buttons (including the simulator's task button), the full-bleed hero field and closing CTA band, selected-row outline, factor bars, checkmarks, focus rings, caret.
- **Pressed Indigo** (indigo-600 / indigo-700): hover and active states of primary actions; text links use indigo-600; indigo-700 is text on indigo-50 tints (badges, avatars, schedule slots, the simulator's suggestion label).
- **Indigo Wash** (indigo-50 / indigo-100): the light band behind the scoring section, badge and avatar fills, the simulator's suggestion well, FAQ open icon, text selection (indigo-100).

### Data (used only to encode lead tier or money state)
- **Hot Coral** (hot / hot-ink / hot-50): hot leads, negative score factors, timetable clash, missed attendance, dropout risk.
- **Warm Amber** (warm / warm-ink / warm-50): warm leads, overdue-contact warnings, outstanding tuition, duplicate rows on import.
- **Cold Slate** (cold / cold-ink / cold-50): cold leads.
- **Paid Green** (paid / paid-ink / paid-50): paid tuition, present attendance, new incoming leads, positive simulator factors, enabled switches, the "no account needed" dot.

Each data hue has three steps: the saturated mark (meters, dots, bars), a darker `-ink` for text and icons, and a `-50` tint for pill and chip backgrounds. Every surface the data hues sit on is light, so there is one set of values; no lifted on-dark variants exist.

### Neutral
- **Night Ink** (ink): headings, primary text, active chip fill.
- **Slate Text** (slate-text): body copy, ledes, nav links.
- **Muted Slate** (muted): small print, table headers, metadata, the screenshot's address bar.
- **Hairline** (line) and **Firm Hairline** (line-strong): every border and divider; line-strong for secondary-button borders, unchecked controls, the switch's off track and the screenshot frame.
- **Cool Panel** (panel): alternating section bands, bento vignette ground, segmented-control track, reason chips, factor-bar and meter tracks, icon wells, the screenshot's browser bar.

### Named Rules
**The Data-Only Colour Rule.** Hot, warm, cold and paid never decorate. If a colour other than indigo, ink or neutrals appears, it must encode a tier or a money/attendance state.

**The Committed Indigo Rule.** Indigo appears at full strength at full-bleed scale (hero field, CTA band) or on actions. Its only wash is the flat indigo-50 band that carries the AI section; never a gradient, never a tint fading behind content.

## Typography

**Display Font:** Be Vietnam Pro (with system-ui, -apple-system, Segoe UI, sans-serif)
**Body Font:** Be Vietnam Pro (same stack)

Self-hosted in `public/fonts/be-vietnam-pro/` at weights 400, 500, 600, 700, 800 with the vietnamese, latin-ext and latin subsets (SIL OFL), declared in `src/features/landing/fonts.css`.

**Character:** One family doing two jobs: heavy, tightly tracked and balanced for headlines; calm 400 at generous leading for reading. Vietnamese stacked diacritics are treated as first-class (line masks are padded so they never clip).

### Hierarchy
- **Display** (800, fluid to 4.25rem, 1.08): the hero headline only, two authored lines, `text-wrap: balance`. Drops to 2.1rem under 600px.
- **Headline** (700, fluid to 2.75rem, 1.14): one per section, two authored lines, balanced.
- **Headline, closing call** (800, fluid to 3.5rem, max 18ch): the CTA band's headline only; the one place a section head returns to display weight.
- **Title** (700, 1.25rem, 1.3): bento tile and card titles, and the heading beside the real screenshot; balanced.
- **Lede** (400, fluid ~1.06–1.25rem, 1.6, max 54ch, `text-wrap: pretty`): the paragraph under a headline.
- **Body** (400, 1rem, 1.65, max 62ch): running text; FAQ answers run at 1.7 and 64ch.
- **Small** (400, 0.875rem, 1.55): disclaimers, plan descriptions, footer.
- **UI small** (500, 0.86rem): row text inside product vignettes and the simulator (ledger, roll call, roles, segment labels, fact values).
- **UI extra-small** (600, 0.8rem): compact controls and captions inside product UI (call button, factor rows, tier pill, simulator section labels, clash message).
- **Label** (600, 0.72rem, +0.02em): table headers, field labels, the "Minh họa" flag and the nav tag. Sentence case, never uppercase.
- **Figure** (800, 2.6rem, -0.04em, tabular): prices and the "why" score; the simulator score is fluid from 3rem to 4rem at -0.045em.

Inside authored product UI, text is set densely to read as the real app, and the code tunes sizes per element between 0.72rem and 0.95rem. The three steps above (0.72, 0.8, 0.86) are the reused ones; the rest are recorded as exceptions under Do's and Don'ts, and new vignette text snaps to a recorded step.

### Named Rules
**The Tabular Figure Rule.** Every score, price, count, time and grade uses tabular numerals so live changes never jitter.

**The Two-Line Headline Rule.** Section headlines are authored as two explicit lines and revealed line by line; they are statements, not kickers plus titles.

## Layout

A 1200px max-width wrap with a fluid gutter (20–40px). Sections breathe at 80–136px vertical padding and alternate white, cool panel, light indigo and full indigo bands; band colour, not dividers, separates chapters. A section head is a left-aligned stack (18px gap, max 760px) with 40–64px below it.

The hero is left-aligned copy over a product window that sits inside the wrap (max 1180px), starting in 3D perspective and landing flat on a full-bleed indigo field that begins 42% down the stage and continues under the sources row. The panel never bleeds past the right edge, so the "why" column stays readable.

Grids: bento is 6 columns with tiles spanning 4/2 and 3/3 (16px gap), collapsing to 2 columns under 1000px and 1 under 640px. Pricing is 3 equal columns, 1 under 900px. The simulator and FAQ use a 5:7 split, stacking under 860px / 900px. The real-screenshot row is a 4:8 split (text left, figure right, vertically centred, 28–56px gap, 56–96px above it), stacking under 900px. The footer is 2fr + three 1fr columns.

Breakpoints observed: 1000, 960 (nav collapses to a drawer), 900 (product window drops its side column and shows each lead's first reason under the name; screenshot row, pricing and FAQ stack), 860, 800, 640, 600 (hero actions become a two-up grid).

## Elevation & Depth

A hybrid: hairline borders define every surface, and soft shadows that fall downward and spread negatively add lift only where something is meant to feel like a real object (the product window, the screenshot, the simulator, the featured plan, hovered tiles). Bands of tone (panel, light indigo, indigo) carry the large-scale depth. No glows, no coloured halos, no hard offset shadows.

### Shadow Vocabulary
- **Hairline lift** (`box-shadow: 0 1px 2px rgb(11 13 31 / 6%)`): resting tiles, the secondary button, the pressed simulator segment (paired with a 1px line ring).
- **Card lift** (`box-shadow: 0 1px 2px rgb(11 13 31 / 6%), 0 18px 40px -18px rgb(11 13 31 / 28%)`): the simulator panel at rest, hovered bento tiles, the featured plan.
- **Product float** (`box-shadow: 0 2px 4px rgb(11 13 31 / 6%), 0 40px 80px -32px rgb(20 18 80 / 45%)`): product imagery only: the hero product window and the real screenshot frame.
- **Primary press** (`box-shadow: 0 1px 2px rgb(20 18 80 / 30%), inset 0 1px 0 rgb(255 255 255 / 14%)`): primary buttons.

### Named Rules
**The Flat Until Touched Rule.** Tiles rest at hairline lift and gain card lift only on hover; the border firms at the same time.

**The No Card In Card Rule.** A vignette inside a tile is not a second bordered card: it sits on the panel tint, bleeding to the tile's bottom and side edges, separated by a single top hairline.

## Shapes

Gently rounded, never pill-shaped for structure. Large containers (product window, tiles, plans, simulator) use 18px; the screenshot frame 14px; inner vignettes and wells (week grid, simulator suggestion) 12px; buttons 10px (9px small); scores, segments, call buttons and icon wells 8px; chips, schedule slots and the tier pill 7px; badges, tags, reason chips and the URL field 6px. Thin bars and tracks round to half their height (6px factor bars at 3px, 8px meters at 4px, the 26px switch at 13px). Avatars, status dots and the switch thumb are circles. Borders are always 1px hairlines; 1.5px is reserved for state marks (selected row outline, clash and missed-attendance dashes, unchecked roll-call box); 2px only for the featured plan's indigo border. The "Minh họa" flag uses a 1px dashed border to mark illustration content.

## Components

### Buttons
Confident and quiet: solid fills, no gradients, an arrow that nudges 3px on hover.
- **Shape:** gently rounded (10px), 48px tall, 600 weight.
- **Primary:** indigo fill, white text, primary-press shadow; hover indigo-600, active indigo-700.
- **Secondary:** white with a firm hairline border and hairline lift; hover firms the border to #B9BDD0.
- **On indigo:** a white "light" button with indigo-700 text, and a ghost-light outline (white 35% border).
- **Small:** 38px, 14px padding, 9px radius; used in the nav and for the simulator's task button.
- **Focus:** 2px indigo outline at 3px offset (white on the indigo band).

### Chips, Scores and Reasons
- **Chip:** 26px, 7px radius, hairline border on white; active chip fills ink with white text.
- **Score pill:** 28px, 8px radius, tier tint with tier-ink text and a leading 7px dot in currentColor.
- **Tier pill (simulator):** 7px radius, tier -50 tint with tier-ink text.
- **Reason tag:** 6px radius on panel; warn uses warm tint, new uses paid tint.
- **Badge:** indigo-50 tint, indigo-700 text, 6px radius (e.g. featured plan label).

### Cards / Containers
- **Bento tile:** white, 18px radius, hairline border, hairline lift, 28px padding (22px under 640px); text block on top, vignette below on an edge-bleeding panel tint that grows to fill the tile and centres its content vertically.
- **Lead pipeline vignette (first bento tile):** five stage columns named exactly as the app's lead stages (Mới tiếp nhận, Đã liên hệ, Quan tâm, Học thử, Đã đăng ký), each headed by a 2px rule (indigo for the first stage, paid green for the last, line-strong between) and a count that always equals the cards shown. Cards are white, 8px radius, hairline border, with name, course and owner (16px indigo-50 initial disc; unassigned shows a dashed indigo disc and "Chưa giao"). Under 640px it shows three columns (new, interested, enrolled) and lets names wrap.
- **Care timeline vignette:** one lead's history as a vertical list joined by a 1px line-strong rail: 26px round icon wells (white with hairline; the stage-change well is indigo-50), a bold interaction type with its detail beneath, and a muted tabular time on the right. Interaction names follow the app (Ghi chú, Gọi điện, Email, Cập nhật giai đoạn).
- **Modal (login, register):** white, 18px radius, hairline border, product-float shadow, over a 52% ink scrim with a 3px blur; 440px wide (600px for register), 28–32px padding (22/18px under 600px). Title 1.5rem 700, sub in slate. Closes on Esc and the 38px close button (the login modal also on a scrim click). No eyebrow line or decorative icon above the title.
- **Form fields:** 46px inputs, 10px radius, line-strong border, indigo border plus a 3px 18% indigo ring on focus, hot border when invalid; a panel-coloured affix for `.smartedu.vn`; 0.86rem 600 labels with a hot-ink asterisk; live hints in muted, paid-ink (ok) or hot-ink (bad). Register groups fields under floated legends (Trung tâm, Tài khoản quản trị, Gói dùng thử) split by a hairline. Alerts are hot-50/hot-ink for errors and warm-50/warm-ink for a plan-loading failure.
- **Plan picker:** three bordered options (name 700, tabular price with a muted "/tháng"), the pressed one indigo-bordered on indigo-50 with an inset indigo ring, "Đề xuất" as a small solid indigo tag; disabled options at 55% opacity. Stacks into full-width rows under 600px.
- **Plan:** white, 18px radius, 32px padding; the featured plan gets a 2px indigo border and card lift. Check bullets in indigo.
- **Product window:** white, 18px radius, product-float shadow, app bar with the brand mark, a ranked list and a "why" column on #FCFCFE.

### Inputs / Controls
- **Segmented control:** cool panel track (4px inset, 11px radius), 36px segments at 8px radius in slate text; the pressed segment is white with ink text, hairline lift and a 1px line ring.
- **Switch:** 44×26 track on line-strong, white thumb; on state is paid green.

### Navigation
Sticky, 68px, white at 88% with a saturate-and-blur backdrop; a bottom hairline appears only once the page has scrolled. Links 500 weight in slate text, ink on hover. Under 960px the links collapse into a toggle and a full-width drawer with hairline-divided rows and stacked block buttons.

### Ranked Call List (signature)
The hero product window: rows of rank, avatar, name and course, reason tags, tier score and a call button. The list re-ranks live: a new sample lead arrives every few seconds, takes the paid-green "fresh" tint and slides into its rank with a layout animation. It pauses offscreen and is static under reduced motion or `?motion=off`. The selected row carries a 1.5px indigo outline; the side column explains the score with indigo (positive) and hot (negative) factor bars.

### Scoring Simulator (signature)
A white panel on the light indigo band: hairline border, 18px radius, card lift. A top bar holds the segmented scenario picker and a muted sample note; below, a 5:7 split divided by a hairline. The left column shows the lead's facts, a large tabular score, a panel-track meter whose fill animates width and tier colour, a tier pill and the switch. The right column lists factors as hairline-divided rows with up marks in paid-ink and down marks in hot-ink, then the suggested action in an indigo-50 well (12px radius) with an indigo-700 label and a small primary task button. All colour comes from the `--lp-*` tokens.

### Real Screenshot (signature)
The page's only raster: a capture of the demo's Dropout Risk screen (`public/landing/demo-dropout-risk.webp`, 2240×1400, provenance in the adjacent `.json`). It sits in a figure with a 14px radius, firm-hairline border and product-float shadow, under a thin browser bar (cool panel, hairline bottom border) holding a white URL field that names the demo route. It shares a row with a title, a body paragraph and a text link into the same demo screen.

### Motion Grammar
- **Easing:** one exponential ease-out, `cubic-bezier(0.16, 1, 0.3, 1)`, for everything; no bounce.
- **Line reveals:** headlines rise out of per-line masks (0.9s, 0.09s stagger), masks padded 0.14em for diacritics.
- **Hero stage:** the product window enters from below and tilts from 16° back to flat (scale 0.95 to 1) over the first 560px of scroll.
- **Staggers:** only for real lists (bento tiles, plans): 28px rise with a 6px blur clearing, 0.09s step. The screenshot row enters with a single rise.
- **Sources row (static, no loop):** the lead sources sit as a wrapping row of pill chips aligned to the content wrap (40px, 0.95rem 600 white on 10% white with a 22% white hairline; 36px / 0.88rem under 600px), each led by a generic channel icon, never a brand mark; every chip has the same brightness. The earlier scrolling marquee was removed at the user's request: seven sources read better at rest.
- **Disclosure:** FAQ answers animate height (0.42s open, 0.3s close); the plus icon rotates 45°.
- **Smooth scroll:** Lenis (lerp 0.09), anchor offset for the sticky nav, paused while a modal is open.
- **Static paths:** `prefers-reduced-motion` and `?motion=off` render every entrance in its final state, and stop the hero list's live re-rank.

## Do's and Don'ts

### Do:
- **Do** keep all landing styles inside `.se-landing` as plain, unlayered CSS using the `--lp-*` properties, so production builds render them regardless of the app's Tailwind and Ant Design layer order.
- **Do** show the product itself as the imagery: authored UI vignettes, labelled "Minh họa", populated with sample data.
- **Do** make every marketing screenshot a real capture of the running demo with sample data, its origin recorded in a `.json` beside the file, and link it to the screen it shows.
- **Do** reserve hot, warm, cold and paid for lead tiers and money or attendance states.
- **Do** use tabular numerals for every number that can change.
- **Do** give every motion a final static state under reduced motion and `?motion=off`.
- **Do** set bento vignettes on the panel tint bleeding to the tile's bottom and side edges, centred vertically in the space it fills.
- **Do** snap new product-UI text to a recorded step (0.72, 0.8, 0.86 or 0.875rem). Existing per-element values outside the ramp are recorded exceptions, not steps: 0.74/0.75/0.76/0.78rem (fact labels, slots, avatars, reasons, badges, risk tag, roles, chips, meta, shot bar), 0.82/0.84/0.85/0.88rem (app subtitle, done tag, toggle and import rows, rank and score, factor rows, URL bar, footer), 0.9/0.92/0.94/0.95rem (small button, hero note, plan list, tile link, nav links, tile text, sources label).
- **Do** treat these radii as recorded exceptions, not steps: 2px (selected-row outline), 5px (attendance dots), 11px (segmented track), 14px (screenshot frame).

### Don't:
- **Don't** apply these tokens, fonts, bands or components to the logged-in Ant Design + Tailwind app; it has its own system.
- **Don't** pass off a mockup, composite or generated image as a screenshot of the product.
- **Don't** use gradient text, violet glow fields, or coloured halo shadows.
- **Don't** put pill kickers or eyebrows above headlines; the headline stands alone.
- **Don't** use emoji, or rows of numbered equal cards.
- **Don't** nest a bordered card inside a tile.
- **Don't** invent customers, testimonials, partner logos, results metrics or model accuracy anywhere in the world's imagery.
