
# Stephworld Delights — Requirements & Development Plan

## 1. Project Overview

**Project:** Stephworld Delights  
**Application:** Bakery and cake business website  
**Architecture:** Modular, responsive, theme-independent  
**Current Stage:** Digital flyer and catalog — Phase 9.5 Media Library implemented, onboarding deferred

### 1.1 Project Objectives

Develop a modern, responsive website where customers can:

- Explore cakes, cupcakes, desserts and other products.
- View product images and galleries.
- Learn about Stephworld Delights.
- Access contact information and social media.
- Navigate easily on desktop, tablet and mobile.

The website must also provide an Admin Dashboard that allows authorized administrators to manage content and visual appearance without modifying application source code.

### 1.2 Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Web application framework |
| React | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and responsive layouts |
| next-intl | Locale routing, messages, and language persistence |
| Git / GitHub | Version control |
| PostgreSQL | Target database |
| Supabase | Target backend, authentication and storage |

Supabase is the implementation target. The public site runs on local content by default. Live development project verification is pending.

### 1.3 Architectural Principles

- Reusable and independent UI components.
- No hardcoded brand colors in reusable components.
- Centralized theme configuration.
- Separation between application logic and website content.
- Responsive design.
- Secure administrator access.
- Validated media uploads.
- Support for future expansion.

## Development Roadmap

| # | Workflow | Git Branch | Status | Merged to develop | Published to main |
|---|---|---|---|---|---|
| 01 | Global Navigation | `feature/global-navigation` | Completed | [x] | [] |
| 02 | Internationalization | `feature/i18n` | Completed | [x] | [] |
| 03 | Global Footer | `feature/global-footer` | Completed | [x] | [] |
| 04 | Homepage | `feature/home` | Completed | [x] | [] |
| 05 | Products | `feature/products` | Completed | [x] | [] |
| 06 | About Us | `feature/about-us` | Completed | [x] | [] |
| 07 | Contact Page | `feature/contact` | Testing | [] | [] |
| 08 | Admin Dashboard | `feature/admin` | Future | [] | [] |

### status system
To be use consistently:
- Planned — Not started.
- Progress — Currently being developed.
- Pending - work's state on hold
- Testing — Implementation completed, awaiting verification.
- Completed — Tested and merged into develop.
- Published — Released through main.
- Blocked — Cannot continue until an issue is resolved.

---

# 2. Development Plan

## Phase 1 — Project Setup and Documentation

|||**Status:** |||
|---|---|---|---|---|
|[0] Next  | [0]ongoing  | [2]complet  | [2]verification  |  [x]done |
|---|---|---|---|---|

Description: Completed — final verification done.


### Objective

Establish the technical foundation of the project.

### Tasks
- [x] Create the empty GitHub repository/project.
- [x] Clone the GitHub repository.
- [x] Create the initial project structure.
- [x] Create and configure the Next.js project.
- [x] Configure TypeScript and Tailwind CSS.
- [x] Add logo and flyer assets.
- [x] Create `architecture.md`.
- [x] Create `requirements.md`.
- [x] Create `dev_steps.md`.
- [x] Document the system architecture using Mermaid.
- [x] Concept of the initial website navigation concept.
- [x] Verify the actual project structure.
- [x] Run TypeScript, lint and production build checks.

### Completion Criteria

- The development server runs successfully.
- The application builds without errors.
- The GitHub repository is synchronized.
- Documentation reflects the current project.

---

## Phase 2 — Responsive Navigation System

|||**Status:** |||
|---|---|---|---|---|
|[0] Next  | [0]ongoing  | [0]complet  | [0]verification  |  [x]done |
|---|---|---|---|---|

Description:  26.10.2026: ongoing
              05.10.2026: Code is completed will be tested.
              05.10.2026: Description: Navigation implementation and design-token integration
                          completed. Final tablet and desktop verification pending.
              05.10.2026: done

### Objective

Implement the approved navigation concept using reusable components.

### Features

#### 2.1 Top Navigation Bar

- Fixed navigation bar.
- Menu button on the left.
- Centered clickable business logo/name.
- Account button on the right.
- Space for future contact and notification icons.
- Responsive behavior.

#### 2.2 Left Navigation Panel

- Sliding panel opening from the left.
- Home navigation.
- Products navigation.
- Gallery navigation.
- About navigation.
- Contact navigation.
- Active-page highlighting.
- Close button and backdrop interaction.

#### 2.3 Right Account Panel

- Sliding panel opening from the right.
- Login and registration entry points.
- Future Profile section.
- Future Orders section.
- Future Favorites section.
- Future Settings section.

#### 2.4 Active Page Indicator

