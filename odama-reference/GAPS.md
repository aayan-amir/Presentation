# Odama vs. presentation: gap list

Checked 2 December 2026 in the browser at 1280 × 720. Odama was in Full experience mode (its site first switched to Quick mode because the browser looked slow). The presentation was checked from `npm run build` + `astro preview`.

Use this file as a spec. Each gap says what Odama does, what we do now, and what to build. The numbers come from Odama's live CSS and its JavaScript globals, not from guesses.

> Take the techniques and the feel, not their assets. Don't reuse Odama's model, videos, stickers, logo or copy. Geist Pixel is Vercel's open-source font and is fine to use.

## What Odama actually runs

| Piece | Odama | Us |
|---|---|---|
| Framework | Next.js | Astro (keep it) |
| 3D | three.js r186 | three 0.183 (fine) |
| Timeline animation | **GSAP 3.15** | none (hand-written `smooth()` + `setTimeout`) |
| Smooth scroll | **Lenis 1.3.26** | none |
| Screen content | **looping, muted MP4s** per project (`/device/projects/*.mp4`) | one static WebP per chapter |
| Font | **Geist Pixel** for everything (h1 36px / 36px line, −0.9px tracking) | Space Grotesk 80px h1 + IBM Plex Mono |

### Their motion tokens (copy these exactly)

```css
--ease-out-expo:  cubic-bezier(.16, 1, .3, 1);   /* the main "Odama" ease: fast start, long soft landing */
--ease-out-quart: cubic-bezier(.25, 1, .5, 1);
--ease-out:       cubic-bezier(0, 0, .2, 1);
--ease-in:        cubic-bezier(.4, 0, 1, 1);
--ease-exit:      cubic-bezier(.7, 0, .84, 0);   /* for things leaving */
--ease-pop:       cubic-bezier(.34, 1.4, .5, 1); /* small overshoot for badges/orbs */
--dur-fast: .24s;
--dur-base: .42s;
```

Rules they follow everywhere:
- **Entering** is 0.45–0.7s with ease-out-expo. **Leaving** is 0.22–0.3s with ease-in. Exits are always about half as long as entrances.
- Words enter with `opacity 0 → 1` + `filter: blur(6px) → 0` (0.45s), staggered per word, so text appears to "stream" in.
- Blocks rise with `translateY(10px) → 0` + fade (0.5s, expo).
- Divider lines draw from the left with `scaleX(0 → 1)` (0.7s, expo).
- Blinking block caret: `1s step-end infinite`.
- Marquee/ticker: `translateX(0 → -50%)` linear loop over duplicated content.

### Their colors

```css
--color-surface:   #f5f4f0;  --color-surface-2: #ebe9e4;  --color-line: #e6e4e0;
--color-ink:       #0a0a0a;  --color-ink-2:     #4a4a4a;  --color-muted: #6b6b6b;
--color-accent:    #ff7021;  --color-flame:     #ff5b01;
--radius-card: 8px; --radius-panel: 16px; --radius-pill: 999px;
```
The background is a pale warm-gray vertical gradient with a soft oval contact shadow under the machine. The only saturated color on the first screen is the three keys and the screen.

## Gaps, most important first

### 1. The machine is never idle (biggest gap)
- **Odama:** something is always moving. The CRT plays a looping video, a ticker scrolls under the screen, and the whole machine **tilts toward the cursor** (mouse at the top-left turns it to show its left side; bottom-right turns it nearly front-on, damped over about 1s).
- **Us:** `scene.ts` stops its render loop when nothing is happening (`loop()` returns `0` once the key, light and camera settle). Nothing moves between key presses. There's no cursor response.
- **Build:**
  - Keep the rAF loop running while visible (still pause on `document.hidden` / out of view / reduced motion).
  - Mouse parallax: map pointer NDC to `targetYaw = FRONT + x*0.25`, `targetLift = -y*0.35`, damp with `MathUtils.damp(..., 4, delta)` (softer than the current 13).
  - Add a slow idle bob (±0.01 on y, 6s sine) so it never fully stops.
  - CRT: use a `VideoTexture` per chapter (5–8s muted loops, around 640×480, H.264, a few hundred KB each). Even a screen recording of the chapter's demo works. Keep the WebP as the poster/fallback.
  - Add a ticker strip under the screen: a second small canvas texture or mesh scrolling `CHAPTER 02 · LANGUAGES · JS → TS → PY → GO → RS ·` in a loop.

