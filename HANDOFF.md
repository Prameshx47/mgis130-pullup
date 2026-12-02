# HANDOFF

**Goal:** Help fitness beginners at home and at the gym find their exact starting pull-up exercise through a quick, single-question level check.

**Live link and repo:** https://prameshx47.github.io/mgis130-pullup/ (Repo: https://github.com/Prameshx47/mgis130-pullup)

**Files:**
- `index.html` - Main page with the starting-level question, three choices (`0`, `1–3`, `4+`), result card, and reset button; loads `style.css` and `script.js` using relative paths.
- `style.css` - Mobile-first styling, colors, spacing, and card layout.
- `script.js` - Combined JavaScript organized in four layers: exercise data (`PULLUP_RECOMMENDATIONS`), recommendation rules (`getRecommendationForLevel`), display logic (`showRecommendation`, `showQuestion`), and startup listeners (`DOMContentLoaded`).
- `README.md` - Explains what the app does, how to use it, and links to the live GitHub Pages site.
- `HANDOFF.md` - Tracks current progress, testing, deployment, and next steps.

**Working now:**
- Starting-level question asks *"How many pull-ups can you do right now?"* with three buttons (`0`, `1–3`, `4+`).
- Selecting `0` shows **Foot-assisted pull-up** and its instruction.
- Selecting `1–3` shows **Single pull-ups** and its instruction.
- Selecting `4+` shows **Pull-ups with a slow lowering phase** and its instruction.
- Clicking **Choose a different number** hides the result card and returns cleanly to the question card.

**Last session:** Reorganized the app from subfolder files (`2_scripts/` and `3_styles/`) into five top-level files (`index.html`, `style.css`, `script.js`, `README.md`, `HANDOFF.md`) with relative links for GitHub Pages.

**Next step:** Verify the live GitHub Pages deployment after changes to `main` using the checks below.

**Decisions:**
- Keep all five files at the top level of the repository so the project stays small, readable, and easy to deploy on GitHub Pages without build tools.
- Use relative paths (`style.css` and `script.js`) in `index.html` so assets load reliably under the `/mgis130-pullup/` GitHub Pages subpath.
- Keep `script.js` clearly separated into four labeled sections (Data, Processing, Presentation, Startup) so future features stay easy to read and update.

**APIs and data:** None yet (all exercise progressions are stored locally in `PULLUP_RECOMMENDATIONS` inside `script.js`).

**How to check it:**
1. Open https://prameshx47.github.io/mgis130-pullup/ (or open `index.html` locally in a browser).
2. Click **0** and verify only **Foot-assisted pull-up** and its instruction appear, then click **Choose a different number** to return to the question.
3. Repeat for **1–3** (**Single pull-ups**) and **4+** (**Pull-ups with a slow lowering phase**), confirming the reset button returns to the question each time.
