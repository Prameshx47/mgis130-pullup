# FORM//AI
MGIS 130 pull-up training class project. React 19, TypeScript, Vite 8, Tailwind CSS 4.

[Open FORM//AI](https://prameshx47.github.io/mgis130-pullup/)

## What is new in 2.0

- One-question workout planner for 0, 1–3, and 4+ strict pull-ups.
- Weekly checkmarks and week number saved on the current browser.
- Text walkthrough and clearly labeled sample form feedback.

## Run locally
Install Node.js 22.12 or newer, then open a terminal in `form-ai-source/`:

```sh
npm install --global pnpm
pnpm install
pnpm dev
```
Open the local URL printed by Vite. Do not open index.html directly.

## Check and build
```sh
pnpm build
pnpm preview
```
## GitHub Pages

Build from `form-ai-source/`. Copy the generated `dist/` contents to `form-ai/`. Use the generated HTML at the repository root too, changing its asset paths from `./assets/` to `./form-ai/assets/`. GitHub Pages publishes the repository root from `main`. Both URLs share the same compiled assets.

## Prototype limitations
The coach selects predefined level-based plans; it is not connected to a live AI service. The live scan and form score are illustrative. Workout checkmarks and the week number are saved in this browser when storage is available. The Gate 2 section describes planned features, not all implemented functionality. Photos, fonts, and the YouTube video require internet access. No database, authentication, or server-side persistence is included.

## Team
Dylan Barbin — content
Mallory LaDream — UX/visuals
Jonah Jahnke — AI feedback
Pramesh Karmacharya — development
Sarah Walton — testing/coordination
