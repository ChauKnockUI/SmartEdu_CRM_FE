# Landing page (/) — surface brief

Scope: public marketing landing on the main domain (`src/features/landing/LandingPage.tsx` + `landingMotion.tsx`, `LiveLeadScoringDemo.tsx`, `landing.css`, `fonts.css`). Visitor mode: **Persuade**.

Audience: owner/manager of a small independent English centre (3–15 staff), at an office desk on a laptop, daytime; secondary readers are the graduation-project examiners. Job: understand in seconds that SmartEdu tells consultants who to call first and why, then open the demo. Primary action: **Mở bản Demo** (`/demo`, sample data, no account). Secondary: register a 14-day trial (RegisterCenterModal), centre login (CenterLoginModal).

Proof/content: only capabilities listed in PRODUCT.md. No customers, testimonials, logos, results metrics or model accuracy. All product vignettes are authored illustrations of real features, labelled "minh họa"; names and numbers are sample data. Must keep: pricing (3 plans from landingContent.ts), LiveLeadScoringDemo (restyled, same scenarios and behaviour), FAQ (landingContent.ts), both modals.

Constraints: Vietnamese copy; Be Vietnam Pro self-hosted with the vietnamese subset; brand mark `public/smartedu-mark.svg` (#5051D9) kept; prefers-reduced-motion path; landing styles are plain scoped CSS (`.se-landing`) so production builds render them regardless of the app's Tailwind/antd layer problem.

User decisions (13/12/2026): user took the category standard ("Landing SaaS tiêu chuẩn") on the direction page; craft bar = **Stripe** and **Attio**. Build path: code-led (no image generation in this harness).

## Direction contract

THESIS: The category-standard SaaS landing played straight at Stripe/Attio finish: one product, shown working, at large scale. It refuses the template's AI tells — gradient text, violet glow fields, pill kickers over headings, emoji, numbered equal cards — and lets a ranked call list carry the hero.

OWN-WORLD: White ground with cool panel #F5F6FA, ink #0B0D1F, slate text #4B5068. Brand indigo #5051D9 is committed at page scale: primary actions plus one full-bleed indigo band. Ink band for the AI simulator and closing CTA. Data colours only for data: hot #E5484D, warm #E59A1A, cold #7A82A6, paid #1F9D63. Be Vietnam Pro 800 display at tight tracking, 400/500 body, tabular numerals. Hairline 1px borders #E4E6EE, 12px radii, offset-soft shadows; authored product UI with thin annotation callouts.

STORY: Visitor sees today's call list ranked with reasons → understands the score is explained, not a black box (indigo band, factor bars) → tries the scoring simulator → scans the rest of the centre's work (schedule without clashes, tuition debts, dropout warnings, roles, own subdomain) in a bento with links into the matching demo screens → reads prices → FAQ → opens the demo.

FIRST VIEWPORT: Sticky white nav (brand mark, 5 links, Đăng nhập, indigo "Mở bản Demo"). Left-aligned headline at ~80px over two lines, 52ch subcopy, primary "Mở bản Demo" + secondary "Dùng thử 14 ngày", a one-line note that the demo needs no account. Below, bleeding past the right edge at ~1100px wide, the "Hôm nay cần gọi" call-list panel in slight 3D perspective, its top rows visible above the fold.

FORM: The category standard (canon), not from the ordered list; seed: 4d496a33ee7cc92a. Signature interaction: the hero call list re-ranks live — a new sample lead arrives from a source, is scored, and slides into its rank with a layout animation; paused offscreen and static under reduced motion. Motion grammar: Lenis smooth scroll, headline line reveals, scroll-linked tilt-to-flat on the hero panel, list staggers only for real lists, height-animated FAQ.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
