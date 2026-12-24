# NEEDLE & CURRENT
## Project Defense Guide

**Document purpose:** Technical and presentation reference for the Needle & Current website project.

**Evidence basis:** Source inspection and project verification completed through P5-06B on December 23, 2026.

**Project repository checkpoint:** `branch1` — `e70d92154d9a778cdd84a6bb0b23446eb014d90e`

---

## 1. Project Overview

Needle & Current is a responsive, fictional music retail website. It presents a curated catalogue of records, CDs, headphones, turntables, and merchandise. The site combines a storefront-style browsing experience with a demonstration cart and checkout flow, a local account experience, order history, and a Listening Room with original audio previews.

The project is implemented with:

- HTML for page structure and forms.
- CSS for visual design, responsive layouts, and interaction states.
- Vanilla JavaScript for catalogue behavior, cart operations, account handling, checkout calculations, order records, navigation, and audio playback.
- Browser-native features such as `localStorage`, the Web Crypto API, the HTML audio element, and standard DOM events.

The website does not require a frontend framework, package installation, or a build process. It is designed to run as a static website.

### Important scope statement

This is an educational demonstration project, not a production e-commerce platform. Account data, cart contents, and orders are stored in the user's browser. Checkout performs local validation and records a demonstration order. It does not contact a payment gateway, collect real payments, or use a production backend.

---

## 2. Suggested 20-Minute Presentation Outline

Use this as a pacing guide. Follow the actual defense instructions if the panel provides a different time allocation.

| Time | Topic | What to explain |
|---|---|---|
| 0:00–2:00 | Introduction | Project purpose, target experience, and scope |
| 2:00–4:00 | Technology and structure | HTML, CSS, vanilla JavaScript, static architecture |
| 4:00–7:00 | Catalogue and cart | Product data, search, filtering, sorting, cart behavior |
| 7:00–10:00 | Account and checkout | Local demo accounts, validation, order calculation |
| 10:00–12:00 | Order management | Order storage, history, confirmation |
| 12:00–15:00 | Listening Room | Original audio previews and player functionality |
| 15:00–17:00 | Responsive design and accessibility | Mobile layouts, keyboard behavior, semantic structure |
| 17:00–19:00 | Testing and limitations | Verification evidence, error handling, demo-only constraints |
| 19:00–20:00 | Conclusion | Summary of implementation and possible future improvements |

Do not try to explain every JavaScript function. Demonstrate the features, explain the decisions behind them, and be ready to discuss the technical details when asked.

---

## 3. Suggested Opening Statement

Good day. Our project is Needle & Current, a responsive website designed around a fictional music retail store.

The goal of the project is to demonstrate a complete front-end shopping experience, from discovering products to managing a cart and recording a demonstration order. We also wanted the website to have an identity beyond a typical product catalogue, so we added a Listening Room containing original audio previews.

We used HTML, CSS, and vanilla JavaScript. The application is intentionally static and uses browser storage for its demonstration account, cart, and order features. It does not process real payments or represent a production e-commerce backend.

In this presentation, I will demonstrate the main user journeys, explain how the components work together, discuss the accessibility and responsive-design work, and identify the current limitations of the system.

---

## 4. Website Structure

The inspected project contains eleven HTML pages:

| Page | Responsibility |
|---|---|
| `index.html` | Homepage and primary introduction |
| `about.html` | Store identity and background |
| `products.html` | Product catalogue |
| `account.html` | Sign-in and demonstration account forms |
| `cart.html` | Cart items, quantities, and subtotal |
| `checkout.html` | Shipping, billing, payment selection, and validation |
| `confirmation.html` | Saved order receipt |
| `orders.html` | Signed-in customer's order history |
| `listening-room.html` | Audio preview catalogue and player |
| `contact.html` | Contact information and form |
| `404.html` | Custom not-found page |

The shared layout is generated through `public/js/layout.js`. This centralizes the header, navigation, cart badge, and footer instead of requiring separate copies of the same navigation markup on every page.

