# Odama experience audit

Reviewed November 29, 2026. This is a reference for the Modern Web Dev Frameworks presentation. It covers Odama’s publicly reachable experience and compares it with the presentation’s source and saved captures. The central finding is that Odama gives the machine a job at several scales. It introduces the studio, plays previews, directs visitors into the portfolio, and becomes the interface for inquiry. The presentation already gives its terminal a real job as a chapter selector. Its largest opportunity is making the screen worth watching and linking its actions to what appears after navigation.

## The three modes

| Mode | What a visitor sees | How content and interaction change |
|---|---|---|
| Full experience | A live 3D console in an open editorial composition. Pixel typography and a compact, floating header carry across the experience. | The console browses work. The Work route uses an image grid, case studies have tabs and gallery navigation, and Inquiry puts each step inside the console. |
| Quick mode | A static console image on the homepage, with a closely related composition and conventional sans-serif typography. | The static hero offers a showreel but has no project-selection buttons in the observed accessibility tree. Case study tabs become expandable sections. Inquiry becomes a conventional page-length form. Switching from Full to Quick on the Karwa case study kept the visitor on that project. A brief loader was still visible on some Quick navigations. |
| Machine mode | A text-first route with monospaced typography, an index, orange accents, character dividers, and a typing entrance. | Visitors can scan sections, search and filter the project list, and expand case information. Copy controls and text and JSON links expose the same material in other formats. |