- Displays the current page title.
- Supports the approved frosted-glass visual effect.
- Adjusts position when a sidebar opens.
- Remains responsive.

### Technical Tasks
- [x] Create `theme-default.ts`.
  - [x] Define the default theme configuration.
  - [x] Connect the default theme to the website.
  - [x] Verify that the theme configuration works.
- [x] Create navigation components.
  - [x] Define the neutral default theme.
  - [x] Connect the theme to globals.css.
  - [x] Implement the top navigation bar.
  - [x] Implement the left navigation sidebar.
  - [x] Implement the right account sidebar.
  - [x] Highlight the active page in the left sidebar.

Responsive Navigation — Revised Design

* [x]	Replace the floating navigation concept with a collapsible sidebar layout.
* [x]	Keep the active-page highlighting inside the sidebar.
* [x]	Remove the floating active-page indicator.
* [x]	Display the left sidebar by default on desktop.
* [x]	Allow users to collapse the sidebar using an × button.
* [x]	Allow users to reopen the sidebar using a hamburger button.
* [x]	Automatically resize the main content when the desktop sidebar opens or closes.
* [x]	Use an overlay sidebar on narrow smartphone screens.
* [x]	Preserve the right-side account navigation.
* [x]	Add smooth transitions using centralized theme variables.
* [x]	Test desktop, tablet and smartphone behavior.

AppShell Implementation

* [x] Create the AppShell.tsx component.
* [x] Integrate AppShell into the root layout.
* [x] Move sidebar state management into AppShell.
* [x] Implement persistent collapsible sidebar on desktop.
* [x] Implement automatic content resizing.
* [x] Implement overlay navigation on smartphones.
* [x] Preserve right account navigation.
* [x] Remove the floating active-page indicator.
- [x] Verify responsive behavior on real devices.
- [x] Resolve JavaScript interaction failure through the network IP.
- [x] Refine sidebar and top-bar visual integration.

Design reference: Collapsible dashboard-style navigation with a persistent active-page highlight and adaptive content width.

- [x] Test navigation on desktop, tablet, and mobile.
- [x] Implement sidebar interactions.
- [x] Integrate Next.js routing.
- [x] Implement responsive layouts.
- [x] Connect styling to design tokens.
- [x] Test desktop, tablet and mobile behavior.

### Global Navigation Enhancement — `feature/global-navigation`

- [x] Preserve the top navigation, branding, account button, and shopping cart.
- [x] Keep hamburger open/close separate from sidebar collapse/expand.
- [x] Place a 36 × 36px collapse/expand button immediately above Home.
- [x] Show icons and 14px labels when expanded; icons with accessible names and native desktop tooltips when collapsed.
- [x] Preserve active-page highlighting in both modes.
- [x] Define `sidebarCollapsedWidth: "64px"` centrally and expose it through ThemeProvider.
- [x] Resize desktop/tablet content with the sidebar; retain phone overlay, Escape dismissal, navigation dismissal, and scroll locking.
- [x] Use existing theme colors, radius, and transition durations.
- Desktop (≥1024px) defaults open with icons and labels; tablet (768–1023px) defaults open with icons only. Both resize content, allow collapse/expand, and remain open on navigation or Escape until closed with X.
- Phone (<768px) defaults closed and opens expanded over a shaded page; hide the collapse control.
- Apply these defaults on initial load and when crossing responsive breakpoints; preserve manual choices when resizing within one mode.
- Homepage, catalog, footer, authentication, and internationalization remain outside this enhancement.
- [x] Validate TypeScript, ESLint, and production build (webpack); test Chromium at desktop 1440px, tablet 768px, and mobile 390px. See `dev_steps.md` for checks and the Turbopack environment limitation.

### Completion Criteria

All navigation components work correctly and use configurable styling instead of hardcoded brand colors.

---
## Phase 3 — Shared Utilities

### Internationalization (i18n)

**Branch:** `feature/i18n` — implemented; awaiting review/merge.

- [x] English (`en`, default), French (`fr`), and German (`de`) via `next-intl`.
- [x] Shared routing, locale navigation helpers, validated request configuration, and typed message keys under `src/i18n`.
- [x] Namespaced message files at `application/web/messages/{en,fr,de}.json`, with consistent keys.
- [x] Locale-based public routes: `/{locale}/home`, `/products`, `/abouts`, `/contact`, and the retained cart placeholder.
- [x] Legacy unprefixed routes redirect using the locale cookie, falling back to English. `/` and `/{locale}` lead to the matching homepage. Browser language does not override the English first-visit default.
- [x] A globe/current-language/chevron selector immediately before the reserved account button. Translate language names into the active language, highlight the current choice, support keyboard navigation, and dismiss on Escape or outside click.
- [x] Switching language preserves the current page, query parameters, and hash. Navigation links and refresh retain the locale. `NEXT_LOCALE` stores preference for one year.
- [x] Translate navigation, accessibility labels, hero, categories, buttons, page headings/placeholders, metadata description, and reserved account/cart labels. Keep the brand name unchanged.
- [x] Preserve responsive navigation defaults, width tokens, active links, and 500ms transitions. Account/cart remain disabled; disabled account implementation does not mount or prefetch unfinished routes.
- [x] Preserve public images and framework assets; exclude API and future unprefixed Admin Dashboard routes from locale routing. Future admin pages should provide their own layout/provider rather than depending on the public locale layout.
- [x] Add `npm run check:i18n` to validate matching keys and ICU message syntax.

