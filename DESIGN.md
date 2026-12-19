---
name: SmartEdu CRM — Public Landing
description: The public marketing landing world (Persuade mode), scoped to .se-landing. Not the logged-in app's system.
colors:
  wall: "#cdd3ce"
  wall-ink: "#2f353a"
  board: "#eef1f2"
  paper: "#ffffff"
  panel: "#f1f3f2"
  ink: "#16191d"
  ink-2: "#22272c"
  text: "#3d434a"
  muted: "#5b636b"
  line: "#e1e5e3"
  line-strong: "#cbd1ce"
  blue: "#1f4fd1"
  blue-600: "#1a43b5"
  blue-700: "#163a9c"
  blue-100: "#d7e1fa"
  blue-50: "#ecf1fd"
  red: "#d93025"
  hot: "#d93025"
  hot-ink: "#b3261e"
  hot-50: "#fcebea"
  warm: "#e8890c"
  warm-ink: "#8f5200"
  warm-50: "#fdf1df"
  cold: "#7c8794"
  cold-ink: "#4d5662"
  cold-50: "#eef0f2"
  paid: "#138a4b"
  paid-ink: "#0f6e3c"
  paid-50: "#e4f4ea"
  alu-hi: "#eef0f2"
  alu: "#bcc2c8"
  alu-lo: "#8e959c"
  magnet-yellow: "#f2c230"
  magnet-black: "#2a2e33"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.25rem + 3.6vw, 4.4rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "Bricolage Grotesque, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.3rem + 2.2vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.02em"
  headline-cta:
    fontFamily: "Bricolage Grotesque, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "clamp(2.3rem, 1.3rem + 3vw, 4rem)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  figure:
    fontFamily: "Bricolage Grotesque, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "2.7rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  hand-title:
    fontFamily: "Pangolin, Be Vietnam Pro, cursive"
    fontSize: "clamp(1.6rem, 1.2rem + 1vw, 2.1rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0em"
  hand:
    fontFamily: "Pangolin, Be Vietnam Pro, cursive"
    fontSize: "1.28rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
  lede:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.06rem, 1rem + 0.35vw, 1.22rem)"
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
  meta:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 500
rounded:
  sheet: "1px"
  xs: "4px"
  board: "6px"
  sm: "8px"
  btn: "9px"
  md: "10px"
  lg: "12px"
  full: "50%"
spacing:
  frame: "13px"
  gutter: "clamp(20px, 4vw, 48px)"
  wrap: "1240px"
  section-y: "clamp(80px, 9vw, 128px)"
  head-gap: "18px"
  sheet-pad: "24px"
  slip-gap: "14px"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.btn}"
    height: "50px"
    padding: "0 24px"
  button-primary-hover:
    backgroundColor: "{colors.blue-600}"
  button-primary-active:
    backgroundColor: "{colors.blue-700}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.btn}"
    height: "50px"
    padding: "0 24px"
  button-secondary-hover:
    backgroundColor: "{colors.blue-50}"
    textColor: "{colors.blue-700}"
  button-sm:
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 15px"
  nav:
    backgroundColor: "{colors.board}"
    textColor: "{colors.text}"
    height: "72px"
  slip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "14px 18px 14px 16px"
  sheet:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.sheet}"
    padding: "{spacing.sheet-pad}"
  price-sheet:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.sheet}"
    padding: "32px clamp(20px, 2.6vw, 36px) 40px"
  source-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    height: "40px"
    padding: "0 16px 0 13px"
  step-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.sheet}"
    height: "36px"
    padding: "0 12px"
  magnet:
    backgroundColor: "{colors.red}"
    rounded: "{rounded.full}"
    size: "22px"
  reason-tag:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
  tier-pill-hot:
    backgroundColor: "{colors.hot-50}"
    textColor: "{colors.hot-ink}"
    rounded: "7px"
    padding: "4px 10px"
  tier-pill-warm:
    backgroundColor: "{colors.warm-50}"
    textColor: "{colors.warm-ink}"
    rounded: "7px"
    padding: "4px 10px"
  tier-pill-cold:
    backgroundColor: "{colors.cold-50}"
    textColor: "{colors.cold-ink}"
    rounded: "7px"
    padding: "4px 10px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "46px"
    padding: "0 14px"
  modal:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "28px"
  plan-option-pressed:
    backgroundColor: "{colors.blue-50}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px 14px"