The custom 404 page uses root-relative handling in the shared layout so its navigation and assets still work when the missing URL is nested.

### Main JavaScript modules

| File | Responsibility |
|---|---|
| `products.js` | Product records and shared checkout configuration |
| `catalog.js` | Catalogue rendering, search, filtering, and sorting |
| `cart.js` | Cart storage and cart operations |
| `cart-page.js` | Cart page rendering and quantity controls |
| `account.js` | Local demonstration accounts and sessions |
| `checkout.js` | Checkout interaction, validation, and order construction |
| `order-store.js` | Persistent demonstration-order operations |
| `orders.js` | Order-history rendering |
| `confirmation.js` | Receipt retrieval and display |
| `listening-room.js` | Track catalogue, search, sorting, and audio player |
| `layout.js` | Shared header, footer, navigation, and cart badge |

The separation of these responsibilities makes the code easier to inspect and maintain. For example, the cart data operations live in `cart.js`, while the visual cart page is handled separately by `cart-page.js`.

---

## 5. Product Catalogue

The product source contains nine fictional products:

- Three vinyl records.
- Two CD collections.
- Two headphone products.
- One turntable.
- One merchandise item.

The catalogue data is defined in `public/js/products.js`. Each product has an identifier, name, creator, category, description, price, and artwork-related information.

The catalogue page uses `public/js/catalog.js`.

Its main behavior includes:

1. Searching by product name, creator, category label, or description.
2. Filtering products by category.
3. Sorting alphabetically by name.
4. Sorting by price from low to high or high to low.
5. Re-rendering the product grid when the controls change.
6. Providing an Add to cart action on each product card.

When the search produces no results, the page displays its empty state and updates the result count.

The product card artwork is represented through CSS-based artwork classes. The implementation supplies accessible image-role labels for that artwork.

### How to explain the approach

The catalogue data is kept separate from its presentation. This means the product list can be updated in one place, while the catalogue renderer handles how products are displayed.

---

## 6. Shopping Cart

The cart implementation is divided into two main modules.

`public/js/cart.js` handles the data operations:

- Read and normalize cart items.
- Write the current cart to browser storage.
- Add a product.
- Update a quantity.
- Remove a product.
- Calculate item count and subtotal.
- Notify other components when the cart changes.

`public/js/cart-page.js` handles the visual cart:

- Render each product.
- Show quantity controls.
- Display line totals.
- Handle increase, decrease, and remove actions.
- Update the subtotal.
- Show an empty-cart state when no products remain.

The cart stores product identifiers and quantities, rather than relying on the displayed product card as its data source. Product information is resolved from the shared product catalogue when the cart is rendered.

### Quantity protection

Cart quantities are limited to a minimum of one and a maximum of 99. Adding an existing product increases its quantity up to that limit instead of creating an unnecessary duplicate entry.

### Storage fallback

The cart uses `localStorage` for persistence. It also maintains an in-memory cart so the current tab can remain usable when browser storage is blocked.

This fallback is temporary. Data held only in memory is not guaranteed to survive a page reload or browser closure.

---

## 7. Account and Session Handling

The account page includes sign-in and registration interfaces.

The account implementation uses these browser storage keys:

| Key | Purpose |
|---|---|
| `needle-current-demo-accounts` | Locally stored demonstration account records |
| `needle-current-session` | Current demonstration session |

The implementation includes a built-in demonstration account path as well as locally stored account records.

### Password handling

The account module includes the following password-hashing design:

- A 16-byte random salt is generated through the browser's cryptographic random-number generator.
- PBKDF2 is used for password derivation.
- SHA-256 is the selected hash function.
- The configured iteration count is 120,000.
- The derived result is 256 bits.
- The stored account structure contains a salt, password hash, and iteration count rather than a plaintext password.

The implementation checks for browser support for the required Web Crypto features.

### Session handling

A saved session contains the customer's name, email, and sign-in timestamp. The application dispatches a `needle:auth-updated` event after session changes so shared navigation and dependent pages can refresh.