Validation details, environment limitations, and migration notes are recorded in `docs/dev_steps.md`. Authentication, checkout, payments, backend work, and unrelated page layout changes are excluded.

### Global Footer

**Branch:** `feature/global-footer` — Digital Flyer & Portfolio.

- [x] Reusable `src/components/layout/Footer.tsx`, rendered after page content by the shared public `[locale]/layout.tsx` inside AppShell's resizing content area.
- [x] Compact footer with configurable localized description; repeated logo, business name, and slogan removed by design revision. Business name remains in copyright.
- [x] Four link groups: Explore, Customer Service, Legal, Follow Us.
- [x] Locale-aware Home, Products, About Us, and Contact links. Custom Orders currently leads to Contact for inquiries.
- [x] Imprint and Privacy Policy are non-clickable “Coming soon” labels until approved pages exist. FAQ and Terms remain hidden. No policy content or business contact details added.
- [x] Instagram/TikTok/WhatsApp are rendered only when approved HTTPS URLs are configured; an explanatory message appears when none are configured. No invented accounts or dead links.
- [x] Central configuration in `src/config/footer.ts`; translated content in the `Footer` message namespace for English, French, and German.
- [x] Four columns at ≥1024px, two at 768–1023px, one below 768px. Footer follows page content in normal flow, with wrapping for narrow screens. Category/link gaps and vertical padding reduced by half for a compact layout.
- [x] Existing theme colors and transition durations; existing sidebar behavior and disabled commerce controls preserved.
- [x] TypeScript, ESLint, and translation checks passed. Production build and browser validation details are recorded in `docs/dev_steps.md`.

To activate a future destination, create its public page and set the corresponding non-prefixed `href` in `footerContent.groups`. Set `visible: true` for FAQ/Terms when ready. Supply approved social profile/contact URLs in `footerSocialLinks`. Localized description and labels are edited in `messages/{en,fr,de}.json`; do not add business details without approval.

---
## Phase 4 — Pages Layout and Components
### 4.1 Homepage

| Next | Ongoing | Complete | Verification | Done |
|---|---|---|---|---|
| [ ] | [ ] | [ ] | [x] | [ ] |---|

Description: Implemented; verification pending. Standard production build and WebKit refresh-error assessment remain merge gates. See Step 4.7 in `dev_steps.md`.

#### Objective

Develop the public homepage.

#### Features

- Hero section.
- Featured products.
- Product categories.
- Gallery preview.
- Business introduction.
- Contact section.
- Social media links.
- Footer.

#### Tasks

- [x] Create reusable homepage sections.
- [x] Implement responsive layouts.
- [x] Integrate initial images and logo.
- [x] Add placeholder or initial business content.
- [x] Prepare content for future admin editing.
- [x] Optimize images.
- [ ] Add SEO metadata.
- [x] Test desktop and mobile layouts.

#### Completion Criteria

The homepage is responsive, functional and prepared for administrator-managed content.

---

### 4.2 Products Page

| Next | Ongoing | Complete | Verification | Done |
|---|---|---|---|---|
| [ ] | [ ] | [ ] | [x] | [ ] |

Description: Steps 5.1 and 5.2 implemented; Step 5.3 reviewed on `feature/products`; verification results and environment limitations are recorded in `dev_steps.md`. Not committed or merged.

#### Objective

Develop the public product catalog for the Digital Flyer & Portfolio stage.

#### Features

- Cakes, Cupcakes, and Custom Orders categories.
- Approved photographs, product names, descriptions, and alternative text.
- Working category destinations and optional published product-detail pages.
- No purchasing, checkout, payments, or invented availability.

#### Tasks

- [x] Inspect the existing page, routes, configuration, and translations.
- [x] Confirm approved content and layout before implementation.
- [x] Keep page data separate from presentation for future Admin integration.
- [x] Reuse global navigation, footer, and centralized theme tokens.
- [x] Support English, French, and German with localized links.
- [x] Verify accessibility and layouts at 390px, 768px, 1024px, and 1440px.
- [x] Run TypeScript, ESLint, translation validation, and production build checks; standard build restriction remains below.
- [x] Record implementation and validation in requirements and development notes.