---

# Design System: SmartEdu CRM — Public Landing

> **Scope.** This system governs only the public marketing landing page on the main domain (`src/features/landing/`), written as plain, unlayered CSS scoped under `.se-landing` with `--lp-*` custom properties. The logged-in application (Ant Design v6 + Tailwind: lead boards, LMS, finance, platform admin) keeps its own incumbent look and was **not** redesigned by this build. Do not apply these tokens, the whiteboard frame, the marker strokes, magnets, Bricolage Grotesque or Pangolin to app screens. The registration and login modals opened from the landing (`RegisterCenterModal`, `CenterLoginModal`) are part of this record and use its `.lp-modal*` and form classes.
>
> This world (2026-12-17) replaced the earlier white-and-indigo SaaS landing. None of that world's indigo bands, product window, bento panel tints or soft card system remain in force.

## Overview

**Creative North Star: "Bảng trắng phòng tư vấn" (the consulting-room whiteboard)**

The page is one object: the whiteboard in a language centre's consulting room at the 8 a.m. briefing, where the day's calls get written up, except SmartEdu has already written the list. A grey wall holds an enamel board in a brushed aluminium frame; the nav runs along the board's top edge, a marker tray with three pens and an eraser closes its bottom edge, and the footer sits on the wall beneath. Faint erased-marker ghosting and soft erased streaks between zones are the only texture on the enamel.

Product content is printed: white paper slips and sheets, held up by round coloured magnets, each tilted by about a degree as a hand would pin it. Marker strokes, drawn as SVG paths that write themselves on, annotate the print: a red circle round the top lead, a red underline under one phrase, a green tick on a finished row, a blue ring round each step number. Pangolin marker writing appears only where a person would write on a board: the "Hôm nay cần gọi" heading, a note, ranks, step numbers, a "Đề xuất" tag, the lost-week story. Headlines are Bricolage Grotesque, set heavy like printed title cards; everything else reads in Be Vietnam Pro.

Colour comes from markers. Blue is for actions and emphasis, red for priority circles and losses, green for done and booked, black for ink. The lead-tier and money vocabulary (hot, warm, cold, paid) still encodes data on the printed sheets; hot shares the red marker's hue and paid shares the green marker's, so a tier and its marker mean the same thing. The world refuses the white-SaaS template it replaced (indigo bands, soft cards, a product window on a gradient field) and its predictable opposites (dark neon AI, cream editorial).

**Key Characteristics:**
- One board: grey wall #cdd3ce, enamel #eef1f2, a 13px aluminium frame drawn with stacked rings and held by three wall clips, soft window light that stays with the viewer as the board scrolls, a marker tray at the foot; footer on the wall.
- Printed paper (1px corners, paper shadows, ±1.2° tilt) held by 22px magnets carries all product content.
- Self-drawing SVG marker strokes (circle, underline, arrow, tick) annotate sparingly; Pangolin only for marker writing.
- Bricolage Grotesque 800 headlines, Be Vietnam Pro body and UI, tabular numerals for every figure.
- Marker colour does the colour work: blue acts, red flags, green confirms; tier colours encode data only.
- Motion that writes and pins (stroke draw-on, live re-rank of the slips, line reveals), always with a static path.

## Colors

A cool grey room, a near-white enamel board and white paper, with four marker inks doing every job colour does.