The application also listens for storage changes where cross-tab updates are relevant.

### Security limitation

Password hashing in browser JavaScript does not turn a static local account system into production authentication. The project has no trusted authentication server, account database, or server-side authorization.

The built-in demo account is part of the demonstration implementation. Account and session data stored in the browser must not be treated as secure production credentials.

---

## 8. Checkout and Price Calculation

The checkout is restricted to a signed-in demonstration customer. An unsigned customer is redirected to the account page with a return destination for checkout.

The checkout also requires at least one cart item.

### Shared configuration

The current configuration is defined in `public/js/products.js`:

| Setting | Configured value |
|---|---:|
| Currency | PHP |
| Currency symbol | ₱ |
| Tax rate | 12% |
| Shipping fee | ₱150 |
| `NEEDLE10` | 10% discount |
| `SIDEA150` | ₱150 fixed discount |

Discounts are limited so that they cannot exceed the subtotal.

### Calculation

The implementation follows this calculation:

1. Obtain the cart subtotal.
2. Calculate the applicable discount.
3. Subtract the discount, without allowing a negative discounted subtotal.
4. Add the configured shipping fee.
5. Calculate tax as 12% of the discounted subtotal.
6. Add the discounted subtotal, shipping fee, and tax.

Expressed as a formula:

`Discounted subtotal = max(0, subtotal - discount)`

`Tax = discounted subtotal × 0.12`

`Total = discounted subtotal + shipping fee + tax`

The tax calculation in the current implementation is based on the discounted subtotal, not on the subtotal plus shipping.

### Payment choices

The checkout interface presents three demonstration payment choices:

- Card.
- E-wallet.
- Cash on delivery.

For card selection, the local validation includes:

- A cardholder name with at least two characters.
- A 13–19 digit card number that passes the Luhn checksum.
- An unexpired date in MM/YY format.
- A three- or four-digit CVV.

These are input-validation checks only. Passing them does not authorize a transaction or verify a card with a bank.

### Order snapshot and sensitive fields

Before an order is saved, the checkout constructs a snapshot containing:

- Order ID and timestamp.
- Customer name and email.
- Shipping and billing details.
- Selected payment method and demonstration label.
- Purchased product details and quantities.
- Subtotal, discount, promo code, shipping, tax, and total.
- Currency code.

For a card demonstration, only the last four digits are retained in the order record. For an e-wallet demonstration, the provider is retained. The card number, expiry, CVV, and wallet mobile-number fields are cleared before the save operation.

If the order cannot be saved, the checkout displays an error, does not process payment, and does not intentionally clear the cart. If saving succeeds, the cart items are removed and the browser navigates to the confirmation page.

### Critical explanation

The phrase "successful checkout" means the demonstration order was saved in local browser storage. It does not mean a real payment was completed.

---

## 9. Order Storage, History, and Confirmation

The order store uses:

`needle-current-orders`

The module is defined in `public/js/order-store.js`.

Its responsibilities include:

- Reading saved order records.
- Checking basic required order fields.
- Rejecting duplicate order IDs.
- Saving a new order at the beginning of the order list.
- Retrieving orders by customer email.
- Retrieving a specific order by both order ID and email.
- Formatting values as Philippine pesos.
- Generating demonstration order numbers.

### Order number

The order number follows this general format:

`NC-YYYYMMDD-XXXXXXXX`

The date portion is based on the current ISO date. The eight-character hexadecimal suffix is generated from four random bytes. The browser cryptographic random generator is used when available; the implementation includes a `Math.random()` fallback.

The suffix is intended for demonstration identification, not as a secure authorization token.

### Order history

The order history page requires a current session. It retrieves orders whose customer email matches the signed-in email, using a case-insensitive comparison, and displays the newest orders first.

The page has distinct states for:

- Signed-out users.
- Unavailable order storage.
- Users with no saved orders.
- Users with available order history.

### Confirmation page

The confirmation page reads the requested order and checks that the order belongs to the signed-in customer's email before showing the receipt.