#### Step 5.1 — Products Catalog

- [x] Central catalog records with ID, slug, translated text keys/active-locale overrides, category, photo/alt/crop, featured flag, and display order. Optional price/availability types are reserved and have no configured values or visible commerce UI.
- [x] Reuse the three existing photographed creations and descriptive labels; add four user-authorized, clearly labelled AI presentation concepts to the catalog. Homepage Featured Products continues to select the three real creations from the shared records.
- [x] Server-rendered catalog with heading/introduction, responsive cards, result count, inquiry guidance, and localized Contact CTA.
- [x] URL-driven All Products/category links; support homepage query links and browser history. Unknown, empty, or repeated category values display all products with an explanatory message.
- [x] Derive filter choices from categories represented in supplied records. Support a translated no-match/empty-catalog state and missing-photo placeholders for future supplied data.
- [ ] Pass standard `npm run build` outside the environment's Turbopack CSS worker port restriction. Alternative webpack production build passes.

Validation: 18/18 Chromium/WebKit width-language combinations pass; nine Chromium accessibility scans report no violations. See `dev_steps.md` for scope and limitations.

No purchasing, backend, Admin interface, invented prices, or availability is added. User-added AI sample files in `Image/` are preserved and displayed only as labelled presentation concepts.

#### Step 5.2 — Product Details

- [x] Localized `/[locale]/products/[slug]` pages use the existing central catalog lookup; seven known slugs per language, with existing 404 handling for unknown slugs.
- [x] Catalog and homepage featured-card titles and View Details actions link to the matching localized detail page. No second product data source.
- [x] Product title, category, existing description, main photograph/fallback, labelled AI concepts, localized inquiry button, and category-filtered Back to Products link.
- [x] Optional detailed-description/customization fields render only when supplied. No new facts, flavors, sizes, ingredients, prices, or availability invented.
- [x] Optional additional photographs with accessible main-image selection, translated control labels/position, keyboard activation, and selected-state semantics. Existing records have one photo each; additional-image behavior is validated with temporary fixture data, not published invented photos.
- [x] Shared ProductImage renderer preserves `next/image` optimization/crops. Only the image selector needs a client boundary; page/content remain server-rendered.
- [x] Available-width layout places photos left/information right on wide screens, stacks photos above text on smaller screens, and accommodates sidebar changes.
- [x] Inquiry links to localized `/contact?product=<slug>`; Contact remains its existing placeholder and does not submit orders or process the query yet.
- [ ] Complete standard Turbopack build verification outside the documented environment restriction. Detailed validation results are in `dev_steps.md`.

#### Step 5.3 — Products Final Verification

- [x] Review catalog/detail routes, centralized product data, shared cards/images, gallery, locale helpers, homepage links, theme, and shared navigation/footer.
- [x] Fix gallery counter/selected-state consistency after the selected photo is removed from supplied data.
- [x] Correct detail-image responsive sizes for stacked layouts at small desktop widths with a persistent sidebar.
- [x] Verify catalog filters, URL/history, localized card links, all seven detail destinations, Contact/back links, unknown-slug 404s, empty/missing-image states, and AI labels.
- [x] Verify EN/FR/DE at 390px, 768px, 1024px, and 1440px, including sidebar states, image proportions, readable grids/details, keyboard/focus, reduced motion, and footer flow.
- [x] Validate message parity, TypeScript, ESLint, production webpack build, and browser accessibility checks; see `dev_steps.md` for exact results and local performance limits.
- [ ] Pass the required standard `npm run build` in a normal local terminal or CI. Both normal and elevated attempts remain blocked by Turbopack CSS worker port binding (`EPERM`) in this environment.

Products remains **Testing**, not Completed or merged. Functional/visual verification does not waive the standard-build gate. No commit, merge, or push performed.

#### Completion Criteria

The catalog is responsive, accessible, translated, and configurable. All category links and any published detail links work.

---

### 4.3 About Us Page

| Next | Ongoing | Complete | Verification | Done |
|---|---|---|---|---|
| [ ] | [ ] | [ ] | [x] | [ ] |

Description: Step 6.1 implemented; Step 6.2 final review recorded on `feature/about-us` in `dev_steps.md`. Founder/story and owner-approved values remain explicit content placeholders. Standard production build is environment-limited.

#### Objective

Introduce Stephworld Delights using approved business information.

#### Features

- Business introduction and offering.
- Authentic photographs when available.
- Business story only after approved details are provided.
- Links to Products and Contact.

#### Tasks

