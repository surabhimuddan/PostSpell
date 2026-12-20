import { useState } from "react";
import {
  tables,
  backgrounds,
  shapes,
  library,
  sample,
  piece,
  source,
  photo,
  link,
  type Card,
} from "./card";
import Viewer, { Stage } from "./Viewer";
import { Eye, Send, ArrowLeft } from "lucide-react";
export default function Studio({ home }: { home: () => void }) {
  const [card, set] = useState<Card>(sample),
    [active, select] = useState(-1),
    [preview, play] = useState(false),
    [url, share] = useState(""),
    [status, say] = useState("");
  function update(change: Partial<Card>) {
    set((c) => ({ ...c, ...change }));
    share("");
    say("");
  }
  function edit(index: number, changes: Partial<Card["items"][number]>) {
    update({
      items: card.items.map((item, i) =>
        i === index ? { ...item, ...changes } : item,
      ),
    });
  }
  function add(src: string) {
    if (card.items.length >= 24) return say("Up to 24 cutouts per card.");
    select(card.items.length);
    update({ items: [...card.items, piece(src)] });
  }
  const current = card.items[active];
  if (preview) return <Viewer card={card} close={() => play(false)} />;
  return (
    <div className="studio">
      <header>
        <button onClick={home}>
          <ArrowLeft /> PostSpell
        </button>
        <button onClick={() => play(true)}>
          <Eye /> Preview
        </button>
        <button
          className="gold"
          onClick={() => {
            if (card.items.some((i) => !Object.hasOwn(library, i.src)))
              return say(
                "Photo links need cloud storage. You can preview or download the cutout locally.",
              );
            share(link(card));
          }}
        >
          <Send /> Share
        </button>
      </header>
      {(url || status) && (
        <div className="share">
          {url && (
            <>
              <input
                aria-label="Card link"
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
              />
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    say("Copied!");
                  } catch {
                    say("Select and copy the link above.");
                  }
                }}
              >
                Copy link
              </button>
              <a
                href={"https://wa.me/?text=" + encodeURIComponent(url)}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </>
          )}
          {status}
        </div>
      )}
      <div className="workspace">
        <section
          className="canvas"
          style={{ backgroundImage: tables[card.table][1] }}
          onPointerDown={(e) => {
            if (!(e.target as Element).closest(".piece")) select(-1);
          }}
        >
          <Stage
            card={card}
            active={active}
            select={select}
            move={(i, x, y) => edit(i, { x, y })}
          />
        </section>
        <aside>
          <h2>Christmas studio</h2>
          <p>Drag a cutout to position it.</p>
          {current && (
            <fieldset className="inspector">
              <button aria-label="Done editing" onClick={() => select(-1)}>
                Done
              </button>
              <label>
                Size
                <input
                  type="range"
                  min="7"
                  max="70"
                  value={current.size}
                  onChange={(e) => edit(active, { size: +e.target.value })}
                />
              </label>
              <label>
                Rotate
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={current.angle}
                  onChange={(e) => edit(active, { angle: +e.target.value })}
                />
              </label>
              <div className="row">
                <button
                  onClick={() => {
                    update({
                      items: card.items.filter((_, i) => i !== active),
                    });
                    select(-1);
                  }}
                >
                  Delete
                </button>
                <a
                  download={
                    library[current.src] ? current.src + ".svg" : "photo.webp"
                  }
                  href={source(current.src)}
                >
                  Export cutout
                </a>
              </div>
            </fieldset>
          )}
          <label>Tabletop · {tables[card.table][0]}</label>
          <div className="row">
            {tables.map(([label, paint], i) => (
              <button
                key={label}
                title={label}
                aria-label={label + " tabletop"}
                aria-pressed={card.table === i}
                style={{ backgroundImage: paint }}
                onClick={() => update({ table: i })}
              />
            ))}
          </div>
          <label>Card background</label>
          <div className="row">
            {backgrounds.map((bg, i) => (
              <button
                key={bg}
                aria-label={["Village", "Forest", "Velvet", "Dusk"][i]}
                aria-pressed={card.background === i}
                style={{ backgroundImage: bg }}
                onClick={() => update({ background: i })}
              />
            ))}
          </div>
          <label>Paper shape</label>
          <div className="row">
            {shapes.map((s, i) => (
              <button
                key={s}
                aria-pressed={card.shape === i}
                onClick={() => update({ shape: i })}
              >
                {s}
              </button>
            ))}
          </div>
          <label>Sticker layers</label>
          <select
            aria-label="Select sticker"
            value={active}
            onChange={(e) => select(+e.target.value)}
          >
            <option value="-1">Choose a layer</option>
            {card.items.map((i, n) => (
              <option key={n} value={n}>
                {n + 1} · {library[i.src] ? i.src : "Photo"}
              </option>
            ))}
          </select>
          <label>Paper cutouts</label>
          <div className="row">
            {Object.entries(library).map(([name, src]) => (
              <button key={name} onClick={() => add(name)}>
                <img src={src} alt={name} />
              </button>
            ))}
          </div>
          <label className="upload">
            + Import photo or sticker
            <input
              hidden
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f)
                  try {
                    add(await photo(f));
                  } catch {
                    say("Could not load that image.");
                  }
              }}
            />
          </label>
          <label>
            Greeting
            <input
              maxLength={48}
              value={card.note}
              onChange={(e) => update({ note: e.target.value })}
            />
          </label>
          <label>
            Signature
            <input
              maxLength={26}
              value={card.from}
              onChange={(e) => update({ from: e.target.value })}
            />
          </label>
        </aside>
      </div>
    </div>
  );
}