The mode selector is part of the header, with globe, lightning, and code icons. The selected mode has a light circular background. Home, Work, and Blog remain the primary navigation. On the sampled Full desktop home, the menu opened as a stack of small buttons beneath the menu trigger. At 390 px, the logo and inquiry action use compact icon treatments. Returning home from Machine mode via the brand link reopened Full in the observed session. The storage and precedence rules for mode choice are unverified. [Odama](https://www.odama.io/) · [Machine mode](https://www.odama.io/machine)

## Homepage visual design

### Composition

- At 1280 × 720, a pale gray field fills the first screen. The brand sits near the upper-left edge, the mode selector is centered, and inquiry and menu controls sit on the right. The headline occupies two lines near the lower-left edge; two small descriptor words sit near the left and right edges around mid-height. These landmarks leave the center open for the machine.
- The settled desktop model is shown at a slight three-quarter angle. Its visible body sits approximately within x430–890 and y107–606 in the observed 1280 × 720 frame, including its top cartridge and base, excluding the shadow. Its perceived size comes from both the model and the empty space around it.
- The Full homepage headline reported Geist Pixel at 36 px with a 36 px line height in the desktop sample. The Quick homepage uses a visibly smoother sans-serif. On Machine mode, computed styles at the same viewport reported Space Mono, a 61.44 px lead heading and 16 px orange section headings with color `#ff5b01`.
- The red, yellow, and blue controls are the most saturated elements in the Full hero. Gray utility buttons and a largely neutral background keep them legible. The case-study gallery and Work grid allow project imagery to supply most of the page color.
- At 390 × 844, Full draws the machine near front-on and it spans almost the entire width. The screen and three keys stay prominent. The headline wraps to three lines at the bottom. Quick uses a three-quarter static view at the same width. The first-visit cookie banner can cover the lower portion of the layout before dismissal.

Source for the live composition and computed samples. [Odama homepage](https://www.odama.io/)

### The console as an object

| Layer | Observed treatment | Why it reads convincingly |
|---|---|---|
| Housing | Off-white shell, dark base, seams, screw heads, body thickness, side vents, a knob, and small raised controls | Different edge widths and several levels of detail give the housing a believable scale. |
| Controls | Three oversized colored keys with sloped sides, clear directional marks, and a wider central key | Action hierarchy is visible on the object itself. Key spacing and shadows give each cap depth. |
| Display | Recessed display with rounded corners, dark bezel, subtle scan lines, a project preview and a separate narrow ticker below | The current selection has motion and content of its own. The ticker supplies context without covering the preview. |
| Details | Contrasting cartridge, decals, and a dangling side charm with a chain | The small accents make the machine recognizable and help it read as a physical object across angles. |
| Lighting | Soft broad grounding shadow and readable contrast across the keys, recesses, and side panel | The object looks supported by the field underneath, even when the angle changes. |

These are visual observations. The model file format, texture maps, lighting rig, shader code, and authoring tools were not inspected. Rendered canvases exposed a `three.js r186` engine marker in the Full mobile-width browser session. [Odama homepage](https://www.odama.io/)

## Motion and interaction

The sequences below describe visible states. They give a storyboard for comparison without assigning an easing curve or frame duration that the review did not measure.

| Sequence | Trigger and visible states | Verification |
|---|---|---|
| Load and reveal | A pale loading field shows a centered character animation and compact progress readout. Header controls appear on readiness and the console, headline and utility copy become visible. Quick navigation also showed a short branded loading state in some samples. | Full desktop and mobile-width starts observed. The progress indication was sampled near completion. Time-to-ready varied and was unmeasured. |
| Console idle | The display plays project imagery inside the CRT. The ticker moves on its own. The surrounding stage and headline remain readable. | Mimikry and Karwa previews and ticker changes observed across browser frames. |
| Change selection | Arrow input or the desktop right key changes the active project in the accessibility text, updates the screen imagery, and updates the ticker. The chassis was seen at different angles in separate captures. | Right Arrow and a desktop pointer click on the red key both moved Mimikry to Karwa on separate passes. The cause of every camera movement and the exact key travel remain unverified. |
| Home to Work | Enter initiates the handoff. An intermediate frame showed the headline and labels fading while the machine remained visible. The route settles at the Work grid. | Keyboard tested with Karwa selected. Karwa appeared first in the settled grid. Whether the selection changes ordering for every project remains unverified. |
| Work to case study | Selecting the Karwa tile overlays the outgoing grid with fragmented image blocks and saturated orange and teal rectangles. The case-study page then settles. | The transition was captured mid-animation and the destination URL and content were verified. |
| Cursor treatment | A cluster of small characters appeared around the cursor after entering the Full case study. | Sampled visually. Trigger thresholds and frequency were unmeasured. |
| Machine entrance | The lead heading appears as typed text with a bright orange block caret, then the text-first page settles. | Observed after switching from Full at mobile width. |
| Home to Inquiry | The header action fades surrounding UI while the console faces forward. The preview disappears, a bright line appears on the dark CRT, and the machine fills more of the destination screen. The form appears inside the CRT and the ticker area displays step progress. | Tested from Full desktop home to Inquiry step 1. No form submission. |
| Showreel and sound | The Full hero advertises F and exposes a named showreel button. Quick has a showreel button and, at mobile width, a dedicated showreel region. Inquiry exposes a Mute button. | Controls and instructions inspected. The F attempt did not confirm playback. Audible cues, autoplay, mix, and the completed video playback sequence were unverified. |
| Scroll and section motion | Full home includes interactive section controls for studio metrics, services, and pricing. Quick home exposes corresponding editorial blocks. | Section structure verified in the rendered page. Individual scroll choreography, testimonial transitions, and hover timings were not measured. |

The transitions do different jobs. The project preview gives a selection immediate feedback. The grid-to-case transition briefly obscures the route change. Inquiry carries the console itself into the next route and changes its purpose. For the presentation, that last kind of continuity is closest to the action of opening a chapter. [Home](https://www.odama.io/) · [Work](https://www.odama.io/work) · [Karwa](https://www.odama.io/work/karwa) · [Inquiry](https://www.odama.io/inquiry) · [Machine mode](https://www.odama.io/machine)

## Page and component inventory

| Surface | Structure and role |
|---|---|
| Home below the hero | Studio introduction, metrics and client names, four value propositions, featured projects, services, testimonials, pricing and FAQ, contact and footer. The hero supplies the first impression. The remaining sections give visitors several ways to assess the studio or get in touch. |
| Work | The Full desktop index uses a two-column image grid, narrow gutter, rounded tiles, small category labels and a centered page title. The active Karwa card exposed a short project fact sheet including client, location, timeline and hours before navigation. |
| Project detail | The sampled Full case study places title, facts, and four narrative tabs beside a vertical gallery. Small markers at the far right let the visitor navigate the nine Karwa media items. Work index and next project links provide an onward path. Quick preserves the title, facts, and gallery while presenting the narrative as expandable sections. |
| Blog | A direct article index and a separate route for each linked article. The index exposes a shared contact footer and back-to-home link. The article detail layout was outside this browser walkthrough. |
| Inquiry | Full shows one group of questions at a time with three steps, previous and next controls, visible step progress and an audio control. Quick exposes questions in a single ordinary form, including project details, budget, email, optional brief, and consent. Retention of entered answers between modes was advertised and not tested. |
| Machine index | Desktop has a persistent-looking section rail on the left and a main reading column. Rows show project, categories and a short description, with a disclosure for details. Typing Karwa changed the count to 1 of 22 in the observed dataset. Reset, category buttons, export controls, and contact links are present. |
| Contact and consent | The footer offers booking, inquiry, social links, copyable email, and privacy. The consent card offers an all-cookies action and a preference panel with separate analytics control. The mobile card spans nearly the whole width and temporarily occupies space needed by the hero. |

Primary pages reviewed. [Home](https://www.odama.io/) · [Work](https://www.odama.io/work) · [Karwa](https://www.odama.io/work/karwa) · [Blog](https://www.odama.io/blog) · [Inquiry](https://www.odama.io/inquiry) · [Machine mode](https://www.odama.io/machine)

## Accessibility and performance evidence

- The Full hero has named Previous project, Next project and See the work controls alongside the rendered stage. Its accessible text includes the current project and keyboard instructions. Keyboard selection and opening worked. A desktop coordinate click on the visible right key also worked.
- The same visible right key did not change selection on one mouse click at mobile width. This was viewport emulation and a pointer input. Actual touch, hit-target behavior across devices, and full tab sequence remain open. An earlier pass also reported that a canvas intercepted an automated mobile click. [Earlier reference review](REVIEW.md)
- The Full case study exposed a named tablist, selected tab and gallery navigation. Inquiry exposed a named step group and step status. Machine mode exposed a named search box, filter buttons with selection state, and a changing results count.
- The Quick homepage has a text alternative for the console image. It retains access to studio content and work via ordinary links. That is a different fallback strategy from the presentation’s static poster, which preserves chapter selection after JavaScript starts.
- Full reached an interactive state during this review on both viewport sizes. Its loader initially appeared near completion on more than one sample. The earlier local notes record a fallback to Quick during a different desktop pass, so both behaviors are relevant. This review did not benchmark transfer size, frame rate, Core Web Vitals, low-power hardware, reduced-motion behavior, or screen-reader output. [Earlier reference review](REVIEW.md) · [Odama](https://www.odama.io/)

## Comparison with the presentation

The baseline here is the current Astro source plus saved desktop and mobile screenshots. The screenshots show poster or paused states. The live 3D presentation was not retested in this pass, so the comparison makes no claim about its current frame rate or visual quality in motion.

| Level | What the presentation already has | Gap exposed by the reference |
|---|---|---|
| Stage and hierarchy | Custom terminal centered in a warm or cool environment, with chapter title, question and controls around the edges. In the saved desktop image the chapter name is the largest text. | The terminal, large chapter name, question and footer controls compete for attention. Odama’s smaller utility chrome, restrained backdrop and lower headline give the machine a clearer first read. At 390 px the presentation model uses considerably less width than Odama’s Full model. |
| Prop and materials | An original chassis with a glass bezel, knob, cable, physical keys and a broad grounding treatment. | Odama’s case has more visible detail at several scales and clearer tonal separation at the screen and keys. The presentation can get a similar degree of tactility by refining its own bezel depth, recessed seams, contact shadows, and surface response. |
| Display storytelling | The first captured screen is a readable chapter title card. The controller supplies chapter-specific CRT art and poster selection. | The first screen mostly repeats the selected topic. Odama’s screen shows a moving sample of the destination. A short chapter-specific demonstration could give the screen its own content, such as HTML appearing before interactivity or an Astro island activating. |
| Controls and feedback | The rendered keys, equivalent HTML controls, keyboard shortcuts, URL-backed selection, Orbit PC and a persistent motion pause. An existing test covers rapid selection and Back restoration. | The footer repeats several controls while the machine competes for focus. Make one visible input route primary, then keep equivalent keyboard and accessible controls. The on-screen response should show what the input accomplished. |
| Entry and return | The controller schedules the press, a CRT artwork overlay and navigation. The chapter page can play an arrival effect based on the session marker. Selection can restore on return. | The current pieces support a handoff. The gap is visual continuity between the selected CRT content, intermediate frame and first lesson visual. Odama’s inquiry illustrates how the same object and framing can carry a user across routes. |
| Modes and fallback | Poster first, delayed Three.js boot, a reduced-motion path, rendering cleanup, and a chapter index independent of the live model. | The presentation has technical fallback behavior. Odama makes the alternate experiences easy to discover and gives them deliberate layouts. A stable chapter list and short descriptions would make an intentionally lightweight presentation mode useful in its own right. |
| Destinations | Eight lessons with experiments, presenter notes, sources, and previous and next navigation. Separate exhibit routes exist. | Odama establishes a repeated relationship between preview media and destination media. For the lessons, echo the actual demonstration on the CRT and in the chapter opener, then use an editorial structure suited to teaching. |
| Mobile | Responsive stage, positioned HTML controls and alternate poster treatment. | Reframe the machine and promote the controls at mobile and projector widths. Verify physical-looking keys and their hit areas together on real touch hardware. |

Local evidence. [Desktop capture](../review/lesson-wide-home.png) · [Mobile capture](../review/lesson-phone-home.png) · [Homepage](../src/pages/index.astro) · [Stage CSS](../src/styles/home.css) · [Controller](../src/terminal/controller.ts) · [Scene](../src/terminal/scene.ts) · [Lesson CSS](../src/styles/lesson.css) · [Existing interaction tests](../tests/experience.spec.ts)

## Priorities for the presentation

1. **Finish one opening sequence end to end.** Use the first lesson to connect a compelling CRT preview, a physical key response, the route transition, the opening experiment and a return that restores the selection. Assess the sequence as a single interaction.
2. **Make the stage work at presentation and phone sizes.** Tune the machine’s scale and camera independently at 16:9 and 390 px. Establish one stable place for the title and one for the main instruction. Give the keys enough contrast and usable hit areas before adding secondary motion.
3. **Define a deliberate lightweight path.** Make Browse chapters easy to find on first arrival. Verify that the first chapter can be reached with motion paused, WebGL unavailable, and JavaScript disabled. In the live mode, show the poster immediately and reveal 3D when it is ready.
4. **Apply the sequence to a second, visibly different lesson.** The next preview and its chapter opener should demonstrate a different concept using the same interaction rules. Test repeated selection, Back, direct links, keyboard, and touch before extending it across all eight chapters.
5. **Add secondary motion or audio after the main path works.** Give load, idle, selection, opening and return distinct behavior. Choose project-specific effects and audio cues only where they help a viewer follow the lesson.

## Evidence ledger

| Evidence | Method | Confidence and limits |
|---|---|---|
| Full desktop home, pointer and keyboard selection, Enter handoff, menu, Work grid, and Karwa transition | Live browser at 1280 × 720. Rendered frames, accessibility tree, and settled route inspected. | Interactions verified in sampled runs. Frame timing and generalization across all work cards were unmeasured. |
| Full and Quick mobile home, mode switch, and first-visit consent | Live browser with a 390 × 844 viewport. Visual and DOM inspection. | Layout verified at that width. The right-key mouse attempt did not resolve touch behavior. |
| Same-project Full to Quick switch and Full to Quick Inquiry switch | Live browser. Compared layout and accessible elements on each surface. | Layout and route continuity verified. Persistence with entered inquiry data and submission remain untested. |
| Machine mode typography, index, search, reset and export affordances | Live rendered page, computed style, search interaction and public text view. | Typography values apply to the sampled viewport. Export controls and links were inspected. Export payloads were not independently validated. |
| Blog and broad content coverage | Published site index and live homepage structure. | Blog index verified from the published page. Individual articles, social targets, and external booking flow were not walked. |
| Comparison with the presentation | Local source review and saved home captures. | Strong for current code structure and captured layout. No fresh local playback or side-by-side timing measurements. |

This review used the in-app browser after Playwright’s standalone Chrome launch failed. The earlier [desktop arrival](01-desktop-arrival.png) and [mobile arrival](05-mobile-arrival.png) screenshots are retained as loading evidence. The states described here were inspected live. Exact animation timing, sound playback, internal implementation, technology beyond the observed renderer tag, and device-specific performance remain open.