- [x] Inspect the existing page, routes, configuration, and translations.
- [x] Confirm existing offering/brand content and implement the requested layout; mark unavailable business facts as placeholders.
- [ ] Supply and approve founder introduction, business background/motivation, founder or bakery photograph, and business values/commitments.
- [x] Keep page data separate from presentation for future Admin integration.
- [x] Reuse global navigation, footer, and centralized theme tokens.
- [x] Support English, French, and German with localized links.
- [x] Verify accessibility and layouts at 390px, 768px, 1024px, and 1440px.
- [x] Run TypeScript, ESLint, translation validation, and production build checks; standard-build restriction remains below.
- [x] Record implementation and validation in requirements and development notes.

#### Step 6.1 — About Us Page

- [x] Preserve localized `/abouts` routing, global navigation/sidebar behavior, footer, and centralized theme tokens.
- [x] Add Brand Introduction, Our Story, Our Creations, Our Values, and Contact CTA sections with alternating wide-screen image/text layouts and narrow-screen stacking.
- [x] Use the real About Preview creation photograph and three authentic catalog cards; do not substitute AI concepts for business or founder photography.
- [x] Typed content in `src/config/about.ts` supports active-locale copy overrides, approved story paragraphs, optional uploaded media, selected creation IDs, and owner-approved value cards.
- [x] Leave missing founder/history/motivation, portrait/premises photo, and values clearly labelled. No invented biography, certification, award, commitment, contact information, or commerce behavior.
- [x] Preserve EN/FR/DE and locale-aware product/detail/Contact links, including homepage About Preview entry.
- [ ] Pass standard `npm run build` outside the known Turbopack CSS worker port restriction; webpack production build passes. See `dev_steps.md` for results.

Validation: 24/24 Chromium/WebKit width-language combinations pass; 12 accessibility scans report no violations. Founder/story/values placeholders remain until approved content is supplied.

#### Step 6.2 — About Us Final Verification

- [x] Review About route/components/content, homepage preview, authentic image sources, locale configuration, theme, navigation, and footer.
- [x] Check section order, homepage entry, Products/Contact/detail links, image decoding/proportions, sidebar states, browser errors, and language persistence in EN/FR/DE.
- [x] Verify 390px, 768px, 1024px, and 1440px, including live resizing, readable text, consistent section padding, image loading/alt text, and footer flow.
- [x] Check semantic headings, keyboard navigation/focus, text contrast, reduced motion, optimized/responsive images, lazy loading, and local layout shifts.
- [x] Run TypeScript, ESLint, translation/dependency checks, webpack production build, and independent browser/content-render checks. No About application defect requiring a source change was found.
- [ ] Pass required standard `npm run build` in a normal terminal or CI. Both normal and elevated attempts remain blocked by the existing Turbopack CSS worker port restriction (`EPERM`).

The workflow remains **Testing**, not Completed or merged. Missing owner-approved business information is reported separately from technical verification and remains clearly labelled. No commit, merge, or push performed.

#### Completion Criteria

The page presents approved business information across all three languages and screen sizes, without inventing biographies, history, qualifications, or achievements.

---

### 4.4 Contact Page

| Next | Ongoing | Complete | Verification | Done |
|---|---|---|---|---|
| [ ] | [ ] | [ ] | [x] | [ ] |

Description: Step 7.1 implemented on `feature/contact`. Step 7.2 final verification is recorded in `docs/dev_steps.md`; the standard production build remains blocked by the environment's Turbopack CSS worker port permission error.

#### Objective

Provide a responsive, multilingual Contact page with configurable channels and a truthful inquiry interface prepared for future backend integration.

#### Features

- Owner-requested masked telephone and location placeholders, without fake links.
- Hide unconfigured email and social channels.
- Required First name / Last name side by side; optional Region / State side by side underneath.
- Required email, inquiry type and message; optional telephone, category and custom-cake event date.
- Product/category context from valid catalog inquiry links; empty selections from plain Contact links.
- Accessible client validation and explicit unavailable-submission messaging.
- EN/FR/DE translations, shared theme, navigation, sidebar and footer.

#### Tasks

- [x] Inspect architecture, product integration, configuration and dependencies.
- [x] Keep content and validation separate from presentation.
- [x] Preserve the requested masked contact details and paired fields.
- [x] Support localized links, labels, placeholders and validation messages.
- [x] Keep Send disabled without an approved submission backend; never claim delivery.
- [x] Verify validation boundaries and invalid/unconfigured contact-method handling.
- [x] Run TypeScript, ESLint and translation checks.
- [x] Verify EN/FR/DE at 390/768/1024/1440px in Chromium and WebKit (24/24 passed); 12 Chromium accessibility scans had zero violations.
- [x] Verify validation, inquiry contexts, localized navigation, keyboard access, disabled submission and sidebar layouts; record results in development notes.
- [ ] Obtain a successful standard `npm run build` in a normal terminal or CI.
- [ ] Mark the workflow done after required verification gates pass.

