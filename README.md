# PostSpell

Make a Christmas scene in a flat editor and send a link that unfolds into a moving paper card. No login or music.

## Try it locally

Install Node 22.12+ and run `npm ci`, then `npm run dev`. Open the address Vite prints. Run `npm run build` for type checking and a production bundle. With Chrome installed, run `node smoke.mjs` (set `CHROME_PATH` to use another Chromium) after building to exercise sharing at two screen widths.

## How it works

- `index.html` mounts React. `src/main.tsx` handles the home screen, menus, studio and recipient routes.
- `src/card.ts` defines the scene, six illustrated paper cutouts, WebP conversion and compressed link format. Positions are percentages so the composition scales across devices.
- `src/main.tsx` also renders the home page: a tilting 3D sample card, ribbon marquee, one-click "vibes" that open the studio pre-styled, and a sparkle cursor trail (off for reduced motion and touch).
- `src/Studio.tsx` is a five-step editor (Scene, Stickers, Words, Opening, Magic) with a mobile tab bar. Select a cutout for a floating toolbar (size, rotate, layer order, duplicate, delete) and a panel for sliders and its hidden note. Stickers can be clicked or dragged onto the card. Undo/redo covers every manual edit.
- Shortcuts with a cutout selected: arrows nudge (Shift for more), `+`/`-` size, `[`/`]` rotate, Ctrl+D duplicate, Delete remove, Esc deselect, Ctrl+Z / Ctrl+Shift+Z undo and redo.
- `src/Viewer.tsx` renders the same scene for editing and playback. CSS perspective separates layers and GSAP animates the opening.
- `src/card.css` styles the paper card and pop-up viewer. `src/style.css` defines the home page, studio, the responsive layout, typography, motion and reduced-motion fallback. `public/night.png` is the generated winter painting.
- `vite.config.ts` enables Tailwind. `tsconfig.json` configures strict TypeScript.

## Sharing and deployment

Import surabhimuddan/PostSpell on Vercel Hobby, select main and Vite, keep the root directory and deploy. No environment variables are required for the current version.

The URL fragment contains the greeting, signature and layout. Anyone with the link can read or modify it. Use the deployed site to create links for friends. Localhost links only work locally. Imported photos and stickers stay on the device and cannot yet be shared. Drafts and the five-prompt counter use session storage in this tab. Closing the tab or clearing storage can discard both. Large local uploads can exceed the storage limit.

## Spellsmith

Describe a change such as "Add 3 stars, move the moon left and make the tree bigger". Each submitted request spends one of five prompts per draft. Undo does not restore a prompt. Manual tools stay available.

- `src/Designer.tsx` runs the request form, status and undo.
- `src/spells.ts` uses the browser Prompt API if ready, with an optional local model download on compatible devices. Other browsers use a small mood matcher and command parser. No remote AI service or API key is needed.
- `node designer-test.mjs` checks editing, undo, quota persistence, reset and a simulated browser AI response after a production build.

## Screenshots

![Home](docs/home.jpg)
![Studio](docs/studio.jpg)
![Example card with an extra star](docs/card.jpg)

[Open PostSpell](https://post-spell.vercel.app/)
