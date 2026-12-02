# Stage 1 · Opening-screen comparison

**Scope.** First-screen visual direction for Modern Web Dev Frameworks, an interactive presentation. Odama’s Full experience is the reference for the desktop and phone compositions. Landingfolio was unavailable, so the benchmark is Odama itself. [Odama](https://www.odama.io/) · [Full reference audit](AUDIT.md)

**Evidence.** Odama was observed at 1280 × 720 and 390 × 844 during the reference walkthrough. The local browser preview timed out during this pass. The presentation comparison uses the current Astro and CSS source, plus saved 1440 × 860 and 390 × 844 poster-state captures. The desktop comparison uses approximate proportions across different viewport sizes. The saved capture contains earlier wording in the upper-right question and open control. The current source puts those elements in the same regions. [Presentation desktop](../review/lesson-wide-home.png) · [Presentation phone](../review/lesson-phone-home.png) · [Homepage source](../src/pages/index.astro) · [Stage CSS](../src/styles/home.css)

The presentation opens with a masthead, a question in the upper right, a warm-lit terminal at center, a large chapter title below it, and controls along the lower edge. Odama opens on a pale field, keeps its header controls compact, and gives the console the largest share of the frame. The clearest difference is how much visual attention the terminal gets before the visitor reads anything.

## Major findings

| Area | Presentation today | Odama Full experience | Stage 1 decision |
|---|---|---|---|
| **Focal point** · `hierarchy.md` | The heavy chapter title at the bottom and the separate upper-right question split attention with the terminal. The lower-left title spans about 42% of the saved desktop frame. | A modest lower-left headline and small edge labels leave the center to the machine. | Give the chapter title, count, and any essential cue one compact grouping. Reposition the separate question within that group or use it inside the first lesson. Judge the frame at thumbnail size. |
| **Scale and camera** · `images.md`, `spacing.md` | In the saved desktop frame, the visible machine is roughly 30% of viewport width and 52% of height, excluding shadow. At 390 px it uses about 65% of the width. The capture shows the same angled presentation on both sizes. | The visible desktop machine uses roughly 36% of viewport width and 69% of height. At 390 px the view is closer to front-on, and the machine spans nearly the full width. | Frame the artwork itself, including the controls, using separate desktop and phone compositions. Try 60–68% of frame height at 16:9 and 80–90% of frame width on the phone as first-pass design targets. Keep space for the chapter title and the open control. |
| **Lighting and color** · `color.md`, `consistency.md` | The warm haze and orange streak pull attention toward the left edge. The graded shell and background are close in tone in places. | Pale gray surrounds a soft grounding shadow. Color is concentrated on the object, especially the keys and the CRT. | Pull the warm and cool tints closer to the terminal. Keep the strongest color near the controls and display, and preview the chassis edge and key contrast at projector size. |
| **Primary action** · `landing-page.md`, `hierarchy.md` | The physical Enter cap and its footer equivalent share the screen with two navigation choices, Orbit, and motion settings. On mobile the footer compresses the main action to an icon in the captured layout. | The broad yellow Enter cap reads as the main console action, while the compact header houses other controls. | Make the on-device action visually primary and give the equivalent HTML action a single clear label, **Open chapter**. Group browse controls with the terminal and give orbit and motion settings a secondary position. Preserve keyboard and direct chapter access. |

## Polish findings

- **Type scale** · `typography.md`. The presentation uses strong display type and very small monospace utility labels. Odama’s sampled desktop headline is 36 px at 1280 × 720. Scale the chapter text down enough that the model leads, and enlarge the instruction or action label so someone at the back of a room can read it. Keep the presentation’s own typefaces.
- **Physical cues** · `surfaces.md`. The presentation’s original shell, cable, knob, and three-key layout already give it a recognizable silhouette. Odama’s keys, seams, recessed display, and base are more legible at a glance. Test the lighting and camera against the existing asset first. Put any remaining modeling changes into Stage 2.

## Stage 1 sign-off

Review three stills at **1440 × 860**, **1280 × 720**, and **390 × 844**. The machine should lead in each frame. The CRT and key labels should remain legible, and a viewer should be able to point to the way to open the selected chapter without being told. Use the same chapter in each still so the framing and controls are easy to compare.