The receipt supports printing through the browser's print function.

### Data integrity limitation

The store validates the basic shape of saved records and filters by email. Because the records live in `localStorage`, this is not server-side access control and does not make the records tamper-proof.

---

## 10. Listening Room

The Listening Room is a distinctive feature of the website.

It contains five original locally hosted audio previews:

| Track | Artist | Album | Preview length |
|---|---|---|---:|
| Rain on the Windows | The Soft Signals | After the Rain | 16 seconds |
| Last Train Home | Mira Sol | Blue Hour Radio | 17 seconds |
| Paper Satellites | June Arcade | Paper Moons | 18 seconds |
| Windowlight Interlude | The Glass Satellites | Night Bus Sessions | 19 seconds |
| A Room Before Dawn | Eli North | Songs for Small Hours | 20 seconds |

The previews are locally stored WAV files. The project README describes them as original synthesized audio previews, rather than commercial recordings or third-party samples.

### Listening Room functionality

The JavaScript implementation supports:

- Searching by track title, artist, and album.
- Sorting by track information and duration.
- Selecting a track.
- Starting and pausing playback.
- Moving to the previous or next track.
- Seeking within an audio preview.
- Changing volume.
- Muting and unmuting.
- Updating elapsed time and track duration.
- Displaying playback and loading errors.
- Adding the track's associated album product to the cart.

The player uses the browser's native HTML audio element.

The previews do not autoplay. The user selects a track and initiates playback through the controls.

### Product integration

Each preview has an associated product ID. The Add album action uses that mapping to add the appropriate vinyl or CD product to the shopping cart.

This connects the Listening Room experience to the catalogue instead of making it a completely separate feature.

---

## 11. Shared Navigation and Browser Events

The shared layout module handles the page header, footer, navigation, account state, and cart badge.

Relevant browser storage keys:

| Key | Used for |
|---|---|
| `needle-current-cart` | Cart items and quantities |
| `needle-current-session` | Current local demonstration session |

Relevant custom events:

- `needle:cart-updated`
- `needle:auth-updated`

These events allow separate modules to react to changes without requiring every page to directly call every other module.

The shared navigation also supports mobile-menu interaction. The implementation updates `aria-expanded`, closes the menu with Escape, restores focus to the menu toggle, and closes the mobile menu when the viewport returns to a desktop width.

---

## 12. Responsive Design and Accessibility

Responsive design is implemented in the project's main stylesheet, `public/css/site.css`.

The stylesheet uses shared design tokens for colors, typography, borders, and other recurring styles. It includes breakpoint-specific rules for mobile, tablet, and desktop layouts, as well as reduced-motion and print-related rules.

### Responsive verification

The P5-R09 review included:

- Computed-layout checks at 16 viewport widths.
- A focused saved-stylesheet verification at six viewport widths.
- Checks for heading behavior, spacing, layout transitions, and horizontal overflow.

These checks provide project-specific verification evidence. They should not be described as proof that every possible device or browser configuration has been tested.

### Accessibility work

The P5-05 review included:

- An audit of all eleven HTML pages.
- Checks for page language, page titles, viewport metadata, main landmarks, and heading structure.
- An audit of image alternative text, named links, and named buttons.
- Inspection of form-control and label associations.
- Keyboard-only checks covering the product page, mobile navigation, account page, Listening Room, checkout, and homepage skip link.
- A text-contrast review and corresponding CSS corrections.

The recorded form audit found 38 controls, with 35 explicitly associated through `for` and `id`, and three associated through wrapping labels.

The contrast review examined 675 samples. It identified scanner findings requiring contextual review, including an inactive disabled control and a foreground-color attribution issue. The final disposition recorded zero confirmed applicable text-contrast failures among the reviewed samples.

### Accessibility limitation

The project review was not a formal WCAG certification. A full screen-reader assessment was not performed. The browser and keyboard checks provide useful evidence, but they do not establish compatibility with every assistive technology.

---

