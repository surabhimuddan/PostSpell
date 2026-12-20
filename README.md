# PostSpell

Make a little paper tunnel book (layers of card that recede into a scene), hide presents with secret notes inside it, and send it as one link. Whoever opens it watches the cover swing open and the scene unfold, then tilts the card to hunt for the presents. No login, no music.

[Open PostSpell](https://post-spell.vercel.app/)

![Home](docs/home.jpg)

## What you can make

- **Start blank or from a template.** Three real card shapes (folded portrait 5×7, landscape postcard, square) and templates for Christmas, New Year, birthdays, love notes and thank-yous. Everything in a template can be moved, recoloured or deleted.
- **Backdrops.** Plain colour, two-colour gradient, paper textures (cardstock, kraft, linen, watercolour, felt), patterns (plaid, gingham, dots, stripes, snow, hearts, stars), painted scenes, or your own picture. Front layers get a paper frame with a classic, arched, scalloped or round window cut out.
- **Stickers.** Four drawers: watercolour, vintage scrapbook (washi tape, stamps, tickets, tags), cute doodles and the original vintage cutouts. Click to add or drag onto the card.
- **Photos.** From your gallery or files, or drop/paste them in. Frames: plain, polaroid with a caption, taped snapshot, round locket, film strip (up to three shots) and postage stamp.
- **Hidden presents.** Pick a wrapping, write a secret message and tuck the present anywhere, even behind something on a back layer. The receiver sees "0 of 3 presents found" and taps each one to unwrap it.
- **Colour wheel.** Recolours the backdrop, paper frame, text, sticker tint, photo frame and wrapping. Has cozy presets, recent colours, a hex field and an eyedropper where the browser supports it.
- **Words.** Ready phrases or your own text in four fonts, a cover title and a handwritten letter on the inside of the cover.
- **Finish.** Choose the table the card sits on, falling snow, fireflies, confetti or hearts, and how fast it opens.

Every item sits on one of four paper layers (back wall, middle, front, pop-out), so the scene has real depth when it opens.

![Studio](docs/studio.jpg)
![An opened card](docs/open.jpg)

## Try it locally

Install Node 22.12+ and run `npm ci`, then `npm run dev`. Open the address Vite prints. Run `npm run build` for type checking and a production bundle.

With Chrome installed, run `node smoke.mjs` after building (set `CHROME_PATH` to use another Chromium). At a desktop and a phone width, it builds a card (backdrop, stickers with undo/redo, a polaroid, a present, text), sends it, opens the link as the receiver, unwraps the present and checks the draft survives a reload. It also checks that a broken link shows the lost-card page.

## How it works

- `src/main.tsx` routes between the home page, studio and receiver, and draws the home page. The hero painting moves: discs of the painting slowly turn around each star and spiral (the centre faster than the rim) as separate GPU layers. Motion stops for reduced-motion users.
- `src/card.ts` holds the card format (version 2), shapes, frames, fonts, tables, weather, templates, link encoding and photo compression. Old version-1 links are upgraded on open.
- `src/art.ts` makes the stickers, wrappings, textures, patterns, painted scenes and window masks as SVG data URIs. `src/art.generated.ts` holds the Fluent Emoji shapes the watercolour and doodle stickers are painted from. Regenerate it with `node scripts/build-art.mjs`.
- `src/Stage.tsx` draws a card's layers. The studio uses it flat with drag, resize and rotate handles; the receiver uses it inside the tunnel book.
- `src/Studio.tsx` is the seven-step editor (Start, Backdrop, Stickers, Photos, Presents, Words, Finish). Selecting an item opens a toolbar and an inspector. Undo/redo covers every edit, and the draft is kept in local storage.
- Shortcuts with an item selected: arrows nudge (Shift for more), `+`/`-` size, `[`/`]` rotate, Ctrl+D duplicate, Delete remove, Esc deselect, Ctrl+Z / Ctrl+Shift+Z undo and redo.
- `src/ColorWheel.tsx` is the colour picker.
- `src/Viewer.tsx` is the receiver: a tunnel book on a table. GSAP opens the cover, spreads the layers apart on accordion side walls, then the card sways until you tilt it with the mouse, touch or phone motion. On narrow screens the letter opens from a button.
- `src/card.css` styles the card, frames and receiver. `src/style.css` styles the home page and studio in a kraft and cranberry palette.

## Sharing and deployment

Import surabhimuddan/PostSpell on Vercel Hobby, select main and Vite, keep the root directory and deploy. No environment variables are needed.

The link's fragment holds the whole card (text, layout, colours, present messages), compressed. Anyone with the link can read it, including the presents' messages. Photos and your own backdrop or sticker images stay on your device: links leave them out, and the studio says so when you send. Create links from the deployed site; localhost links only work on your machine. Large photos can fill local storage, which ends the draft's autosave.

## Credits

Sticker shapes adapted from [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT). See `THIRD_PARTY_NOTICES.md`.
