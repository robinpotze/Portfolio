# Component Documentation

> Canonical reference for every rendered component in the portfolio codebase.
> Updated 2026-05-05 against actual source.

---

## Table of Contents

- [Project Structure](#project-structure)
- [1 — App Shell & Providers](#1--app-shell--providers)
- [2 — Route Components](#2--route-components)
- [3 — About Route Subcomponents](#3--about-route-subcomponents)
- [4 — Entry Page Bodies](#4--entry-page-bodies)
- [5 — Reusable DOM Components](#5--reusable-dom-components)
    - [5.1 — Navigation](#51--navigation)
    - [5.2 — UI](#52--ui)
    - [5.3 — Sections](#53--sections)
- [6 — Canvas & Scene Components](#6--canvas--scene-components)
    - [6.0 — Canvas Architecture](#60--canvas-architecture)
    - [6.1 — Home Scene](#61--home-scene)
    - [6.2 — Work Scene](#62--work-scene)
    - [6.3 — Shared Scene Nodes](#63--shared-scene-nodes)
- [7 — Custom JSX Render Primitives](#7--custom-jsx-render-primitives)
- [8 — Cross-Cutting Dependency Index](#8--cross-cutting-dependency-index)

---

## Project Structure

```
src/components/
├── ErrorBoundary.jsx          # Class-based error boundary (root)
├── navigation/                # App-level navigation & transitions
│   ├── CurtainTransition/     #   Page transition curtain effect
│   ├── LoadingScreen/         #   Asset-loading experience
│   └── NavigationMenu/        #   Global menu (button, panel, links, socials, layers)
├── sections/                  # Case-study content blocks (CaseIntro, FeatureSplit, WorkHeader, etc.)
└── ui/                        # Generic UI components (decorations, effects, indicators)
    ├── DashLine/
    ├── GradualBlur/
    ├── GridOverlay/
    ├── NineSliceBorder/
    ├── PageTitle/
    ├── PixelCard/
    ├── RadialText/            #   CRCL/ and TXT/ subfolders
    ├── RandomText/
    ├── ScrollDown/
    ├── ScrollReveal/
    ├── StatusMessage/
    └── TypewriterText/
```

---

## 1 — App Shell & Providers

### `App`

> **`src/app/App.jsx`** — Root shell

Composes the entire runtime tree. Initializes the sorted project list from generated entry-page data via `sortItems`, then wraps the route outlet with nested providers and persistent navigation.

- Owns the `items` state that powers the work carousel and project detail routes.
- Renders `NavigationMenu` outside the outlet so it persists across routes.
- Provider nesting order: `QualityProvider` → `WorkContext.Provider` → `PageTransitionProvider`.

| Hooks                   | Context Provided                                                    | Config | Children                                    |
| ----------------------- | ------------------------------------------------------------------- | ------ | ------------------------------------------- |
| `useState`, `useEffect` | `QualityProvider`, `WorkContext.Provider`, `PageTransitionProvider` | —      | `NavigationMenu`, `ErrorBoundary`, `Outlet` |

---

### `QualityProvider`

> **`src/app/QualityContext.jsx`** — Rendering-quality state provider

Manages the global rendering-quality tier (`'low'` / `'medium'` / `'high'`). Seeds initial state from `getInitialQuality()` (GPU detection). Exposes `quality` and `setQuality` via context.

- `setQuality` only updates state when the new value differs from current (avoids pointless rerenders).
- No debouncing or timer logic — the adaptive quality hook handles rate-limiting externally.

| Hooks                     | Context Provided | Config | Children |
| ------------------------- | ---------------- | ------ | -------- |
| `useState`, `useCallback` | `QualityContext` | —      | —        |

---

### `WorkContext`

> **`src/app/WorkContext.jsx`** — Work items context

Simple context that holds the sorted project items array. Exposes `useWorkItems()` hook for consumers.

| Hooks                         | Context Provided |
| ----------------------------- | ---------------- |
| `createContext`, `useContext` | `WorkContext`    |

---

## 2 — Route Components

### `Home`

> **`src/routes/Home/Home.jsx`** — Landing page

Hero copy and decorative overlays for `/`. Rendered as the `HomeWorkLayout` outlet; the 3D scene, loading sequence, scrolling and GLB preloading belong to the layout (see `HomeWorkLayout`, `HomeWorkCanvas`).

- Reads `showContent` from the layout's outlet context to fade the overlay in after loading.
- The layout fades the overlay out over the end of the home segment (`--home-out`).

| Hooks              | Context                 | Config                        | Children                                   |
| ------------------ | ----------------------- | ----------------------------- | ------------------------------------------ |
| `useOutletContext` | `HomeWorkLayout` outlet | `EASING`, `REVEAL`, `STAGGER` | `ScrollDown`, `RadialGrid`, `RedoAnimText` |

---

### `HomeWorkLayout`

> **`src/routes/HomeWork/HomeWorkLayout.jsx`** — Layout route for `/` and `/work`

Owns the single scroll timeline for Home and Work. Runs Lenis on a scroller with a synthetic-height spacer, splits the scroll position into `home`, `morph` and `carousel` segments (`homeWork.js`), and writes them to `segmentsRef` for the canvas. Mounts the loading screen, the Home/Work outlet and the lazily loaded `HomeWorkCanvas`.

- Keeps the URL in sync with the segment: `/` until the carousel is entered, `/work` inside it (`decideUrl`); direct loads of either path seek to the matching scroll position (`scrollForPath`).
- Snaps to the nearest card once scrolling settles inside the carousel; wheel/touch input interrupts a programmatic seek.
- Skips the loading screen when arriving via internal navigation (`location.state.fromNavigation`).
- Preloads `Logo.glb` and `Wall.glb` on mount.
- A "VIEW WORK" link in the Home overlay seeks to the carousel, so the morph plays.

| Hooks                                                                                                        | Context                                 | Config                                    | Children                                                     |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------- | ----------------------------------------- | ------------------------------------------------------------ |
| `useState`, `useRef`, `useEffect`, `useLayoutEffect`, `useCallback`, `useNavigate`, `useLocation`, `useGLTF` | **`useWorkItems`**, `usePageTransition` | `HOME_WORK`, `TIMEOUT`, `CAROUSEL_CONFIG` | `LoadingScreen`, `Outlet`, `HomeWorkCanvas`, `ErrorBoundary` |

---

### `Work`

> **`src/routes/Work/Work.jsx`** — Work overlay

DOM overlay for `/work`; the carousel itself is rendered by the shared `HomeWorkCanvas`. Shows a "Swipe to browse" hint on touch devices.

| Hooks      | Context | Config | Children |
| ---------- | ------- | ------ | -------- |
| `useState` | —       | —      | —        |

---

### `About`

> **`src/routes/About/About.jsx`** — Ticket register

Four résumé tickets (`ABOUT_SECTIONS`) in a grid; opening one widens it and compacts the others.

- Local `open` state holds the key of the open ticket, or `null`.
- Intro text comes from `ABOUT_INTRO`; its `bio` also opens the CV.
- The footer holds `CvDownload`, email, LinkedIn and the link to Contact.

| Hooks      | Context             | Config                                 | Children                                        |
| ---------- | ------------------- | -------------------------------------- | ----------------------------------------------- |
| `useState` | `usePageTransition` | `EASING`, `REVEAL`, `SITE`, `LINKEDIN` | `Ticket`, `CvDownload`, `MorseBar`, `PageTitle` |

---

### `Contact`

> **`src/routes/Contact/Contact.jsx`** — Terminal-style contact flow

Staged terminal-interface flow through `message`, `intercept`, and `complete` phases. Combines inputs, glitch effects, status messaging, and typewriter-driven diagnostic text.

- Phase config object maps each phase to its title, styling, and status message.
- Uses SVG `feTurbulence` displacement filter for glitch sequence.
- First phase collects name + message; second asks for email; final confirms relay.

| Hooks                               | Context | Config                                   | Children                                                                      |
| ----------------------------------- | ------- | ---------------------------------------- | ----------------------------------------------------------------------------- |
| `useState`, `useCallback`, `useRef` | —       | `EASING`, `REVEAL`, `STAGGER`, `TIMEOUT` | `StatusMessage`, `TypewriterText`, `ErrorBoundary`, `PixelCard`, `RadGridTxt` |

---

### `Entry`

> **`src/routes/Entry/Entry.jsx`** — Dynamic project detail wrapper

Reads the `:title` route param, normalizes via `normalizeKey()`, looks up the matching generated page entry, and renders a common hero plus project-specific content.

- Enables Lenis smooth scrolling for long-form reading.
- Renders `NotFound` when the normalized key doesn't resolve.
- Shared structure: `ProjectHero` → synopsis block → `DashLine` → `ScrollReveal` → page body → `CaseFooter` → `GradualBlur`.
- The page root is keyed by project, and scroll resets to the top when the project changes ("Next project" reuses this route).

| Hooks                                          | Context | Config  | Children                                                                           |
| ---------------------------------------------- | ------- | ------- | ---------------------------------------------------------------------------------- |
| `useParams`, `useEffect`, **`useLenisScroll`** | —       | `LENIS` | `ProjectHero`, `ScrollReveal`, `DashLine`, `CaseFooter`, `GradualBlur`, `NotFound` |

---

### `NotFound`

> **`src/routes/NotFound/NotFound.jsx`** — 404 page

Catch-all route (`path: '*'`) and the fallback `Entry` renders for unknown project keys. Shows a status message plus Home and Work links that navigate through the curtain transition while keeping real `href`s.

- `message` prop overrides the default copy (Entry passes a project-specific message).

| Hooks                   | Context | Config | Children    |
| ----------------------- | ------- | ------ | ----------- |
| **`usePageTransition`** | —       | —      | `PageTitle` |

---

## 3 — About Route Subcomponents

Small isolated tree used exclusively inside the About page.

| Component         | File                                          | Description                                                                                                                      | Hooks      | Config             | Children    |
| ----------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------ | ----------- |
| **`ExpSection`**  | `src/routes/About/components/ExpSection.jsx`  | Experience timeline. Maps items into company, role, date, details.                                                               | —          | `EASING`, `REVEAL` | `AboutItem` |
| **`EduSection`**  | `src/routes/About/components/EduSection.jsx`  | Education list. Formats school, course, date.                                                                                    | —          | `EASING`, `REVEAL` | —           |
| **`ListSection`** | `src/routes/About/components/ListSection.jsx` | Generic list for skills and software tabs.                                                                                       | —          | —                  | `AboutItem` |
| **`AboutItem`**   | `src/routes/About/components/AboutItem.jsx`   | Single line with optional icon and metadata. Handles SVG components and image sources.                                           | —          | `EASING`, `REVEAL` | —           |
| **`CvDownload`**  | `src/routes/About/components/CvDownload.jsx`  | "Download CV" button. Lazy-loads `cv/CvDocument.jsx` on hover/focus, builds the PDF on click and downloads `Robin-Potze-CV.pdf`. | `useState` | —                  | —           |

#### CV (`src/routes/About/cv/`)

The CV is generated in the browser with `@react-pdf/renderer`, so it never goes out of date:

- **`cvContent.js`** — `getCvContent()` gathers everything from existing data: `SITE` and `SOCIALS` (header and links), `ABOUT_INTRO.bio` (profile), `ABOUT_DATA` (experience, skills, education), and every project's data file (selected work uses `title`, `subtitle`, `year` and `summary`; tools are the About software list plus each project's `software`).
- **`CvDocument.jsx`** — A4 layout (Orbitron and Kode Mono from `public/assets/fonts`, Helvetica body). Page 1 is a standard CV; page 2 lists the work, newest first, with links to each case. `renderCvBlob()` returns the PDF.
- The renderer is about 440 kB gzipped and only loads when someone hovers, focuses or clicks the button.

---

## 4 — Entry Page Bodies

All are **composition-only** — they sequence shared section blocks into case-study narratives. None owns interactive state.

> **Hooks:** none | **Context:** none | **Config:** none

| Component     | File                                         | Project                                        | Shared Blocks Used                                                                                                                                         |
| ------------- | -------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`Cjib`**    | `src/routes/Entry/pages/Cjib/Cjib.jsx`       | CJIB — motion design and seizure-management UX | `CaseIntro`, `WorkHeader`, `StatementBlock`, `FullImage`, `FeatureSplit`, `ComparisonBlock`, `HeroStatement`, `EvidenceRow`, `ScrollReveal`                |
| **`Ld58`**    | `src/routes/Entry/pages/Ld58/Ld58.jsx`       | Ludum Dare 58 — 3D art and branding in 72h     | `CaseIntro`, `WorkHeader`, `StatementBlock`, `FullImage`, `FeatureSplit`, `DoubleImage`, `HeroStatement`, `EvidenceRow`, `ScrollReveal`                    |
| **`LsdJam`**  | `src/routes/Entry/pages/LsdJam/LsdJam.jsx`   | LSD Jam — level art and environment design     | `CaseIntro`, `WorkHeader`, `StatementBlock`, `FullImage`, `FeatureSplit`, `DoubleImage`, `ComparisonBlock`, `HeroStatement`, `EvidenceRow`, `ScrollReveal` |
| **`Pmot`**    | `src/routes/Entry/pages/Pmot/Pmot.jsx`       | PMOT — retail webstore redesign                | `CaseIntro`, `WorkHeader`, `StatementBlock`, `FullImage`, `FeatureSplit`, `DoubleImage`, `ComparisonBlock`, `HeroStatement`, `EvidenceRow`, `ScrollReveal` |
| **`SqlGame`** | `src/routes/Entry/pages/SqlGame/SqlGame.jsx` | SQL Game — educational SQL game                | `CaseIntro`, `WorkHeader`, `StatementBlock`, `FullImage`, `FeatureSplit`, `DoubleImage`, `ComparisonBlock`, `HeroStatement`, `EvidenceRow`, `ScrollReveal` |
| **`SsgNL`**   | `src/routes/Entry/pages/SsgNL/SsgNL.jsx`     | Sopra Steria — internal products               | `CaseIntro`, `WorkHeader`, `StatementBlock`, `FullImage`, `FeatureSplit`, `DoubleImage`, `ComparisonBlock`, `HeroStatement`, `EvidenceRow`, `ScrollReveal` |

---

## 5 — Reusable DOM Components

### 5.1 — Navigation

> **`src/components/navigation/`**

#### `CurtainTransition`

> **`src/components/navigation/CurtainTransition/CurtainTransition.jsx`**

Page-transition curtain that visually covers one route before revealing the next. Renders three staggered color layers moving along a direction axis, firing lifecycle callbacks on completion.

- Supports `up`, `down`, `left`, `right` directions.
- Determines cover vs. reveal by comparing `isOpen` to previous render.
- Displays destination page label on the final layer.
- Visual half of the `usePageTransition` system.

| Hooks                 | Config              | Children |
| --------------------- | ------------------- | -------- |
| `useRef`, `useEffect` | `EASING`, `TIMEOUT` | —        |

---

#### `LoadingScreen`

> **`src/components/navigation/LoadingScreen/LoadingScreen.jsx`**

Custom animated loading experience. Watches Three.js asset progress via `useProgress`, renders a block-based canvas logo pixelation, cycles cryptic messages with glitch-text decoding. Only exits after both loading and minimum display time are satisfied.

- Internal `BlockLogo` helper samples SVG into a block field.
- Radial pulse wave through blocks; occasional scanline glitches.
- Shows `SITE.NAME` and `SITE.ROLE_LINE` under the logo; they fade out with the progress text.
- Props: `onComplete`, `minDisplayTime`, `logoSrc`.

| Hooks                                                           | Config              | Children             |
| --------------------------------------------------------------- | ------------------- | -------------------- |
| `useState`, `useRef`, `useEffect`, `useCallback`, `useProgress` | `REVEAL`, `TIMEOUT` | Internal `BlockLogo` |

---

#### `NavigationMenu`

> **`src/components/navigation/NavigationMenu/NavigationMenu.jsx`**

Persistent global menu controller. Owns open/closed state, runs RGB glitch on label text, closes on Escape, and delegates visuals to child components.

- Uses `busy` ref to prevent rapid toggle spam.
- Wraps route changes in a close delay so menu animates out before curtain starts.

| Hooks                                                                | Context                 | Config              | Children                                          |
| -------------------------------------------------------------------- | ----------------------- | ------------------- | ------------------------------------------------- |
| `useState`, `useRef`, `useLayoutEffect`, `useCallback`, FM `animate` | **`usePageTransition`** | `REVEAL`, `TIMEOUT` | `MenuBackgroundLayers`, `MenuButton`, `MenuPanel` |

**Menu subcomponents** (all in `src/components/navigation/NavigationMenu/`):

| Component              | Description                                                                 | Config                        |
| ---------------------- | --------------------------------------------------------------------------- | ----------------------------- |
| `MenuButton`           | Toggle button with icon swap and glitch text. ARIA toggle attributes.       | `EASING`, `REVEAL`            |
| `MenuPanel`            | Sliding panel for links/socials. `inert` + `aria-hidden` when closed.       | `EASING`, `REVEAL`            |
| `MenuLinks`            | Fixed nav list (Home, Work, About, Contact). Staggered reveal.              | `EASING`, `REVEAL`, `STAGGER` |
| `MenuSocials`          | External links (Artstation, GitHub, LinkedIn). `rel="noopener noreferrer"`. | `REVEAL`                      |
| `MenuBackgroundLayers` | Two animated color slabs. Decorative, `aria-hidden`.                        | `EASING`, `REVEAL`, `STAGGER` |

> All menu subcomponents are pure presentational — no hooks, no context.

---

### 5.2 — UI

> **`src/components/ui/`**

#### `DashLine`

> **`src/components/ui/DashLine/DashLine.jsx`**

SVG dashed divider. Measures container with resize handling and animates `stroke-dashoffset`. Supports horizontal/vertical via `direction` prop.

| Hooks                             | Config |
| --------------------------------- | ------ |
| `useRef`, `useState`, `useEffect` | —      |

---

#### `GradualBlur`

> **`src/components/ui/GradualBlur/GradualBlur.jsx`**

Directional progressive blur using stacked `backdrop-filter: blur()` layers. `React.memo`-wrapped.

- Props: `position` (top/bottom/left/right), `strength`, `divCount`, `curve`, `exponential`, `opacity`.

| Hooks             | Config |
| ----------------- | ------ |
| `useMemo`, `memo` | —      |

---

#### `GridOverlay`

> **`src/components/ui/GridOverlay/GridOverlay.jsx`**

Responsive decorative grid. Computes cell grid from container bounds, randomly activates cells as striped/blurred accents, overlays crosshair icons with spring-smoothed mouse parallax.

- Recalculates via `ResizeObserver`.
- Stable random pattern until grid dimensions change.
- Many sizing/styling props: cell density, stripe intensity, blur, icon size, parallax strength.

| Hooks                                                                                         | Config                                         |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `useRef`, `useState`, `useEffect`, `useMemo`, `useCallback`, FM `useMotionValue`, `useSpring` | `EASING`, `REVEAL`, `SPRING_CONFIG`, `STAGGER` |

---

#### `NineSliceBorder`

> **`src/components/ui/NineSliceBorder/NineSliceBorder.jsx`**

Screen-space border overlay driven by Framer Motion values (`x`, `y`, `w`, `h`). Used by `HomeWorkCanvas` to frame the currently centered 3D card after projection.

| Hooks             | Config |
| ----------------- | ------ |
| FM `useTransform` | —      |

---

#### `PixelCard`

> **`src/components/ui/PixelCard/PixelCard.jsx`**

Canvas-based pixel shimmer overlay. Runs a pixel simulation with configurable color, speed, and delay. Respects `prefers-reduced-motion`.

| Hooks                                | Config |
| ------------------------------------ | ------ |
| `useRef`, `useEffect`, `useCallback` | —      |

---

#### `RadialText` System

> **`src/components/ui/RadialText/`**

Family of small decorative components:

| Component       | File                     | Description                                              | Hooks                 |
| --------------- | ------------------------ | -------------------------------------------------------- | --------------------- |
| `RadialGrid`    | `RadialGrid.jsx`         | Dispatcher — selects circle or text grid via `type` prop | —                     |
| `RAD_CRCL`      | `CRCL/RAD_CRCL.jsx`      | SVG ring with animated progress arc                      | —                     |
| `RAD_GRID_CRCL` | `CRCL/RAD_GRID_CRCL.jsx` | 3×3 circle grid with randomized values                   | `useRandomNumber`     |
| `RAD_TXT`       | `TXT/RAD_TXT.jsx`        | Animated zero-padded numeric counter                     | `useRef`, `useEffect` |
| `RAD_GRID_TXT`  | `TXT/RAD_GRID_TXT.jsx`   | 3×3 numeric counter grid                                 | `useRandomNumber`     |

---

#### `RedoAnimText`

> **`src/components/ui/RandomText/RedoAnimText.jsx`**

Cycles through fixed phrases with character-count animation using MotionValue counter. Infinite loop through predefined set.

| Hooks                                                       | Config |
| ----------------------------------------------------------- | ------ |
| `useEffect`, FM `useMotionValue`, `useTransform`, `animate` | —      |

---

#### `ScrollDown`

> **`src/components/ui/ScrollDown/ScrollDown.jsx`**

Animated scroll indicator with staggered vertical lines and infinite opacity pulse. Pure Framer Motion variants.

| Hooks | Config |
| ----- | ------ |
| —     | —      |

---

#### `ScrollReveal`

> **`src/components/ui/ScrollReveal/ScrollReveal.jsx`**

Viewport-triggered reveal wrapper. Uses Framer Motion `useInView` with custom `rootMargin` for Lenis compatibility. Animates from low-opacity/shifted to resting position.

| Hooks                            | Config   |
| -------------------------------- | -------- |
| `useRef`, `useMemo`, `useInView` | `REVEAL` |

---

#### `StatusMessage`

> **`src/components/ui/StatusMessage/StatusMessage.jsx`**

Animated status panel (success/warning/error). Selects icons and decals based on status type. Uses `AnimatePresence` for mount/unmount animation.

| Hooks | Config                        |
| ----- | ----------------------------- |
| —     | `EASING`, `REVEAL`, `STAGGER` |

---

#### `TypewriterText`

> **`src/components/ui/TypewriterText/TypewriterText.jsx`**

Multi-line typewriter effect. Renders text lines character-by-character with row stagger. Tracks current row and character index in state.

| Hooks                             | Config                 |
| --------------------------------- | ---------------------- |
| `useState`, `useRef`, `useEffect` | `REVEAL`, `TYPEWRITER` |

---

#### `PageTitle`

> **`src/components/ui/PageTitle/PageTitle.jsx`**

Renders `<title>Name — Robin Potze</title>` (or just the site name without `name`). React 19 hoists it into `<head>`, so each route sets its own document title by rendering one.

| Hooks | Config |
| ----- | ------ |
| —     | —      |

---

### 5.3 — Sections

> **`src/components/sections/`**

Case-study content blocks. All are **pure presentational** — no hooks, no context, no config. They rely on props and CSS Modules.

| Component             | File                                  | Description                                                                       |
| --------------------- | ------------------------------------- | --------------------------------------------------------------------------------- |
| **`CaseIntro`**       | `CaseIntro/CaseIntro.jsx`             | Leading media block with kicker, heading, subtitle. Auto-detects video vs. image. |
| **`ComparisonBlock`** | `ComparisonBlock/ComparisonBlock.jsx` | Side-by-side comparison figures with labels. "Before vs. after" sections.         |
| **`DoubleImage`**     | `DoubleImage/DoubleImage.jsx`         | Two-image side-by-side layout.                                                    |
| **`EvidenceRow`**     | `EvidenceRow/EvidenceRow.jsx`         | Horizontal row of labeled facts/stats.                                            |
| **`FeatureSplit`**    | `FeatureSplit/FeatureSplit.jsx`       | Two-column: media + text. `reverse` prop flips layout.                            |
| **`FullImage`**       | `FullImage/FullImage.jsx`             | Full-width image with `thin` and `contain` modifiers.                             |
| **`HeroStatement`**   | `HeroStatement/HeroStatement.jsx`     | Prominent statement callout for outcomes/summaries.                               |
| **`ImageGrid`**       | `ImageGrid/ImageGrid.jsx`             | Multi-image grid layout.                                                          |
| **`StatementBlock`**  | `StatementBlock/StatementBlock.jsx`   | Generic labeled prose/content section wrapper.                                    |
| **`WorkHeader`**      | `WorkHeader/WorkHeader.jsx`           | Section heading: title + subtitle + description + optional `note`; bar scales in. |

---

### Root-Level

#### `ErrorBoundary`

> **`src/components/ErrorBoundary.jsx`**

Class-based React error boundary — the one deliberate exception to functional-component style.

- Catches render-time errors and stores error + component stack.
- Renders fallback with recovery actions ("Try Again", "Go Home").
- Used around routes and canvas-heavy pages.

---

### Entry Route Subcomponents

#### `ProjectHero`

> **`src/routes/Entry/components/ProjectHero/ProjectHero.jsx`**

Standard hero section for every case-study page. Renders project banner, overlays `GridOverlay`, reveals title (plus `subtitle` when the project data has one) and metadata with staggered motion.

- When the project data has `summary: { project, role, result }`, a PROJECT / ROLE / RESULT block sits beside the title (below it on phones). The CV reuses the same lines.

| Hooks | Config                        | Children                    |
| ----- | ----------------------------- | --------------------------- |
| —     | `EASING`, `REVEAL`, `STAGGER` | `GridOverlay`, `ScrollDown` |

---

#### `CaseFooter`

> **`src/routes/Entry/components/CaseFooter/CaseFooter.jsx`**

End-of-case navigation: "Next project" (the next item in the work order, wrapping to the first) and "Get in touch". Both are real links that navigate through the curtain transition.

| Hooks                                       | Context           | Config | Children |
| ------------------------------------------- | ----------------- | ------ | -------- |
| **`usePageTransition`**, **`useWorkItems`** | **`WorkContext`** | —      | —        |

---

## 6 — Canvas & Scene Components

### 6.0 — Canvas Architecture

`src/canvas` is split into three layers. Imports flow one way only: `scenes → features → core`.

- **`core/`**: generic 3D infrastructure (`CanvasRoot`, quality, texture hooks, the fluid simulation, shared shader chunks). Never imports features or scenes.
- **`features/<name>/`**: one folder per visual unit, with its component, material, shaders and config colocated. `index.js` is the public API (shader-only folders such as `transition/` and `lab/` have none until a component consumes them). Features never import other features or scenes.
- **`scenes/<route>/`**: composition roots (`homeWork/HomeWorkCanvas` with `PostFX`, `home/HomeScene`, `work/WorkScene`). `HomeWorkCanvas` is the only canvas module a route imports.

Nothing in `src/canvas` imports `@routes/*`. Shaders are named `<name>.vert.glsl` / `<name>.frag.glsl` (a single-file shader stays `<name>.glsl`).

---

### 6.1 — Home Scene

#### `HomeWorkCanvas`

> **`src/canvas/scenes/homeWork/HomeWorkCanvas.jsx`** — Shared canvas for `/` and `/work`

Renders one `CanvasRoot` (shared `<Canvas>` with project DPR/GL defaults and the adaptive quality monitor) containing `HomeScene`, `WorkScene` and `PostFX`, inside a fixed container styled by `HomeWorkCanvas.module.css`. Receives `segmentsRef` from `HomeWorkLayout`; there is no separate Home or Work canvas.

- Owns `streamRef`, the shared record `LogoParticles`, `StreamFibers` and `WorkScene` use for the trunk and the per-card branch slots.
- Owns the Framer Motion springs and `useBorderProjection` that drive `NineSliceBorder` around the centred card.
- Navigates to `/work/<key>` through `usePageTransition` on card click (guarded against double fires) and prefetches entry page bundles.

| Hooks                                                                                                                    | Context                                 | Config                             | Children                                                            |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | ---------------------------------- | ------------------------------------------------------------------- |
| `useRef`, `useState`, `useMemo`, `useEffect`, `useCallback`, FM `useMotionValue`, `useSpring`, **`useBorderProjection`** | `usePageTransition`, **`useWorkItems`** | `SPRING_CONFIG`, `CAROUSEL_CONFIG` | `CanvasRoot`, `HomeScene`, `WorkScene`, `PostFX`, `NineSliceBorder` |

---

#### `PostFX`

> **`src/canvas/scenes/homeWork/PostFX.jsx`** — Post-processing chain

One `EffectComposer` for the layout. Ambient occlusion (N8AO, absent on low) fades out and is disabled as `morph` reaches 1; bloom intensity blends from the Home value to the Work value over the morph. Presets per quality tier.

| Hooks                | Context          | Config | Children                          |
| -------------------- | ---------------- | ------ | --------------------------------- |
| `useRef`, `useFrame` | **`useQuality`** | —      | `EffectComposer`, `N8AO`, `Bloom` |

---

#### `HomeScene`

> **`src/canvas/scenes/home/HomeScene.jsx`** — Home 3D scene orchestrator

Combines background mesh, fibre beam, logo, subtitle text and camera into one scroll-aware scene. Post-processing lives in `PostFX`.

- Renders `LogoParticles` when float or half-float render targets are supported, otherwise the metallic `LogoMesh`.
- One `useFrame` timeline drives the camera (z, FOV, damped pointer parallax, `lookAt` origin), logo, background and subtitle from two values: the eased reveal (time since `startAnimations`, `REVEAL`/`SCENE` timing) and `easeCurve(scrollProgress)`. Layout keyframes are module constants (`CAMERA_Z`, `CAMERA_FOV`, `LOGO_SCALE`, …) as `[before reveal, after reveal, end of scroll]`; scales are multiplied by `viewportScale`.
- Damps the logo group's rotation toward the pointer (`THREE.MathUtils.damp`).
- Renders `FibreBeam` in the background group, between the video wall and the title, so it moves, fades and recedes with the Home extras.
- Raises the "ROBIN POTZE" title out of frame on scroll (`TITLE_RISE`), on the same curve the particles assimilate on.
- Shows `SITE.ROLE_LINE` under the title as an HTML overlay (drei `Html`); it rises with the title and fades out over the first quarter of the scroll.
- Owns the particle timeline: writes `{ morph, intro }` to a ref that `LogoParticles` reads. The timeline `useFrame` runs at priority -1, so children read this frame's camera, logo transform and timeline.
- Passes `streamRef` to `LogoParticles`, which feeds the particle sim's stream progress and writes the sim textures `StreamFibers` reads.
- Post-processing presets per quality tier live in `PostFX` (Home values: low bloom 0.3 / 2 levels; medium N8AO 4 samples + bloom 0.45 / 4 levels; high N8AO 8 samples + bloom 0.55 / 6 levels).
- Pauses background video once scroll > 0.4.
- Viewport-responsive scale via `BREAKPOINTS.REFERENCE_WIDTH`.

| Hooks                                                    | Context          | Config                                                                        | Children                                                    |
| -------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `useRef`, `useEffect`, `useMemo`, `useFrame`, `useThree` | **`useQuality`** | `FLOAT_CONFIG`, `REVEAL`, `SCENE`, `SCROLL_THRESHOLDS`, `BREAKPOINTS`, `SITE` | `BackgroundMesh`, `FibreBeam`, `LogoParticles` / `LogoMesh` |

---

#### `LogoParticles`

> **`src/canvas/features/logoParticles/LogoParticles.jsx`** — GPU-simulated particle logo

Simulates particles with `GPUComputationRenderer` between two targets: a viewport-filling dot-matrix panel (about 14,400 square cells, sized by `HomeScene` through `gridSize`) and points on the `Logo.glb` surface (`MeshSurfaceSampler`). `HomeScene`'s timeline drives `uMorph` (0 = panel, 1 = logo, formed at `SCROLL_THRESHOLDS.HOME_TRANSITION`), with a random per-particle lag and a curl-noise swirl mid-transition. The panel powers on diagonally during the reveal, over `SCENE.CAMERA_DURATION` together with the camera. Medium/high tiers add a mouse fluid push (`useFluidSim`). Points are brand-colored (`--c-brnd_100`) with a matcap soft-light highlight and a few sparkles for bloom.

- Props: `timeline` (ref to `{ morph, intro }`, written by `HomeScene` each frame), `gridSize`.
- Particle budget per tier from `TIERS`: 16k (low, no fluid), 65k (medium), 262k (high). Logo points are sampled only up to the current tier's count.
- Simulates in float; half float only where float can't be rendered.
- Does no simulation work until the panel powers on (`intro > 0`).

| Hooks                                                                                              | Context          | Config                    | Children |
| -------------------------------------------------------------------------------------------------- | ---------------- | ------------------------- | -------- |
| `useState`, `useRef`, `useMemo`, `useEffect`, `useFrame`, `useThree`, `useGLTF`, **`useFluidSim`** | **`useQuality`** | `TIERS`, `LOGO_PARTICLES` | `points` |

---

### 6.2 — Work Scene

#### `WorkScene`

> **`src/canvas/scenes/work/WorkScene.jsx`** — Carousel rotation and centeredness manager

Rotates the rig per scroll position (`segmentsRef.carousel`), moves camera along the spiral once the morph completes, computes which card is most centered, culls distant cards. Runs inside `HomeWorkCanvas`; the rig is hidden until `morph > 0`.

- Stores centeredness scores in a ref (no per-frame state updates).
- Computes each card's on-screen presence (`calculateCardPresence`) into `presenceRef`, which `WorkCard` reads for its dissolve. The scene's `useFrame` runs at priority -1, ahead of the cards' and of `LogoParticles`.
- Writes the shared `streamRef`: trunk position, flow phase, and one branch slot per card-index parity (the most present card of that parity) with its centre, half-extents and `branchGrow`.
- Renders `StreamFibers` alongside the rig.
- Updates `visibleCenter` only when best card index changes.
- Notifies parent about centeredness/scroll for border projection and exit logic.
- Visibility culling: only cards within distance ≤ 1 from visible center.
- Responsive FOV adjustment for mobile via `BREAKPOINTS.TABLET`.

| Hooks                                                     | Context | Config                                     | Children                       |
| --------------------------------------------------------- | ------- | ------------------------------------------ | ------------------------------ |
| `useRef`, `useState`, `useEffect`, `useFrame`, `useThree` | —       | `BREAKPOINTS`, `CAROUSEL_CONFIG`, `STREAM` | `WorkCard` × N, `StreamFibers` |

---

#### `WorkCard`

> **`src/canvas/features/carousel/WorkCard.jsx`** — Individual 3D project card

Single project card in the 3D carousel. Combines refractive banner shader, optional pixel-overlay hover, floating motion, and text labels.

- Uses `useTexture` for the banner and `useNoiseTexture` for refraction noise.
- Quality-tiered shader fidelity:
    - **Low:** no refraction, no chromatic aberration, no pixel overlay
    - **Medium:** `uRefractPower: 0.003`, `uChromaticAberration: 0.4`, pixel overlay enabled
    - **High:** `uRefractPower: 0.006`, `uChromaticAberration: 0.8`, pixel overlay enabled
- Forms by a cell dissolve (`uDissolve`) driven by its on-screen presence from `WorkScene`'s `presenceRef`; label text fades with it. A fully dissolved card is hidden and not hit-tested, and the pixel overlay shows only once the dissolve completes.
- Size follows centeredness (`calculateCardScale`).
- Labels: year, title, optional `subtitle`, and the project's `skills` as tags. The banner's average brightness (`averageLuminance`) feeds `uBannerLuma`, which deepens the centre gradient on bright banners so the text stays readable.
- Sets `document.body.style.cursor` on hover; delegates navigation via callback.

| Hooks                                                                            | Context          | Config                            | Children                                                  |
| -------------------------------------------------------------------------------- | ---------------- | --------------------------------- | --------------------------------------------------------- |
| `useRef`, `useState`, `useMemo`, `useFrame`, `useTexture`, **`useNoiseTexture`** | **`useQuality`** | `FLOAT_CONFIG`, `CAROUSEL_CONFIG` | `workCardMaterial`, `pixelOverlayMaterial`, `Text` labels |

---

#### `StreamFibers`

> **`src/canvas/features/streamFibers/StreamFibers.jsx`** — Fibre-optic stream trails

Draws the logo-to-carousel stream as fibre strands (line segments, plus head and spark points) in carousel space. Each strand is tied to one `LogoParticles` sim particle by texel UV, so it uses the same quality tier (`TIERS` size) as the sim. The share of strands that form the card branches is `BRANCH_SHARE` in `logoParticles.config.js`.

- Reads `streamRef` (written by `WorkScene` and `LogoParticles`) every frame; visible from the start of the morph and only when the particle sim is running.
- Strand count per tier from `FIBER_TIERS`.

| Hooks                                                    | Context          | Config                                  | Children                 |
| -------------------------------------------------------- | ---------------- | --------------------------------------- | ------------------------ |
| `useRef`, `useMemo`, `useEffect`, `useFrame`, `useThree` | **`useQuality`** | `STREAM_FIBERS`, `FIBER_TIERS`, `TIERS` | `lineSegments`, `points` |

#### `FibreBeam`

> **`src/canvas/features/streamFibers/StreamFibers.jsx`** (named export) — Home's fibre beam

The same fibre strands, material and shader as `StreamFibers` (compiled with the `BEAM` define) as a background bundle on Home, inside HomeScene's background group just behind the title (`BEAM_Z`). Each frame its depth is pulled back to stay `BEAM_LOGO_GAP` world units behind the logo, but never behind the video wall's centre (`BEAM_Z_MIN`). Drawn after the wall (`renderOrder` 1, depth-tested).

- Props: `segmentsRef` (reads `home`, 0–1), `streamRef` (reads the shared `flow` phase) and `logoRef` (the logo group, for depth).
- Analytic only: each strand carries its own `strandRandom` attribute instead of reading the particle sim; no morph or branches. Flows upward.
- The trunk spans the frame height (`BEAM_OVERSCAN`); the beam's top (`uBeamTop`) climbs from the bottom of the frame at `home = 0` to the top at `home = 1`. Hidden at `home = 0`; hidden with the extras once HomeScene's exit completes.
- Brightness `BEAM_BRIGHTNESS` × the exit fade HomeScene writes to `material.opacity`, kept below the logo's; `BEAM_SHARE` of `FIBER_TIERS` strands, radius `BEAM_SPREAD`.

| Hooks                                        | Context          | Config                         | Children       |
| -------------------------------------------- | ---------------- | ------------------------------ | -------------- |
| `useRef`, `useMemo`, `useEffect`, `useFrame` | **`useQuality`** | `STREAM_FIBERS`, `FIBER_TIERS` | `lineSegments` |

---

### 6.3 — Shared Scene Nodes

#### `BackgroundMesh`

> **`src/canvas/features/background/BackgroundMesh.jsx`** — Video-textured background

Renders the GLB wall with the looping video texture, and a dark placeholder material until the video can play. `paused` stops playback to save resources. `React.memo`-wrapped.

| Hooks                                             | Context | Config |
| ------------------------------------------------- | ------- | ------ |
| `useEffect`, `memo`, `useGLTF`, `useVideoTexture` | —       | —      |

---

#### `LogoMesh`

> **`src/canvas/features/logo/LogoMesh.jsx`** — Metallic matcap logo (fallback)

Fallback logo for devices without float render targets. Renders the logo geometry with `meshMatcapMaterial` and the procedural matcap from `createMatcapTexture`. `React.memo`-wrapped.

| Hooks                                     | Context | Config |
| ----------------------------------------- | ------- | ------ |
| `useMemo`, `useEffect`, `memo`, `useGLTF` | —       | —      |

---

## 7 — Custom JSX Render Primitives

These register custom JSX elements via `shaderMaterial` + `extend()` (or `RawShaderMaterial` + `extend()`). Used directly in scene component markup.

| Primitive                   | File                                                         | Material Type    | Key Uniforms                                                                                                                                               | Used By         |
| --------------------------- | ------------------------------------------------------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| **`WorkCardMaterial`**      | `src/canvas/features/carousel/WorkCardMaterial.js`           | `shaderMaterial` | `uTexture`, `uNoiseTex`, `uTextureSize`, `uPlaneSize`, `uRoughness`, `uRefractPower`, `uChromaticAberration`, `uDissolve`, `uCells`, `uEdge`, `uEdgeColor` | `WorkCard`      |
| **`PixelOverlayMaterial`**  | `src/canvas/features/carousel/PixelOverlayMaterial.js`       | `shaderMaterial` | `uTime`, `uHover`, `uResolution`, `uColor1`, `uColor2`                                                                                                     | `WorkCard`      |
| **`LogoParticlesMaterial`** | `src/canvas/features/logoParticles/LogoParticlesMaterial.js` | `shaderMaterial` | `tPosition`, `tMatcap`, `uColor`, `uPointSize`, `uDpr`, `uIntro`, `uGridSize`, `uTime`, `uStream`, `uFadeStart`, `uFadeEnd`                                | `LogoParticles` |

---

## 8 — Cross-Cutting Dependency Index

### Custom Hook → Consumer Map

| Hook                  | Consumers                                                                           |
| --------------------- | ----------------------------------------------------------------------------------- |
| `useAdaptiveQuality`  | `CanvasRoot` (via `AdaptiveQualityMonitor`)                                         |
| `useBorderProjection` | `HomeWorkCanvas`                                                                    |
| `useLenisScroll`      | `Entry`                                                                             |
| `useNoiseTexture`     | `WorkCard`                                                                          |
| `useFluidSim`         | `LogoParticles`                                                                     |
| `usePageTransition`   | `HomeWorkLayout`, `HomeWorkCanvas`, `About`, `NavigationMenu`, `useAdaptiveQuality` |
| `useRandomNumber`     | `RAD_GRID_CRCL`, `RAD_GRID_TXT`                                                     |
| `useWorkItems`        | `HomeWorkLayout`, `HomeWorkCanvas`                                                  |

### Context Consumer Map

| Context Hook        | Consumers                                                                           |
| ------------------- | ----------------------------------------------------------------------------------- |
| `useQuality`        | `HomeScene`, `WorkCard`, `LogoParticles`, `StreamFibers`, `FibreBeam`               |
| `useWorkItems`      | `HomeWorkLayout`, `HomeWorkCanvas`                                                  |
| `usePageTransition` | `HomeWorkLayout`, `HomeWorkCanvas`, `About`, `NavigationMenu`, `useAdaptiveQuality` |

### Config File → Consumer Map

| Config Module                                           | Key Exports                                                                                                                                   | Consumers                                                                                          |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `animation.config.js`                                   | `EASING`, `REVEAL`, `STAGGER`, `TIMEOUT`, `LENIS`, `SCROLL_THRESHOLDS`, `FLOAT_CONFIG`, `SCENE`, `SPRING_CONFIG`, `TYPEWRITER`, `BREAKPOINTS` | Most components — see individual tables                                                            |
| `canvas/core/canvas.config.js`                          | `CANVAS_GL_DEFAULTS`, `CANVAS_DPR`                                                                                                            | `CanvasRoot`                                                                                       |
| `canvas/features/carousel/carousel.config.js`           | `CAROUSEL_CONFIG`                                                                                                                             | `HomeWorkCanvas`, `WorkScene`, `WorkCard`, `useBorderProjection`, `carousel.js`, `cardGeometry.js` |
| `canvas/features/logoParticles/logoParticles.config.js` | `TIERS`, `LOGO_PARTICLES`                                                                                                                     | `LogoParticles`                                                                                    |
| `site.config.js`                                        | `SITE` (name, role line, email, URL), `SOCIALS`, `LINKEDIN`                                                                                   | `HomeScene`, `LoadingScreen`, `MenuSocials`, `About`, `Contact`, CV                                |

---

> **Maintenance note:** Update this file when component behavior, paths, or dependencies change. Last verified against source: 2026-05-05.