### 2. Selection change is a hard cut
- **Odama:** pressing → plays a **pixel-block glitch wipe** on the CRT. Orange (#ff7021) and teal rectangles on black cover the old clip, then the new clip shows through, in roughly 300ms. The ticker text updates too.
- **Us:** `applyScreen()` swaps `monitor.map` in one frame.
- **Build:** a small `ShaderMaterial` on `CRT_Display` with uniforms `uFrom`, `uTo`, `uProgress`. In the fragment shader, quantize UVs to a 16×12 grid, give each cell a random threshold, and show block color → `uTo` as `uProgress` passes it. Add scanlines (`sin(uv.y*800)*0.04`) and a slight vignette permanently. Drive `uProgress` 0→1 with GSAP over 0.35s using `power2.out`.

### 3. No scroll story on the home page
- **Odama:** the hero is about **3420px tall (≈4.75 screens)** with a sticky canvas. Scroll is scrubbed (Lenis + GSAP ScrollTrigger-style):
  1. 0–10%: headline and side labels fade out.
  2. 10–40%: the machine turns from three-quarter to straight-on.
  3. 40–100%: the camera dollies **into the screen** until the CRT fills the viewport and becomes the next section (their showreel).
  Then normal editorial sections follow, with a faint dot-grid background and dithered pixel-art illustrations.
- **Us:** the home page is exactly one screen (`scrollHeight 720`). There's no scroll at all.
- **Build:** a presentation-friendly version: wrap the stage in a `height: 400vh` section with a `position: sticky` canvas. Use Lenis for smooth scroll and GSAP ScrollTrigger (`scrub: true`) to drive `yaw`, camera distance and the title opacity. At the end of the scrub, the CRT fills the screen and **becomes the selected chapter's opener**, so scrolling and pressing Enter both lead into the lesson. Arrow keys and Enter still work at any point.

### 4. Enter doesn't carry you anywhere
- **Odama:** Enter makes the camera push into the CRT (scanlines fill the screen), then an **RGB-split + orange/teal block glitch** covers the route change for about 1s, and the next page settles in. The machine visually *becomes* the destination.
- **Us:** an 85ms key press, a CRT image overlay, then `location.assign` after 220ms. In the browser it reads as an instant cut from a pale room to a **dark navy** lesson page.
- **Build:**
  - GSAP timeline on Enter: key down (0.085s) → camera dolly to fill the screen with the CRT (0.6s, expo.inOut) → glitch shader `uProgress` to 1 (0.25s) → navigate.
  - Use the View Transitions API (`@view-transition { navigation: auto; }` in both pages) with a full-screen glitch overlay that plays out on the new page (blocks clearing 0.35s, ease-exit).
  - On the lesson page, words in the h1 stream in (blur 6px → 0, 40ms stagger) and blocks rise 10px.

### 5. Two different visual worlds
- **Odama:** every route keeps the same pale surface, pixel font, small chrome and orange accent. Color comes from project imagery only.
- **Us:** home is a warm beige room. Chapter pages switch to dark navy with an 80px Space Grotesk headline and bordered panels. It feels like two different sites.
- **Build:** bring lesson pages onto the same tokens (surface #f5f4f0, ink #0a0a0a, accent #ff7021, 8/16px radii). Keep the dark color *inside* demo panels only, like a screen. Switch headings to Geist Pixel (`npm i geist`, or self-host its WOFF2). Body text can stay a clean sans.

### 6. The first screen layout fights the machine
- **Odama:** tiny floating header (logo pill left, mode switch centered, pills right), two small edge words at mid-height ("Digital" / "Agency"), a **36px** two-line headline bottom-left. The machine is centered and about 70% of the height.
- **Us at 1280×720:** the **80px chapter title is cut off at the bottom of the screen**, and the footer controls (Open chapter, Orbit, Pause) are below the fold and can't be seen. The machine sits right of center at about 55% of the height, and a big warm haze plus an orange streak pull attention to the left.
- **Build:** h1 to about 36–40px in Geist Pixel, bottom-left, max 2 lines. Count `02 / 08` and discipline as small edge labels at mid-height. Center the machine. Make the controls small floating pills at the bottom-right. Drop the haze/streak for a plain gradient + oval contact shadow. Check at 1280×720, 1440×860 and 390×844.

### 7. No loader / reveal
- **Odama:** a pale screen with a small logo pill bottom-left and a **progress counter pill bottom-right** (0 → 100). Then the header and machine fade up together.
- **Us:** a poster image appears, then the 3D swaps in. It works, but has no ceremony.
- **Build:** a counter tied to `GLTFLoader` + texture/video progress (`LoadingManager.onProgress`). On complete: counter fades (0.22s ease-in), machine scales 0.96 → 1 and fades in (0.7s expo), header pills rise in with a 60ms stagger. Keep the poster for no-WebGL and reduced motion.

### 8. Small touches that add up
| Odama | Us | Build |
|---|---|---|
| Pills with `background-color/color .24s ease-out-quart` and `transform .42s` hover | default buttons | Apply tokens to every control |
| Blinking orange block caret on typed text | none | Use in lesson eyebrows / code prompts |
| Dot-grid page background below the hero | none | `radial-gradient` dot pattern at 4% opacity |
| Dithered / pixel-art illustrations | WebP renders | Optional: dither chapter icons for the atlas |
| Machine has a charm on a chain, stickers, a cartridge: lots of small secondary detail | knob + blue loop + cartridge | Optional Stage 2 modelling: decals and a dangling charm with a simple spring |

## Order to build it

1. **Tokens + font + first-screen layout** (gaps 5, 6). This is just CSS and gives the biggest visual change.
2. **Always-on scene + mouse tilt + ticker** (gap 1, without video yet).
3. **CRT shader: scanlines + glitch wipe** (gap 2).
4. **Add GSAP; Enter dolly + view-transition glitch + streaming headline** (gap 4).
5. **Chapter video loops on the CRT** (rest of gap 1).
6. **Loader** (gap 7), then **scroll-scrubbed hero** (gap 3). Do this last: it's the most work and matters least during a live talk where you drive with the keyboard.

Keep after every step: arrow/Enter keys, `?chapter=` URL state, reduced-motion path, poster fallback, and `npm test` passing.
