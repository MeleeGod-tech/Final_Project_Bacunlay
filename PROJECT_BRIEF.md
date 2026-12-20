# Final Project Brief — Needle & Current

## 1. Project identity

- **Leader:** Floyd M. Bacunlay
- **Member:** N/A — solo project; no collaborator is to be added.
- **Website concept:** An online record and music-gear shop selling vinyl records, CDs, headphones, turntables, and merchandise.
- **Brand name:** Needle & Current
- **Tagline:** Find your sound. Keep it spinning.
- **GitHub repository:** `Final_Project_Bacunlay` (public)
- **Branches:** `main` (the sheet's “Master”) and `branch1` (development branch)
- **Hosting:** Vercel
- **Repository description / GitHub About / README introduction (verbatim):**

> Responsive e-commerce website for an online record & music-gear shop: homepage, product list, Listening Room (table + audio player), sign in/out, cart and checkout. Built with HTML, CSS and JavaScript; deployed on Vercel.

## 2. Source-sheet requirements

The supplied project sheet specifies:

- Create a GitHub repository using the format `Final_Project_Surname1_Surname2`; this solo project's repository name is `Final_Project_Bacunlay`.
- Add a member as collaborator where applicable. This project is solo, so there is no member/collaborator to add.
- Maintain `main` (shown as “Master” on the sheet) and `branch1`.
- Deadline printed on the sheet: **12/19/26**.
- Deploy the website through Vercel.
- Use HTML, CSS, and JavaScript, each “not less than 10%” per the sheet. The project-specific target is stricter: each language must be at least **15% of combined hand-written HTML + CSS + JavaScript bytes** at final review.
- Commits must come from both leader and member. As a solo project, make frequent, small commits authored by the leader on both branches; do not invent a second contributor.
- Required website content: Homepage; About Us; Contact info; Table & Media Player page; Product list; Sign in & Sign out; Add to cart; Payment / Billing.
- Panel presentation dates: January 4–5, 2027.
- Presentation duration: 20 minutes per group.
- Panel size: 6 panelists.
- Wear formal attire; expect live debugging; prepare snacks and tokens for the six panelists.

**Date note:** The sheet's printed deadline, December 19, 2026, is one day before the current date, December 20, 2026. The work proceeds from P0 without changing the recorded sheet deadline.

## 3. Required stack and implementation constraints

- Plain HTML, CSS, and vanilla JavaScript only.
- No frameworks, npm, build step, CDN libraries, or web fonts; use a system font stack.
- Must work on Vercel, offline, and when opening `public/index.html` directly.
- Vercel Output Directory: `public`; no Build Command.
- Site files live in `public/`: HTML pages at its top level, with `css/`, `js/`, and `assets/` subdirectories.
- Keep `README.md`, `DEFENSE.md`, `CLAUDE.md`, and `PROJECT_STATUS.md` in the repository root.
- Do not put site code in `docs/`, `dist/`, or `vendor/`; avoid `*.min.*` files.
- Use lowercase-kebab-case filenames and exact-case references; use relative paths.
- No inline `<style>` or `<script>` blocks.
- Use classic `<script defer>` files, not ES modules.
- Shared header and footer are injected by `js/layout.js`.
- Product data is a JavaScript array in `js/products.js`; do not fetch it.
- Store users, session, cart, and orders in `localStorage`, wrapped in `try/catch`.
- Keep currency symbol, tax, shipping fee, and promo codes in one `CONFIG` object.
- Hand-written HTML, CSS, and JavaScript must each be at least 15% of the combined HTML + CSS + JavaScript bytes. Report all three shares before the final commit.
- Prefer small functions, clear names, and comments explaining why. Code must be simple enough for the solo developer to explain and debug live.
- Audio files: 30 seconds or less and no larger than 1 MB each.
- Image files: no larger than 300 KB each.

## 4. Pages and acceptance criteria

### 4.1 Homepage

- Hero section with a clear call to action.
- Featured products and product categories.

### 4.2 About Us

- Shop story, mission, and values.
- “Meet the developer” card.

### 4.3 Contact

- Address, email, phone, opening hours, and social links.
- Validated contact form that displays a confirmation message; no backend is required.

### 4.4 Table & Media Player / Listening Room

- The exact visible page title must be **Table & Media Player**.
- Semantic table with `caption`, `thead`, and `tbody`.
- Search and column sorting.
- Columns: number, title, artist, album, duration, play button, and “Add album” button.
- Custom audio player with play/pause, previous/next, seek bar, volume/mute, elapsed/total time, current-row highlighting, and keyboard accessibility.
- Use fictional artists and albums, original SVG/CSS artwork, and royalty-free or self-generated audio only. Credit audio sources in `README.md`.

### 4.5 Product list

- Product grid with search, category filter, price sorting, and Add to cart.

### 4.6 Sign in & Sign out

- Registration and sign-in forms with validation.
- Session persists after reload.
- Navbar shows the user's name and a Sign out button when signed in.
- Checkout requires sign-in and returns the user to checkout afterward.
- Seed one demo account and label it clearly as demo-only; there is no server-side authentication.

### 4.7 Add to cart

- Add and remove items; change quantities.
- Navbar cart badge.
- Subtotal and empty-cart state.
- Cart persists after reload.

### 4.8 Payment / Billing

- Billing and shipping form.
- Payment choices: card, e-wallet, and cash on delivery.
- Card validation: Luhn check, expiry, and CVV.
- Order summary: subtotal, shipping, tax, and promo code.
- Confirmation page with order number and printable receipt.
- Save order history.
- Never store a full card number; store only the last four digits when needed.
- Show a visible **demo checkout — no real payment** notice.

### 4.9 All pages

- Responsive from 360 px wide and up.
- Semantic HTML, labels, alt text, and visible keyboard focus states.
- CSS variables for design tokens.
- Page title, meta description, and favicon.
- Include `404.html`.

## 5. GitHub, Git, and deployment workflow

- Work on `branch1`; propose merging into `main` at the end of each phase.
- Make frequent, small commits authored by Floyd on both branches; do not fabricate a member or commit identity.
- Before committing, verify `git config user.name` and `git config user.email` match the developer's GitHub account.
- Use commit messages such as `feat: add cart badge`.
- Windows environment: Windows 11 and PowerShell 5.1. Commands must not use `&&`; use separate lines or `;`.
- Prefer GitHub and Vercel web dashboards over installing CLIs.
- Stage, commit, merge, push, deploy, or install only after the developer approves. Present exact proposed commands and commit message first.
- Vercel settings: import the GitHub repository; Framework Preset `Other`; Build Command empty; Output Directory `public`; Production Branch `main`. `branch1` should receive preview deployments.
- Once available, put the live URL in `README.md` and the GitHub About field.

## 6. Phased delivery — stop after each phase

- **P0 — repository and first deployment:** save this brief; write `CLAUDE.md` (maximum 25 lines) and `PROJECT_STATUS.md` (maximum 30 lines); guide repository setup; build a minimal landing page that can be deployed to Vercel.
- **P1 — shared foundation and informational pages:** shared CSS and `js/layout.js`; Homepage, About Us, Contact.
- **P2 — catalogue and cart:** `js/products.js`, Product list, Add to cart.
- **P3 — account and checkout:** Sign in/out, Payment/Billing, confirmation, printable receipt, and order history.
- **P4 — Listening Room:** Table & Media Player.
- **P5 — finalization:** polish, accessibility and responsive review, 404, README, DEFENSE.md, final language-share report, and final Vercel check.

After each phase, summarize in eight lines or fewer and wait for the developer to say **next** before starting another phase.

## 7. Defense kit — prepare in P5

`DEFENSE.md` must contain:

1. A requirement-to-file/page traceability table.
2. A 20-minute demonstration script with timings.
3. Fifteen likely panel questions with concise answers, including security, localStorage, branches, Vercel, and future improvements.
4. Eight live-debugging drills describing what breaks, where to look, and the fix.
5. A defense-day checklist: offline copy, backup screen recording, charger, formal attire, snacks, and tokens for six panelists.

## 8. Working agreement

- Work one phase at a time and stop at its boundary.
- Prefer targeted edits and diffs over repeatedly printing entire files.
- Explain routine engineering decisions; choose the simplest reasonable option when a detail is ambiguous.
- Distinguish proposed, implemented, tested, verified, committed, merged, and deployed states.
- Never claim a feature works without test evidence. Otherwise provide a manual test checklist.
- Preserve accurate commands, test output, and Git evidence in the project status/continuity record as the project grows.
