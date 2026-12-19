---
version: 1
slug: "src-features-landing-landingpage-tsx"
primary_target: "src/features/landing/LandingPage.tsx"
related_targets: ["src/features/landing/landing.css","src/features/landing/LiveLeadScoringDemo.tsx"]
---

# Landing page (/) — surface brief

Scope: public marketing landing on the main domain (`src/features/landing/LandingPage.tsx` + `landingMotion.tsx`, `LiveLeadScoringDemo.tsx`, `landing.css`, `fonts.css`). Visitor mode: **Persuade**.

Audience: owner/manager of a small independent English centre (3–15 staff), at an office desk on a laptop, daytime; secondary readers are the graduation-project examiners. Job: understand in seconds that SmartEdu tells consultants who to call first and why, then open the demo. Primary action: **Mở bản Demo** (`/demo`, sample data, no account). Secondary: register a 14-day trial (RegisterCenterModal), centre login (CenterLoginModal).

Proof/content: only capabilities listed in PRODUCT.md. No customers, testimonials, logos, results metrics or model accuracy. All product vignettes are authored illustrations of real features, labelled "minh họa"; names and numbers are sample data. Must keep: pricing (3 plans from landingContent.ts), LiveLeadScoringDemo (restyled, same scenarios and behaviour), FAQ (landingContent.ts), both modals.

Constraints: Vietnamese copy; every face self-hosted with the vietnamese subset (Bricolage Grotesque, Be Vietnam Pro, Pangolin); brand mark `public/smartedu-mark.svg` (#5051D9) kept; prefers-reduced-motion path; landing styles are plain scoped CSS (`.se-landing`) so production builds render them regardless of the app's Tailwind/antd layer problem.

User decisions (13/12/2026): user took the category standard on the first direction page; craft bar = Stripe and Attio. (17/12/2026) User found that page "too simple and AI-looking" and asked for a new style; on the second direction page (degraded roll, no challengers, code-led, no image generation) the user chose IMPECCABLE'S PICK "Bảng trắng phòng tư vấn" and its first-viewport sketch `.impeccable/sketches/whiteboard.html`, which is the composition the build matches. This replaces the SaaS-standard world.

(19/12/2026) User asked to drop the feature card grid for one large board drawing joined by arrows, to break the repeated section rhythm (one huge written sentence, text on the right, zones without a description), and to borrow the look of a real whiteboard photo only if it looked good. The supplied photo carries a supplier's logo and is 447px, so it is not shipped; its thin frame, wall clips and window reflections are drawn in CSS.
The user then supplied their own handwriting of the problem headline; it ships as traced SVG outlines in `LossHeadline.tsx`.

## Direction contract

THESIS: The 8 a.m. briefing at the consulting room's whiteboard, where the day's calls get written up — except SmartEdu has already written the list. The page is that one board. It refuses the white-SaaS template (indigo bands, soft cards, product window on a gradient field) and its predictable opposites (dark neon AI, cream editorial).

OWN-WORLD: One enamel whiteboard #EEF1F2 in a brushed aluminium frame, hung on a cool grey wall #CDD3CE; faint erased-marker ghosting on the enamel. Marker colours do all colour work: blue #1F4FD1 for actions and emphasis, red #D93025 for priority circles and losses, green #138A4B for done/booked, black #16191D ink. Printed white paper slips and sheets pinned by round coloured magnets carry product content; hand-drawn SVG marker strokes (circles, underlines, arrows) and Pangolin marker notes annotate them, sparingly. Type: Bricolage Grotesque 800/700 for headlines, Be Vietnam Pro for body and UI, Pangolin only for marker writing. A marker tray with pens closes the board above the footer.

STORY: Sees the board's call list, top lead circled in red → recognises the lost-lead week written in marker vs the printed SmartEdu week (#van-de) → understands each score has reasons and tries the simulator, a printed sheet on the board → sees the real demo screenshot pinned up → follows one enquiry's arrows across a single board drawing of the centre's other work → three steps drawn as marker-circled numbers (#bat-dau) → prices on one printed sheet → FAQ → opens the demo.

FIRST VIEWPORT: The board fills the viewport inside its aluminium frame, nav set along its top edge (brand, 4 links, Đăng nhập, Dùng thử, blue "Mở bản Demo"). Left: headline ~70px in three authored lines ("Mỗi sáng, / biết ngay nên gọi / khách nào trước."), the last in marker blue with a red marker underline (finish review 17/12/2026: the split with the call list leaves a ~650px copy column, so two lines would force a much smaller face and lose the underlined phrase's weight); lede; blue "Mở bản Demo" and outlined "Dùng thử 14 ngày". Right: red marker heading "HÔM NAY CẦN GỌI" over five printed slips held by magnets, ranked by score; the top slip circled in red, with a green marker note beside it. Sample-data label visible.

FORM: Grounded candidate 1 of 7 (the roll assigned 6, flashcards; the user chose the pick); seed:9950f2a39dc92c5f. Signature interaction: marker strokes draw themselves as they enter view, and the hero slips re-rank live as a new sample lead is pinned up. Motion grammar: Lenis smooth scroll, headline line reveals, stroke draw-on, list staggers only for real lists, height-animated FAQ; all static under reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