#### Completion Criteria

The Contact interface passes functional, responsive, accessibility and build verification. Submission remains explicitly unavailable until an approved service, server-side validation, abuse protection and appropriate privacy information exist. Approved contact channels must be supplied before customers can actually contact the business through this page. No invented contact information or automatic order acceptance is implied.

---

### 4.5 Additional Public Pages — Reserved

Description: Planned. Use the same Status, Objective, Features, Tasks, and Completion Criteria template when each page is approved.

- Imprint — requires approved business/legal details.
- Privacy Policy — requires approved content reflecting the actual services used.
- FAQ — requires approved questions and answers.
- Dedicated Creations/Gallery page — optional future destination.
- Terms & Conditions — future scope with approved content.

Do not publish placeholder legal text or enable links to pages that do not exist. Authentication, cart, checkout, and Admin pages remain separately scoped.

---

## Phase 5 — Centralized Theme and Content System

|||**Status:** |||
|---|---|---|---|---|
|[x] Next  | [ ]ongoing  | [ ]complet  | [ ]verification  |  [ ]done |
|---|---|---|---|---|

Description: Planned

### Objective

Separate visual design and website content from reusable components.

### Theme Configuration

The theme system must support:

- Primary and secondary colors.
- Background and text colors.
- Typography.
- Font sizes.
- Spacing.
- Border radius.
- Shadows.
- Transparency.
- Blur effects.
- Animations.

### Content Configuration

The content system must support:

- Page titles.
- Descriptions.
- Business slogans.
- Images.
- Navigation labels.
- Contact information.
- Social media links.
- Product information.

### Tasks

- [ ] Define theme types.
- [ ] Create centralized design tokens.
- [ ] Connect design tokens to CSS variables.
- [ ] Define structured content models.
- [ ] Implement content retrieval.
- [ ] Provide default content and theme settings.
- [ ] Plan persistent configuration storage.

### Completion Criteria

Website content and visual settings can be changed without modifying reusable component code.

**Implementation Note:** Basic design tokens should be introduced during Phase 2 to avoid unnecessary refactoring.

---

## Phase 6 — Admin Authentication and Dashboard

|||**Status:** |||
|---|---|---|---|---|
|[x] Next  | [ ]ongoing  | [ ]complet  | [ ]verification  |  [ ]done |
|---|---|---|---|---|

Description: Planned

### Objective

Create a secure administration interface.

### Features

- Administrator login.
- Administrator logout.
- Protected admin routes.
- Dashboard navigation.
- Role-based permissions.
- Account settings.

### Dashboard Sections

- Content Editor.
- Media Library.
- Design Studio.
- Product Management.
- Business Settings.

### Tasks

- [ ] Select authentication provider.
- [ ] Implement administrator login.
- [ ] Protect administrative routes.
- [ ] Enforce permissions server-side.
- [ ] Create Admin Dashboard layout.
- [ ] Implement dashboard navigation.
- [ ] Add error handling.

### Completion Criteria

Only authorized administrators can access and modify administrative resources.

---

## Phase 7 — Media Library and Content Editor

|||**Status:** |||
|---|---|---|---|---|
|[x] Next  | [ ]ongoing  | [ ]complet  | [ ]verification  |  [ ]done |
|---|---|---|---|---|

Description: Planned

### Objective

Allow administrators to manage images, logos, icons and text without editing code.

### Media Library Features

- Upload images.
- Replace images.
- Delete unused images.
- Browse uploaded media.
- Assign images to website sections.
- Upload business logos.
- Replace compatible icons.
- Display file information.

### Proposed Supported Formats

| Media Type | Formats |
|---|---|
| Images | JPEG, PNG, WebP |
| Logos | PNG, WebP, validated SVG |
| Icons | PNG, WebP, validated SVG |
| Additional Images | AVIF, if supported |

All uploaded files must be validated for format, size and security.

### Content Editor Features

- Edit page headings.
- Edit descriptions.
- Edit business information.
- Edit contact information.
- Update social media links.
- Assign media to content.
- Save drafts.
- Publish content.

### Tasks

- [ ] Configure persistent media storage.
- [ ] Implement secure uploads.
- [ ] Create Media Library interface.
- [ ] Implement file validation.
- [ ] Create text-editing controls.
- [ ] Connect content to persistent storage.
- [ ] Implement draft and publish workflow.
- [ ] Test media and content management.

### Completion Criteria

Administrators can change and publish website text and images without modifying application source code.

---

## Phase 8 — Admin Design Studio