## 13. Custom 404 Page

The custom `public/404.html` page provides a branded response when a visitor requests a missing page.

The shared layout detects the 404 page and uses root-relative paths for its navigation and shared resources. Normal pages retain their existing relative paths.

A local integration test used a nested missing URL and verified:

- The server returned an actual HTTP 404 response.
- The custom Page Not Found content appeared.
- Shared resources loaded successfully.
- Navigation destinations were inspected.
- The local test server was cleaned up afterward.

The production hosting configuration has not been treated as verified by this local test.

---

## 14. Testing and Verification Evidence

The project was reviewed in checkpoints instead of relying on a single visual inspection.

| Checkpoint | Evidence / outcome |
|---|---|
| P5-R09 | Responsive layout checks across multiple viewport widths |
| P5-04 | Custom 404 implementation and local integration verification |
| P5-05A | Eleven-page HTML structure audit |
| P5-05B | Form-control and label-association audit |
| P5-05C | Six keyboard interaction checkpoints |
| P5-05D | Contrast review, contextual finding review, and CSS corrections |
| P5-06A | Read-only project fact and source inventory |
| P5-06B | Main user-journey source inspection and Git integrity checks |

The P5-06B source review confirmed the account/session model, product catalogue, cart behavior, checkout validation and order construction, order persistence, Listening Room mapping, and shared navigation behavior.

The read-only inspections confirmed that the branch, HEAD, working-tree status, and staging area did not change during the inspection checkpoints.

The review also identified that the site's production deployment and real payment handling are outside the verified scope.

---

## 15. Known Limitations

The following limitations should be stated honestly if raised by the panel.

| Area | Current limitation |
|---|---|
| Backend | No production backend or server-side API |
| Database | Demonstration records are stored in browser storage |
| Authentication | No production identity provider or server-side authorization |
| Payments | No real payment gateway or transaction processing |
| Inventory | No server-side stock management |
| Order security | Browser-stored order records are not tamper-proof |
| Account security | Client-side password hashing does not replace secure server-side authentication |
| Browser storage | Clearing site data can remove locally stored accounts, sessions, carts, and orders |
| Accessibility | Screen-reader assessment and formal certification remain outside the completed review |
| Deployment | Local 404 verification does not establish production-host configuration |

The purpose of identifying these limitations is not to dismiss the work. It is to distinguish the features that were implemented and verified from services that would require additional infrastructure.

---

## 16. Possible Future Improvements

These are possible next development steps, not claims about existing functionality:

1. Introduce a secure backend and persistent database.
2. Replace local demonstration sessions with server-managed authentication.
3. Add server-side product, stock, and order validation.
4. Integrate a legitimate payment provider in a properly secured environment.
5. Add automated unit and end-to-end tests for critical user journeys.
6. Perform a full screen-reader and assistive-technology review.
7. Test the deployed website and its actual hosting configuration.
8. Add administrative product and order management.

Any real payment integration would need server-side validation, secure handling of payment-provider tokens, and compliance with the applicable payment and privacy requirements.

---

## 17. Likely Panel Questions and Suggested Answers

### Q1. What is Needle & Current?

It is a responsive fictional music retail website that combines a product catalogue, demonstration shopping flow, account and order features, and a Listening Room with original audio previews.

### Q2. Why did you use HTML, CSS, and vanilla JavaScript?

The project can deliver its intended static front-end experience without a large framework or package-management setup. HTML handles structure, CSS handles design and responsive behavior, and JavaScript handles interactive features.

### Q3. How is the website organized?

The HTML pages represent the main screens. Shared product data and individual JavaScript modules handle distinct responsibilities. The shared layout module keeps navigation and footer behavior consistent across pages.

### Q4. How does product search work?

The catalogue reads the search term, selected category, and sorting option. It filters products using their name, creator, category label, and description, then renders the matching products and result count.

### Q5. How does the cart remember products?

The cart saves product IDs and quantities to `localStorage`. The cart module reads and normalizes those records when the page loads. If storage is blocked, it has an in-memory fallback for the current tab.