### Primary
- **Marker Blue** (blue): primary buttons, text links, the marked phrase in the hero and closing headlines, step-number rings, the route arrows between stops and steps, the "after" column label, source and step-chip icons, focus rings, caret.
- **Pressed Blue** (blue-600 / blue-700): hover and active fills of primary buttons; blue-700 is text on blue-50 (secondary-button hover, schedule slots, the simulator's suggestion label, timeline stage icons); blue-600 for text links inside modals.
- **Blue Wash** (blue-50 / blue-100): secondary-button hover, the simulator's suggestion well, the pressed plan option, "after"-column icon wells; blue-100 for text selection and icon-well borders.

### Secondary
- **Marker Red** (red): priority circles (top call slip, annotated vignette rows, the featured price), red underlines under the marked headline phrase and under the lost outcome, the "Hôm nay cần gọi" heading, the nav brand tag, nav-link hover underline.
- **Marker Green** (paid): the green marker's work is done and booked: ticks on finished import rows, the callboard note and its arrow, the hero note's dot, plan check marks, the switch's on state.

### Data (used only to encode lead tier or money state)
- **Hot** (hot / hot-ink / hot-50): hot leads, negative score factors, the lost-lead outcome, timetable clash, missed attendance, dropout risk, form errors.
- **Warm** (warm / warm-ink / warm-50): warm leads, overdue-contact reasons, outstanding tuition, duplicate rows on import, the plan-loading warning.
- **Cold** (cold / cold-ink / cold-50): cold leads.
- **Paid** (paid / paid-ink / paid-50): paid tuition, present attendance, new incoming leads, positive factors, the booked-trial outcome, valid form hints, the registration success mark.

Each data hue has three steps: the saturated mark (meters, dots, bars, strokes), a darker `-ink` for text, and a `-50` tint for pill and row backgrounds.

### Neutral
- **Board Ink** (ink) and **Soft Ink** (ink-2): headings and primary text; ink-2 for the problem columns and step chips.
- **Board Text** (text): body copy, ledes, nav links. **Faded Marker** (muted): small print, metadata, ranks, the sample-data flags.
- **Hairline** (line) and **Firm Hairline** (line-strong): rules inside printed sheets; line-strong for the dashed rule above a sheet's vignette, the secondary input border, the nav's scrolled edge.
- **Enamel** (board), **Paper** (paper), **Print Grey** (panel): the board surface, every printed sheet, and the grey fills printed on paper (reason tags, segmented track, meter tracks, URL bar, input affix).
- **Wall** (wall) and **Wall Ink** (wall-ink): the room behind the board and the footer text written on it.
- **Aluminium** (alu-hi / alu / alu-lo): the frame rings, the marker tray and the scrollbar thumb.
- **Magnet Yellow** and **Magnet Black** (magnet-yellow / magnet-black): magnet colours only, alongside red, blue and green.

### Named Rules
**The Marker Meaning Rule.** Blue acts or emphasises, red flags a priority or a loss, green confirms something done or booked, black is plain ink. A marker colour used for anything else is wrong.

**The Data-Only Tier Rule.** Hot, warm, cold and paid never decorate. On printed sheets a non-neutral colour other than marker blue must encode a tier, a money state, attendance or a form state.

**The Magnet Exception.** Magnets come in red, blue, green, yellow and black and carry no meaning, except on the hero call slips, where a slip's magnet follows its tier (hot red, warm yellow, cold blue).

## Typography

**Display Font:** Bricolage Grotesque (with Be Vietnam Pro, system-ui, sans-serif); variable, weights 600–800.
**Body Font:** Be Vietnam Pro (with system-ui, -apple-system, Segoe UI, sans-serif); weights 400–800.
**Marker Font:** Pangolin (with Be Vietnam Pro, cursive); 400 only.

All three are self-hosted under `public/fonts/` (bricolage-grotesque, be-vietnam-pro, pangolin) with vietnamese, latin-ext and latin subsets (SIL OFL), declared in `src/features/landing/fonts.css`.

**Character:** Bricolage's heavy, slightly quirky grotesque reads as printed title cards pinned to the board; Be Vietnam Pro carries every sentence and every piece of product UI calmly; Pangolin is the hand that writes on the board. Vietnamese stacked diacritics are first-class: line masks are padded so they never clip.

### Hierarchy
- **Display** (Bricolage 800, fluid to 4.4rem, 1.02, -0.022em): the hero headline only, three authored lines, the last one a marked phrase. 2.4rem under 600px.
- **Headline** (Bricolage 800, fluid to 3.25rem, 1.06): one per section, two authored lines, balanced.
- **Headline, closing call** (Bricolage 800, fluid to 4rem, max 24ch): the closing call only, its second line marked.
- **Title** (Bricolage 700, 1.3rem, 1.25): sheet, step and plan titles. The heading beside the real screenshot steps up to fluid 1.6–2.2rem at 800; the plan name runs at 1.35rem 800; problem-column labels at 1.15rem 700.
- **Figure** (Bricolage 800, 2.7rem, -0.04em, tabular): plan prices; slip scores at 2rem / -0.03em.
- **Marker statement** (`LossHeadline.tsx`): the problem headline only. Real felt-tip handwriting traced to SVG outlines, up to 1080px wide, ink for the first clause and hot-ink with a red underline for the loss; it wipes on left to right as if written. The plain sentence stays in the heading for screen readers. Not a font: never set other copy to imitate it.
- **Marker title** (Pangolin, fluid 1.6–2.1rem, uppercase, red): the "Hôm nay cần gọi" heading over the call slips.
- **Marker writing** (Pangolin, 1–1.9rem): the lost-week column (1.28rem, 1.4; its label 1.5rem, its outcome 1.45rem), the callboard note (1.2rem), slip ranks (1.4rem), step numbers (1.9rem), the board drawing's table, notes and tallies (1–1.6rem), the "Đề xuất" tag (1.4rem; 1rem in the plan picker), the nav brand tag (1rem).
- **Lede** (400, fluid 1.06–1.22rem, 1.6, max 52ch, `text-wrap: pretty`): the paragraph under a headline.
- **Body** (400, 1rem, 1.65, max 62ch): running text; FAQ answers at 1.7 and 64ch.
- **Small** (400, 0.875rem, 1.55): disclaimers, plan descriptions, footer.
- **UI small** (500, 0.86rem), **UI extra-small** (600, 0.8rem), **Meta** (500, 0.72rem): text inside printed product UI (ledger, roll call, roles, factor rows, tier pill, pipeline cards, timeline times).

### Named Rules
**The Marker Writing Rule.** Pangolin is reserved for what a person would write on the board with a marker: headings over pinned lists, notes, ranks, step numbers, tags, the lost-week story. It never sets body copy, buttons, form fields or printed product UI.

**The Tabular Figure Rule.** Every score, price, count, time and grade uses tabular numerals so live changes never jitter.

**The Two-Line Headline Rule.** Section headlines are authored as explicit lines and revealed line by line; they stand alone, with no kicker above them.

## Layout

The board is inset from the viewport by the frame plus 10px (frame 13px; 10px frame and 6px inset under 600px), corner radius 6px, and holds everything except the footer. Inside it, a 1240px wrap with a fluid gutter (20–48px). Zones of the board do not share one rhythm: vertical padding runs from 64px to 150px by zone, and they are separated by a soft erased-marker streak (a blurred, slightly rotated grey smear) rather than by bands or dividers. **The Uneven Rhythm Rule.** No two neighbouring zones share a heading template: the problem is one huge handwritten sentence with no description; scoring puts its words in the right 7 of 12 with a green "bấm thử một người" note on the left; the centre has a one-line headline with a handwritten note beside it; the steps have no description and climb from the headline to the top right; pricing carries its headline inside the printed sheet; FAQ has a bare headline.

The hero is a 1.12 : 0.88 split: headline, lede, actions and note on the left; the "Hôm nay cần gọi" call slips on the right (14px gap). A wrapping row of source chips follows. The hero stacks under 900px (slips capped at 560px).

The centre is one board drawing on 12 columns, not a card grid: lead table full width, care log 8–12, timetable 1–7, receipt 1–5, roll call 7–12, warning 5–12, then import, roles and labels along the foot. Under 1000px it becomes one column joined by short arrows; under 700px the lead table turns on its side. Pricing is one sheet with 3 ruled columns (1 : 1.16 : 1), stacked under 900px. The problem pair is 2 equal columns (stacks under 800px). The simulator is a 5:7 split (stacks under 860px); FAQ 5:7 with a sticky side (stacks under 900px). The real-screenshot row is 4:8 (stacks under 900px). Steps are 3 climbing columns joined by blue marker arrows, an indented vertical list under 1000px. The footer is 2fr + three 1fr on the wall (2 columns under 800px).

Breakpoints observed: 1000 (nav drawer, 2-column sheets), 900, 860, 800, 640, 600 (frame narrows, hero actions become a two-up grid, tray loses the green pen and eraser).

## Elevation & Depth

Physical depth only. The enamel sits in its frame (inset enamel shadow, five stacked aluminium rings, a long drop onto the wall); paper floats a few millimetres off the board on soft, downward paper shadows; magnets are glossy domes; the tray, pens and eraser are solid objects. Gradients appear only to model these materials (erased ghosting on the enamel, brushed aluminium, pen bodies, magnet gloss); never as fields behind content or on text. There are no hairline-bordered cards: a printed sheet is defined by its paper shadow, not by a border.

### Shadow Vocabulary
- **Paper** (`box-shadow: 0 1px 1px rgb(20 24 28 / 9%), 0 14px 24px -14px rgb(20 24 28 / 34%)`): call slips and printed sheets at rest.
- **Paper lifted** (`box-shadow: 0 2px 2px rgb(20 24 28 / 9%), 0 22px 34px -16px rgb(20 24 28 / 38%)`): the simulator sheet, the screenshot print, the "after" column, the price sheet.
- **Small paper** (`box-shadow: 0 1px 1px rgb(20 24 28 / 9%), 0 6px 12px -8px rgb(20 24 28 / 30%)`): source chips and step chips.
- **Magnet** (`box-shadow: 0 2px 3px rgb(20 24 28 / 38%), inset 0 -2px 3px rgb(0 0 0 / 22%)`): every magnet.
- **Marker button** (`box-shadow: 0 1px 1px rgb(20 24 28 / 20%), 0 8px 16px -10px rgb(22 58 156 / 70%)`): primary buttons.
- **Modal** (`box-shadow: 0 2px 4px rgb(20 24 28 / 8%), 0 40px 80px -32px rgb(20 24 28 / 45%)`): login and register sheets.

### Named Rules
**The Hand-Pinned Rule.** Every printed sheet tilts between -1.2° and +1.2° (with a few px of offset) by an nth-child pattern, as if pinned by hand. Never more, and never on text written straight on the board.

**The Lift Not Border Rule.** A sheet is separated from the board by paper shadow, never by a border. Hover lifts a sheet to the lifted paper shadow; nothing glows.

## Shapes

Paper is nearly square-cornered (1px). The board, nav top edge and tray foot round at 6px and 10px. Printed product UI keeps small, practical radii: 4px reason tags and modal sheets, 7px schedule slots and tier pills, 8px small buttons, pipeline cards, URL bar and the "after" outcome, 9px buttons, 10px inputs and alerts, 11px segmented track, 12px week grid, plan options and suggestion well. Magnets, avatars, timeline and problem icon wells, the FAQ icon and the switch thumb are circles; bars and meters round to half their height. Marker strokes are open, round-capped paths (4–6px wide) with deliberately uneven curves: a circle that overshoots its start, an underline that rises to the right, an arrow with a separate head. The vignette inside a sheet is set off by a 1px dashed line-strong rule, not a box.

## Components

### Buttons
Marker-blue and firm: solid fills, 700 weight, an arrow that nudges 3px on hover.
- **Shape:** 9px radius, 50px tall (40px small with 8px radius).
- **Primary:** marker-blue fill, white text, marker-button shadow; hover blue-600, active blue-700 with a 1px press.
- **Secondary:** white paper with a 2px ink border (1.5px when small); hover fills blue-50 and turns border and text blue-700.
- **Text link:** marker blue, 700, underline at 2px on hover.
- **Focus:** 2.5px marker-blue outline at 3px offset.

### Navigation
Set along the board's top edge: enamel at 90% with a blur backdrop, 72px tall, top corners 6px. Brand in Bricolage 800 with a red Pangolin tag tilted -4°. Links 600 in board text; on hover ink with a 2.5px red underline. A 1.5px line-strong edge and soft shadow appear once scrolled. Under 1000px the links collapse into a toggle and an enamel drawer with hairline-divided rows and stacked block buttons.

### Call Slips (signature)
The hero list: a red Pangolin "Hôm nay cần gọi" heading, a green marker note with a self-drawing arrow, then five printed slips (paper shadow, 1px corners, alternating tilt) each held by an 18px magnet coloured by tier. A slip holds a Pangolin rank, name and course, one reason tag (panel; warm tint for overdue, paid tint for new), and a large Bricolage score in its tier ink with the tier word beneath. The top slip is circled in red marker. A new sample lead is pinned up every 3.8s and the slips re-rank with a layout animation; paused offscreen, static under reduced motion or `?motion=off`. The list closes with a muted "Minh họa · dữ liệu mẫu" flag.

### Printed Sheets
- **Board drawing (the centre):** `FeatureBoard.tsx`. Follows one sample enquiry (Nguyễn Mai Anh) along marker arrows: lead table, care log, timetable, tuition, roll call, early warning. Explanations (title, body, link) are written on the board beside the object; only things that would be printed sit on paper, and each has its own form: a pinned log, a timetable, a torn receipt, a class list, a CSV printout, label-maker tape for subdomains. The lead table, the attendance tally and the role list are marker on enamel. An arrow lives inside the stop it leaves from.
- **Price sheet:** one lifted paper sheet under two magnets, headline and trial note in its head over a 2px ink rule, three columns split by hairlines. The featured plan is marked by hand only: a tilted red "Đề xuất" and a red ring round its price. Prices in Bricolage figures, green check marks, block buttons (primary on the featured plan, secondary otherwise).
- **Source and step chips:** small paper slips (40px / 36px), small paper shadow, blue icon; source chips tilt in a 3-step pattern.
- **Screenshot print:** the page's only raster, `public/landing/demo-dropout-risk.webp` (2240×1400, provenance in the adjacent `.json`), printed with a 10px paper margin and a thin panel URL bar naming the demo route, tilted 0.9° under two magnets, beside a title, body and a text link into the same screen.

### Problem Pair
The lost week is written straight on the board in Pangolin: short black dash bullets, muted times, ending in hot-ink writing underlined in red marker. The SmartEdu week is a printed sheet (lifted paper, two magnets, 0.35° tilt): blue label, 32px blue-50 icon wells on a line-strong rail, ending in a paid-50 outcome bar.

### Three Steps
Pangolin numbers in marker blue, each circled by a self-drawing blue ring (staggered 0.15s), joined by self-drawing blue arrows; a Bricolage title, body (max 38ch) and a step chip. Numbers are used because the order is the information.

### Scoring Simulator
Printed on a sheet held by two magnets (lifted paper, -0.45° tilt). Inside, printed product UI: a segmented scenario picker on a panel track (pressed segment white with a hairline ring), facts, a large tabular score, a meter on a panel track, a tier pill, a switch (paid when on), factor rows with paid-ink up and hot-ink down marks, and a blue-50 suggestion well with a blue-700 label and a small primary task button.

### Inputs / Fields
46px inputs, 10px radius, line-strong border; focus turns the border marker blue with a 3px 20% blue ring; invalid uses the hot border. A panel affix for `.smartedu.vn`; 0.86rem 600 labels with a hot-ink asterisk; hints in muted, paid-ink (ok) or hot-ink (bad). Alerts are hot-50/hot-ink or warm-50/warm-ink.

### Modals
Login and register open as a white sheet (4px corners, modal shadow), 440px (600px for register), 28–32px padding (22/18px under 600px), over a dimmed, 3px-blurred scrim. Title in Bricolage 800 at 1.6rem. The plan picker's options are 12px bordered boxes; the pressed one is blue-50 with an inset blue ring and a red Pangolin tag. The login modal's demo invitation is a dashed-bordered enamel card.

### Marker Tray
Closes the board above the footer: a 22px brushed-aluminium ledge with blue, red and green pens and a black eraser resting on it. Decorative and `aria-hidden`.

### Motion Grammar
- **Easing:** one exponential ease-out, `cubic-bezier(0.16, 1, 0.3, 1)`; no bounce.
- **Stroke draw-on:** each marker stroke writes itself once (0.7s; arrowheads 0.25s after 0.65s) when 12% into view, or on load in the hero.
- **Line reveals:** headlines rise out of per-line masks (0.9s, 0.09s stagger), masks padded 0.14em for diacritics.
- **Hero sequence:** copy and slips rise in with a 6px blur clearing, 0.3–0.55s apart.
- **Staggers:** only for real lists (problem pair, steps): 28px rise, 0.09s step.
- **Re-rank:** live slip re-ranking, layout 0.7s, tilt transitions 600ms.
- **Disclosure:** FAQ answers animate height (0.42s open, 0.3s close); the circled plus rotates 45°.
- **Smooth scroll:** Lenis (lerp 0.09), anchor offset for the sticky nav, paused while a modal is open.
- **Static paths:** `prefers-reduced-motion` and `?motion=off` render every stroke drawn and every entrance in its final state, and stop the re-rank.

## Do's and Don'ts

### Do:
- **Do** keep all landing styles inside `.se-landing` as plain, unlayered CSS using the `--lp-*` properties, so production builds render them regardless of the app's Tailwind and Ant Design layer order.
- **Do** put product content on printed paper held by magnets, tilted within ±1.2°, and write on the board only what a person would write with a marker.
- **Do** keep marker strokes sparing: one marked phrase per headline (hero and closing call only), one red circle per list or vignette, ticks only on finished rows.
- **Do** use marker blue for actions and emphasis, red for priority circles and losses, green for done and booked.
- **Do** reserve hot, warm, cold and paid for lead tiers and money, attendance or form states.
- **Do** label sample content as sample: the call list's "Minh họa · dữ liệu mẫu", the simulator's sample note, the AI and pricing fine print.
- **Do** make every marketing screenshot a real capture of the running demo with sample data, its origin recorded in a `.json` beside the file, and link it to the screen it shows.
- **Do** use tabular numerals for every number that can change.
- **Do** give every stroke and entrance a final static state under reduced motion and `?motion=off`.

### Don't:
- **Don't** apply these tokens, fonts, the frame, magnets or marker strokes to the logged-in Ant Design + Tailwind app; it has its own system.
- **Don't** set Pangolin on body copy, buttons, form fields or printed product UI.
- **Don't** pass off a mockup, composite or generated image as a screenshot of the product.
- **Don't** invent customers, testimonials, partner logos, results metrics or model accuracy anywhere in the world's imagery.
- **Don't** use gradient text or gradient fields behind content; gradients only model the board's physical materials.
- **Don't** bring back the replaced world's indigo bands, soft bordered cards or a product window on a coloured field.
- **Don't** put kickers or eyebrows above headlines; the headline stands alone.
- **Don't** use emoji, or rows of numbered equal cards outside the three ordered steps.