|||**Status:** |||
|---|---|---|---|---|
|[x] Next  | [ ]ongoing  | [ ]complet  | [ ]verification  |  [ ]done |
|---|---|---|---|---|

Description: Planned

### Objective

Provide a visual interface for managing website appearance.

### Theme Management

Administrators must be able to:

- Change website colors.
- Change typography.
- Adjust spacing.
- Modify border radius.
- Configure shadows.
- Configure blur and transparency.
- Adjust supported animations.
- Save theme configurations.

### Live Preview

- Preview changes before publishing.
- Preview desktop layouts.
- Preview tablet layouts.
- Preview mobile layouts.
- Compare draft and published settings.

### Publishing

- Save design drafts.
- Publish approved changes.
- Restore default settings.
- Support version history and rollback.

### Tasks

- [ ] Build theme-editing controls.
- [ ] Connect controls to design tokens.
- [ ] Implement responsive live preview.
- [ ] Store theme configurations.
- [ ] Implement publishing workflow.
- [ ] Add version history.
- [ ] Test visual consistency.

### Completion Criteria

Administrators can configure and publish the website's appearance without editing CSS or TypeScript.

---

## Phase 9 — Product Management

**Step 9.1** — Implemented locally. Live integration pending.

- Serve Home, Products, product details, About and Contact from one server-side published catalog.
- Preserve existing slugs and EN/FR/DE content. Use English when a translation row is missing.
- Support ordered photographs, videos and short clips with posters, duration and optional sound.
- Use draft, published and archived states. Restrict changes to active administrators.
- Derive filters, labels, inquiry options and validation from published categories.
- Make publications visible on the next server request without rebuilding in Supabase mode.
- Keep the scope to a digital flyer and catalog. See [the implementation sequence](dev_steps.md#step-91--admin-foundation-and-content-architecture).

### Phase 9.2 acceptance criteria

- Preserve explicit static mode and allow the isolated development catalog on develop, including Vercel Production for stephworld.ndeluma.com.
- Match the development project reference and origin. Reserve independent infrastructure and credentials for the official site.
- Verify migrations, anonymous read restrictions, administrator permissions, publication and archival against the approved development project.
- Verify the original catalog in all three languages, six shared photographs, gallery crops, private drafts and published video delivery. Keep privileged keys outside the application.
- Require live integration evidence before Phase 9.3. See [the integration checklist](dev_steps.md#phase-92-integration-checklist).

### Phase 9.3 acceptance criteria

- Keep the EN, FR and DE catalog anonymous. Support invite-only administrator login, logout, invitation acceptance and recovery using the existing theme.
- Allow only verified, active owner and admin profiles with a current Supabase session. Restrict provisioning, role changes and reactivation to trusted operators. Recheck access for each protected page, server action and API request.
- Keep access tokens in short-lived HTTP-only cookies. Deny expired sessions, replay after logout, unauthorized writes and self-promotion. Never expose a privileged key to the application.
- Provide a minimal landing page with role, logout and return to the catalog. Keep public account and cart controls disabled.
- Test local and Vercel-compatible builds, public regressions and Auth behavior. Require successful email delivery and a hosted smoke test before onboarding. See [the Auth runbook](admin-authentication.md).

### Phase 9.4 acceptance criteria

- Isolate storefront navigation and footer from Admin. Preserve localized public routes, catalog access and the existing authentication and RLS policies.
- Provide a protected, responsive dashboard showing published catalog counts and featured product links. Display the confirmed email, role and access status on Account. Keep logout available on every protected page.
- Support Dashboard, Media Library, Categories, Products, Gallery, Business Settings and Account. Mark the five management modules as planned and expose no editing tools.
- Support English, French and German, shared theme variables, keyboard operation, visible focus, accessible current-page labels, responsive navigation and a skip link.
- Validate development Production on develop separately from branch Preview settings. Reserve independent infrastructure for future official production.

### Phase 9.5 acceptance criteria

- Protect the Media Library and API with the active administrator session. Preserve anonymous public reads, existing Storage policies and private originals.
- Provide responsive EN, FR and DE file selection, multiple uploads, drag-and-drop, transfer progress, cancellation, retry and localized errors.
- Validate JPEG, PNG, WebP, MP4 and WebM, support configurable size limits, extract dimensions, video duration and audio metadata, and generate thumbnails and posters.
- Support multilingual titles, descriptions, alternative text and WebVTT captions. Provide search, folders, filters, sorting, previews and playback.
- Manage draft, published and archived media, check dependencies, require deletion confirmation and retry incomplete Storage removals. See the [Media Library guide](media-library.md).

### Phase 9.6 and later

Use published media when implementing category and product editing. Defer gallery management and business settings to subsequent roadmap steps. E-commerce remains out of scope.

### Objective

Create a manageable product catalog.

### Product Information

Each product may contain:

- Product name.
- Product category.
- Description.
- Product photographs and video clips.
- Display order.
- Publication status.

### Initial Product Categories

Cakes, Cupcakes and Custom Orders are seed data. Administrators must be able to add categories without editing application code.

### Tasks

- [ ] Define product data models.
- [ ] Define category data models.
- [ ] Create product management interface.
- [ ] Implement product creation.
- [ ] Implement product editing and deletion.
- [ ] Connect products to the Media Library.
- [ ] Implement product publishing.
- [ ] Create public product pages.
- [ ] Add filtering and responsive product cards.
- [ ] Test catalog management.

### Completion Criteria

Administrators can manage products and visitors can browse the published catalog.

**Future Features:** Online ordering, shopping carts, payments and order tracking require separate requirements.

---

## Phase 10 — Testing, Security and Deployment

|||**Status:** |||
|---|---|---|---|---|
|[x] Next  | [ ]ongoing  | [ ]complet  | [ ]verification  |  [ ]done |
|---|---|---|---|---|

Description: Planned

### Objective

Prepare the website for production.

### Functional Testing

- Navigation.
- Responsive layouts.
- Authentication.
- Administrator permissions.
- Media uploads.
- Content editing.
- Theme editing.
- Product management.
- Publishing workflows.

### Security and Quality

- Accessibility.
- Keyboard navigation.
- Input validation.
- File upload security.
- Server-side authorization.
- Performance optimization.
- SEO.
- Error handling.
- Environment variable security.

### Deployment Tasks

- [ ] Select hosting provider.
- [ ] Configure production environment.
- [ ] Configure database and storage.
- [ ] Connect domain.
- [ ] Configure HTTPS.
- [ ] Establish backup procedures.
- [ ] Configure error monitoring.
- [ ] Deploy website.
- [ ] Verify production functionality.

### Completion Criteria

The website is secure, responsive, functional and publicly accessible.

---

# 3. Development Workflow

Every development task follows this process:

1. **Plan:** Define requirements and expected behavior.
2. **Design:** Determine components and dependencies.
3. **Implement:** Develop the feature.
4. **Test:** Verify functionality.
5. **Review:** Check code quality and architecture.
6. **Commit:** Save changes in Git.
7. **Document:** Update `dev_steps.md`.

A phase is considered complete only after its completion criteria have been verified.

---

# 4. Development Progress

| Phase | Development Area | Status |
|---|---|---|
| 1 | Project Setup and Documentation | Completed — verification pending |
| 2 | Responsive Navigation System | Next |
| 3 | Shared Utilities | Internationalization and footer: Testing |
| 4 | Pages Layout and Components | Homepage, Products, and About Us: Testing; other pages: Planned |
| 5 | Centralized Theme and Content System | Planned |
| 6 | Admin Authentication and Dashboard | Planned |
| 7 | Media Library and Content Editor | Planned |
| 8 | Admin Design Studio | Planned |
| 9 | Product Management | Foundation implemented locally |
| 10 | Testing, Security and Deployment | Planned |

---

# 5. Future Development

## Potential future features:

* [ ] Customer accounts.
* [ ] Favorites and wishlists.
* [ ] Shopping cart.
* [ ] Online ordering.
* [ ] Online payments.
* [ ] Order tracking.
* [ ] Customer notifications.
* [x] Multilingual existing public interface (English, French, German); future CMS-managed translations remain separate work.
* [ ] Mobile application.
* [ ] Advanced analytics.

## Navigation — Future Design Refinements

* [ ]	Make the active-page indicator appear physically attached to the top navigation bar, like a hanging tab.
* [ ]	Create seamless, rounded transitions between the top navigation bar and the active-page indicator.
* [ ]	Create seamless transitions between the top navigation bar and both sidebars.
* [ ]	Improve the active-page indicator’s positioning when either sidebar opens.
* [ ]	Add smooth animations using the centralized theme transition settings.
* [ ]	Verify the final appearance on desktop, tablet, and mobile.

Current status: Basic navigation functionality is implemented. Final visual refinements are postponed until the navigation design-polishing stage.
These features require separate requirements before implementation.


### Account and cart temporarily disabled

The top navigation retains visible, disabled account and cart buttons while these features are unfinished. Native disabled buttons prevent mouse and keyboard activation; the cart has no active link and the account sidebar cannot open. Existing account sidebar, handlers, cart page, and enabled cart link are retained. Reactivate independently by setting `accountEnabled` or `cartEnabled` to `true` in `application/web/src/config/features.ts`. This controls navigation availability only; it is not route authorization.