### Q6. What happens when the browser blocks local storage?

The application handles storage exceptions. Cart functionality can fall back to memory for the current tab, while account or order operations that cannot save their required records report that storage is unavailable.

### Q7. How does the account password handling work?

The account module includes a PBKDF2 password-derivation implementation using SHA-256, a random 16-byte salt, and 120,000 iterations. The local demonstration account structure stores a salt and derived hash rather than a plaintext password.

### Q8. Is the account system production-secure?

No. It is a local demonstration account system. It does not have a server-side authentication service or trusted identity database. Browser storage and client-side code cannot provide the same security guarantees as a properly implemented production authentication system.

### Q9. How do you validate a card?

The local demonstration checkout checks card-number format and the Luhn checksum, an unexpired MM/YY expiration date, a cardholder name, and a three- or four-digit CVV. This validates input format; it does not authorize or charge a payment card.

### Q10. Does the website accept real payments?

No. Checkout saves a demonstration order locally. There is no payment gateway and no real money is collected.

### Q11. How are totals calculated?

The checkout applies a valid discount to the subtotal, calculates 12% tax on the discounted subtotal, adds the configured ₱150 shipping fee, and presents the resulting total in Philippine pesos.

### Q12. How does order history work?

The order store saves demonstration orders in `localStorage`. The order-history page retrieves records associated with the current session email and displays the newest ones first.

### Q13. How do you prevent a user from seeing another customer's receipt?

The receipt lookup requires both the order ID and the current session email to match. However, this is a client-side demonstration check, not production access control.

### Q14. What makes the Listening Room different from a normal product page?

It provides five original short audio previews with search, sorting, playback, seeking, volume, mute, and track-navigation controls. Each track is connected to its corresponding product so the user can add the album to the cart.

### Q15. Why use WAV audio previews?

The project uses locally hosted, short WAV preview files. This keeps the Listening Room self-contained and avoids relying on embedded commercial recordings or an external streaming service for the demonstration.

### Q16. How did you approach responsive design?

The main stylesheet uses responsive breakpoints and shared design tokens. The project was checked at multiple viewport widths, with particular attention to layout behavior, typography, and horizontal overflow.

### Q17. What accessibility work was completed?

The project was reviewed for semantic page structure, headings, labels, named controls, alternative text, keyboard operation, skip-link behavior, and text contrast. Six targeted keyboard checkpoints were completed. A full screen-reader assessment was not performed.

### Q18. What happens if an order cannot be saved?

The checkout displays an error, restores the submit button, does not intentionally clear the cart, and tells the user that no payment was processed.

### Q19. Can the website be expanded into a real store?

Yes, but it would require substantial additional infrastructure: a backend, secure authentication, a database, server-side inventory and order validation, payment integration, and appropriate security and privacy controls.

### Q20. What is the most important limitation of the current project?

The main limitation is that the store is a front-end demonstration. Its accounts, cart, and orders are stored locally in the browser, and its checkout does not process real payments.

---

## 18. Live Demonstration Sequence

The following sequence demonstrates the primary user journeys without needing to navigate randomly.

### Part A — Website and catalogue

1. Open the homepage.
2. Explain the store's purpose and visual identity.
3. Open the product catalogue.
4. Search for a product or creator.
5. Change the product category.
6. Demonstrate name and price sorting.
7. Add a product to the cart.

### Part B — Cart

1. Open the cart.
2. Increase a product quantity.
3. Decrease the quantity.
4. Remove a product.
5. Explain how the subtotal is updated.
6. Add a product again before moving to checkout.

### Part C — Account and checkout

1. Open the account page.
2. Use a demonstration account or a prepared local demo profile.
3. Explain the session indicator in the navigation.
4. Open checkout.
5. Demonstrate shipping and billing fields.
6. Explain the available demonstration payment choices.
7. Apply a demonstration promo code.
8. Explain that card checks are local validation only.
9. Submit a demonstration order using test-only information.

