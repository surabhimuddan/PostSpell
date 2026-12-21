# PostSpell

Make a 3D pop-up book, hide presents with secret notes inside it, and send it as one link. Whoever opens it watches the cover swing open and the scene unfold, then rotates the card to hunt for the presents. No login, no music.

[Open PostSpell](https://post-spell.vercel.app/)

![Home](docs/home.jpg)

## Seasonal editions

Choose Christmas, Birthday or Love letters inside the studio’s Start tab. Open Cover to choose the illustration, paper, type and inscription. Layers lists pieces from front to back. Reorder by dragging or with the up and down buttons.

![Winter castle](public/structure-0.jpg)

## The folding book

Pick one of ten pop-ups in **Start**. Under **Little lives**, switch walkers, butterflies or water-only koi on and off. Reduced motion keeps them still. Shift-drag or use two fingers to pan. Drag the open book to inspect it. Preview starts with the cover closed. The slider controls the fold, and the wheel or a two-finger pinch adjusts zoom. Tap a wrapped gift for a note. These scenes need WebGL 2.

- `src/PopBook.tsx` manages rendering, orbit controls, raycasting and the reversible GSAP timeline.
- `src/book.ts` attaches the moving models to the two sheets and positions decorations.
- `src/buildings.ts` constructs towers, rooms, staircases, trees, bridges and cake tiers.
- `src/life.ts` animates the visitors and wildlife.
- `src/celebrations.ts` builds the birthday box, rainbow slice, peach cake and bouquet.
- `src/paper.ts` builds the geometry and batches details that move together.

The folding motion is art-directed. Meshes pivot and change scale as the covers separate. The scene is not a printable paper mechanism. Drag a piece on the 3D spread to place it, or select it from Layers. Individual architectural parts belong to their selected design.

After building, run `node fold-test.mjs` to check the halfway position, letter, folding and reopening with reduced motion.

## What you can make

- **Start with a pop-up.** Choose a scene from Start in the editor. The original tunnel cards remain readable through existing links.
- **Backdrops.** Plain colour, two-colour gradient, paper textures (cardstock, kraft, linen, watercolour, felt), patterns (plaid, gingham, dots, stripes, snow, hearts, stars), painted scenes, or your own picture. A continuous print covers both pages.
- **Stickers.** Four drawers: watercolour, vintage scrapbook (washi tape, stamps, tickets, tags), cute doodles and the original vintage cutouts. Click to add or drag onto the card.
- **Photos.** From your gallery or files, or drop/paste them in. Frames: plain, polaroid with a caption, taped snapshot, round locket, film strip (up to three shots), postage stamp and pavilion. Pick a frame to open the image picker, then replace the photo in the inspector.
- **Hidden presents.** Pick a wrapping, write a secret message and tuck the present anywhere, even behind something on a back layer. Tap each gift in the 3D view to read its message.
- **Colour wheel.** Recolours the backdrop, paper frame, text, sticker tint, photo frame and wrapping. Has cozy presets, recent colours, a hex field and an eyedropper where the browser supports it.
- **Words.** Ready phrases or your own text in four fonts, a cover title and a handwritten letter on the inside of the cover.
- **Finish.** Choose the table the card sits on, falling snow, fireflies, confetti or hearts, and how fast it opens.

Every item sits on one of four paper layers (back wall, middle, front, pop-out), so the scene has real depth when it opens.

![Studio](docs/studio.jpg)
![An opened card](docs/open.jpg)

## Try it locally

Install Node 22.12+ and run `npm ci`, then `npm run dev`. Open the address Vite prints. Run `npm run build` for type checking and a production bundle.

With Chrome installed, run `node smoke.mjs` after building (set `CHROME_PATH` to use another Chromium). At a desktop and a phone width, it builds a card (backdrop, stickers with undo/redo, a polaroid, a present, text), sends it, opens the link as the receiver, unwraps the present and checks the draft survives a reload. It also checks that a broken link shows the lost-card page.

Run `node studio-test.mjs` for all ten pop-ups, direct 3D dragging, gift editing and preview. Run node check-links.mjs for legacy and compact links. Run node edition-test.mjs after building to test covers, ordering, rotation and photo insertion at two screen sizes.

## How it works

- Cover.tsx shares the cover preview between the studio and the viewer. Scenery.tsx draws the printed decorations and layered paper scenery for the new editions.

- `src/main.tsx` routes between the home page, studio and receiver, and draws the home page. The hero painting moves: discs of the painting slowly turn around each star and spiral (the centre faster than the rim) as separate GPU layers. Motion stops for reduced-motion users.
- `src/card.ts` holds the card format (version 2), shapes, frames, fonts, tables, weather, templates, link encoding and photo compression. Old version-1 links are upgraded on open.
- `src/art.ts` makes the stickers, wrappings, textures, patterns, painted scenes and window masks as SVG data URIs. `src/art.generated.ts` holds the Fluent Emoji shapes the watercolour and doodle stickers are painted from. Regenerate it with `node scripts/build-art.mjs`.
- `src/Stage.tsx` draws a card's layers. This supports older tunnel book links.
- `src/prints.ts` draws the paper, stickers, photo frames and notes on canvas textures for Three.js.
- `src/Studio.tsx` is the editor (Start, Cover, Backdrop, Stickers, Photos, Presents, Words, Layers, Finish). Selecting an item opens a toolbar and an inspector. Undo/redo covers every edit, and the draft is kept in local storage.
- Shortcuts with an item selected: arrows nudge (Shift for more), `+`/`-` size, `[`/`]` rotate, Ctrl+D duplicate, Delete remove, Esc deselect, Ctrl+Z / Ctrl+Shift+Z undo and redo.
- `src/ColorWheel.tsx` is the colour picker.
- `src/Viewer.tsx` routes new cards to PopBook and displays legacy tunnel books. GSAP unfolds the cover into a stage floor or opens it to the side. Drag to rotate the four planes, zoom, reset the view or open the letter.
- `src/card.css` styles the card, frames and receiver. `src/style.css` styles the home page and studio in a kraft and cranberry palette.

## Sharing and deployment

Import surabhimuddan/PostSpell on Vercel Hobby, select main and Vite, keep the root directory and deploy. No environment variables are needed.

Compact #s= links store differences from the frozen designs in src/stamps-v1.json. Keep these snapshots and their order unchanged so existing links stay readable. Original #open= links are also supported. Anyone with the link can read it, including the presents' messages. When you send a card with imported images, choose a shorter link without them or include reduced WebP copies in the URL fragment. The full URL must fit under 15,900 characters. Some messaging apps truncate long links. No images are uploaded to a storage service. Create links from the deployed site; localhost links only work on your machine. Large photos can fill local storage, which ends the draft's autosave.

## Credits

Sticker shapes adapted from [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT). See `THIRD_PARTY_NOTICES.md`.