Do not enter real card details, real CVVs, or unnecessary personal information during the defense.

### Part D — Confirmation and orders

1. Show the generated demonstration order number.
2. Explain the receipt details.
3. Demonstrate the print control if appropriate.
4. Open order history.
5. Explain the customer-email matching behavior.

### Part E — Listening Room

1. Open the Listening Room.
2. Search for a track or artist.
3. Sort a column.
4. Select a preview.
5. Demonstrate play and pause.
6. Demonstrate previous and next.
7. Adjust volume and mute.
8. Seek within a preview.
9. Use Add album and show the related cart item.

### Part F — Responsive and supporting pages

1. Show the mobile navigation.
2. Demonstrate the responsive product or Listening Room layout.
3. Demonstrate the keyboard focus and Escape behavior.
4. Briefly mention the custom 404 page and its local verification.

If time is limited, prioritize the main shopping journey and Listening Room rather than spending too long on secondary pages.

---

## 19. Defense Reminders

Before presenting:

- Confirm the local website server is running.
- Open the homepage and check that shared navigation loads.
- Confirm local audio previews can be played.
- Prepare a demonstration account or confirm the built-in demo account path.
- Make sure a demonstration cart can be created.
- Use only test information in checkout.
- Avoid clearing browser storage immediately before the demonstration if prepared demo data is needed.
- Keep the project limitation statement clear: local demonstration orders are not real transactions.
- Do not claim that unimplemented backend, production payment, or untested accessibility features are complete.
- Be prepared to explain why each major module exists and how the main user journey moves between them.

---

## 20. Suggested Closing Statement

To conclude, Needle & Current demonstrates a complete front-end music retail experience with responsive pages, a searchable and sortable catalogue, an interactive cart, local demonstration account and order flows, and an original Listening Room feature.

The project was reviewed through separate implementation, responsive-design, accessibility, and integration checkpoints. Those reviews helped identify both verified functionality and areas that would need additional work before the site could operate as a real commercial platform.

The most important achievement is that the project brings its visual identity and interactive features together into one coherent experience, while clearly distinguishing a working front-end demonstration from a production e-commerce system.

Thank you.

---

## 21. Source Evidence Reference

The following paths are the primary locations to revisit when preparing for technical questions.

| Topic | Source | Relevant evidence |
|---|---|---|
| Product data and configuration | `public/js/products.js` | Configuration and nine product records |
| Account storage | `public/js/account.js` | Lines 4–6 and 67–92 |
| Password derivation | `public/js/account.js` | Lines 114–166 |
| Session storage | `public/js/account.js` | Lines 168–182 |
| Account sign-in | `public/js/account.js` | Lines 185 onward |
| Catalogue | `public/js/catalog.js` | Product cards and filtering/sorting |
| Cart data | `public/js/cart.js` | Lines 28–101 |
| Cart rendering | `public/js/cart-page.js` | Cart rendering and event handling |
| Discounts and promo codes | `public/js/checkout.js` | Lines 136–153 and 202–230 |
| Card validation | `public/js/checkout.js` | Lines 232–312 |
| Order construction and save | `public/js/checkout.js` | Lines 330–495 |
| Order persistence | `public/js/order-store.js` | Lines 4–140 |
| Order history | `public/js/orders.js` | Session and email-filtered retrieval |
| Receipt | `public/js/confirmation.js` | Order ID and email verification |
| Listening Room track map | `public/js/listening-room.js` | Lines 4–50 |
| Listening Room player | `public/js/listening-room.js` | Track rendering, search, sorting, playback, and controls |
| Shared navigation | `public/js/layout.js` | Header, footer, cart badge, session, and mobile menu |
| Responsive and accessibility styles | `public/css/site.css` | Breakpoints, tokens, focus, and reduced-motion rules |
| Project setup and scope | `README.md` | Run instructions, demo limitations, and audio description |
| Milestone and verification record | `PROJECT_STATUS.md` | Completed project checkpoints |

---

**End of Defense Guide**
