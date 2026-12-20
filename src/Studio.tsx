import Designer from "./Designer";
import { useState, useEffect, useRef } from "react";
import {
  tables,
  backgrounds,
  backgroundNames,
  shapes,
  library,
  sample,
  piece,
  source,
  photo,
  link,
  themes,
  type Card,
} from "./card";
import Viewer, { Stage, bindings } from "./Viewer";
import {
  Eye,
  Send,
  ArrowLeft,
  ArrowRight,
  Palette,
  Shapes,
  Type,
  Wand2,
  BookOpen,
  Undo2,
  Redo2,
  Copy,
  Trash2,
  RotateCcw,
  RotateCw,
  Minus,
  Plus,
  ChevronUp,
  ChevronDown,
  Dices,
  ImagePlus,
  Check,
  X,
  Download,
  Snowflake,
  Sparkles,
  Wind,
} from "lucide-react";

type Item = Card["items"][number];
const steps = [
  ["scene", "Scene", Palette, "Set the stage"],
  ["stickers", "Stickers", Shapes, "Add cutouts"],
  ["words", "Words", Type, "Write a message"],
  ["opening", "Opening", BookOpen, "Cover & motion"],
  ["magic", "Magic", Wand2, "Describe a change"],
] as const;
type Step = (typeof steps)[number][0];
const greetings = [
  "Merry Christmas!",
  "Happy Holidays!",
  "Warmest wishes",
  "Ho ho ho!",
  "Joy to you",
  "Let it snow!",
];
const signatures = ["With love", "Hugs & cocoa", "Your Secret Santa", "xoxo"];
const label = (item: Item) => (library[item.src] ? item.src : "Photo");
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

function Counter({ value, max }: { value: string; max: number }) {
  return (
    <span className={"count" + (value.length > max * 0.85 ? " near" : "")}>
      {value.length}/{max}
    </span>
  );
}

export default function Studio({
  home,
  preset,
}: {
  home: () => void;
  preset?: Partial<Card>;
}) {
  const [draft] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("postspell-draft") || "null");
    } catch {
      return null;
    }
  });
  const [used, count] = useState<number>(draft?.used ?? 0);
  const [card, set] = useState<Card>(() => ({
    ...(draft?.card ?? sample),
    ...preset,
  }));
  const [active, select] = useState(-1),
    [tab, open] = useState<Step>("scene"),
    [preview, play] = useState(false),
    [url, share] = useState(""),
    [status, say] = useState(""),
    [dropping, hover] = useState(false);
  const latest = useRef(card);
  latest.current = card;

  // Undo history. Bursts of edits (dragging, sliders, typing) merge into one step.
  const past = useRef<Card[]>([]),
    future = useRef<Card[]>([]),
    stamp = useRef(0);
  const [, rerender] = useState(0);
  function record(force = false) {
    const now = Date.now();
    if (force || now - stamp.current > 700) {
      past.current.push(latest.current);
      if (past.current.length > 80) past.current.shift();
      future.current = [];
      rerender((n) => n + 1);
    }
    stamp.current = now;
  }
  function travel(from: typeof past, to: typeof past) {
    const next = from.current.pop();
    if (!next) return;
    to.current.push(latest.current);
    stamp.current = 0;
    set(next);
    select((a) => (a < next.items.length ? a : -1));
    share("");
    rerender((n) => n + 1);
  }
  const undo = () => travel(past, future),
    redo = () => travel(future, past);

  useEffect(() => {
    try {
      sessionStorage.setItem("postspell-draft", JSON.stringify({ card, used }));
    } catch {
      say("Draft too large for this tab. Keep it open while editing.");
    }
  }, [card, used]);

  function apply(next: Card, charge: boolean) {
    if (latest.current !== card || (used >= 5 && charge)) return;
    if (next !== card) record(true);
    set(next);
    select(-1);
    share("");
    say("");
    if (charge) count((n) => n + 1);
  }
  function update(change: Partial<Card>) {
    record();
    set((c) => ({ ...c, ...change }));
    share("");
    say("");
  }
  function edit(index: number, changes: Partial<Item>) {
    update({
      items: card.items.map((item, i) =>
        i === index ? { ...item, ...changes } : item,
      ),
    });
  }
  function add(src: string, x?: number, y?: number) {
    if (card.items.length >= 24) return say("Up to 24 cutouts per card.");
    const n = card.items.length;
    record(true);
    select(n);
    update({
      items: [
        ...card.items,
        piece(src, x ?? 28 + ((n * 23) % 46), y ?? 38 + ((n * 17) % 36)),
      ],
    });
  }
  function remove(index: number) {
    record(true);
    update({ items: card.items.filter((_, i) => i !== index) });
    select(-1);
  }
  function duplicate(index: number) {
    if (card.items.length >= 24) return say("Up to 24 cutouts per card.");
    const item = card.items[index];
    record(true);
    update({
      items: [
        ...card.items,
        { ...item, x: clamp(item.x + 6, 5, 95), y: clamp(item.y + 4, 5, 95) },
      ],
    });
    select(card.items.length);
  }
  function reorder(index: number, by: number) {
    const to = index + by;
    if (to < 0 || to >= card.items.length) return;
    const items = [...card.items];
    [items[index], items[to]] = [items[to], items[index]];
    record(true);
    update({ items });
    select(to);
  }
  function surprise() {
    const pick = (n: number) => Math.floor(Math.random() * n);
    update({
      table: pick(tables.length),
      background: pick(backgrounds.length),
      shape: pick(shapes.length),
      color: pick(bindings.length),
      weather: pick(3),
    });
  }

  // Keyboard shortcuts for the selected cutout and history.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const t = e.target as HTMLElement;
    if (preview || t.closest("input,textarea,select,[contenteditable]")) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "z") {
      e.preventDefault();
      return e.shiftKey ? redo() : undo();
    }
    if (mod && e.key.toLowerCase() === "y") return (e.preventDefault(), redo());
    const item = card.items[active];
    if (!item) return;
    const step = e.shiftKey ? 5 : 1;
    const nudge: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (nudge[e.key]) {
      e.preventDefault();
      const [dx, dy] = nudge[e.key];
      edit(active, {
        x: clamp(item.x + dx, 5, 95),
        y: clamp(item.y + dy, 5, 95),
      });
    } else if (e.key === "Delete" || e.key === "Backspace") remove(active);
    else if (e.key === "Escape") select(-1);
    else if (mod && e.key.toLowerCase() === "d") {
      e.preventDefault();
      duplicate(active);
    } else if (e.key === "[" || e.key === "]")
      edit(active, {
        angle: clamp(item.angle + (e.key === "]" ? 15 : -15), -180, 180),
      });
    else if (e.key === "+" || e.key === "=" || e.key === "-")
      edit(active, {
        size: clamp(item.size + (e.key === "-" ? -3 : 3), 7, 70),
      });
  };
  useEffect(() => {
    const listen = (e: KeyboardEvent) => keys.current(e);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  const current = card.items[active];
  const index = steps.findIndex((s) => s[0] === tab);
  if (preview) return <Viewer card={card} close={() => play(false)} />;
  return (
    <div className="studio">
      <div className="bar">
        <button className="chip" onClick={home}>
          <ArrowLeft /> <span>PostSpell</span>
        </button>
        <div className="title">
          <Sparkles size={16} />
          <span>{card.title || "Untitled card"}</span>
        </div>
        <div className="group">
          <button
            className="icon"
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            disabled={!past.current.length}
            onClick={undo}
          >
            <Undo2 />
          </button>
          <button
            className="icon"
            aria-label="Redo"
            title="Redo (Ctrl+Shift+Z)"
            disabled={!future.current.length}
            onClick={redo}
          >
            <Redo2 />
          </button>
          <button
            className="chip"
            aria-label="Preview"
            onClick={() => play(true)}
          >
            <Eye /> <span>Preview</span>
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
        </div>
      </div>
      {(url || status) && (
        <div className="share">
          {url && (
            <>
              <strong>Your card is ready ✦</strong>
              <input
                aria-label="Card link"
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
              />
              <button
                className="chip"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    say("Copied! Paste it anywhere.");
                  } catch {
                    say("Select and copy the link above.");
                  }
                }}
              >
                <Copy /> Copy link
              </button>
              <a
                className="chip"
                href={"https://wa.me/?text=" + encodeURIComponent(url)}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </>
          )}
          {status && <span className="say">{status}</span>}
          <button
            className="icon"
            aria-label="Close"
            onClick={() => (share(""), say(""))}
          >
            <X />
          </button>
        </div>
      )}
      <div className="workspace">
        <nav className="rail" aria-label="Editor sections">
          {steps.map(([id, name, Icon], i) => (
            <button
              key={id}
              aria-current={tab === id ? "step" : undefined}
              onClick={() => open(id)}
            >
              <b>{i + 1}</b>
              <Icon />
              <span>{name}</span>
            </button>
          ))}
        </nav>
        <section
          className={"canvas" + (dropping ? " dropping" : "")}
          style={{ backgroundImage: tables[card.table][1] }}
          onPointerDown={(e) => {
            if (!(e.target as Element).closest(".piece, .dock")) select(-1);
          }}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes("text/postspell")) {
              e.preventDefault();
              hover(true);
            }
          }}
          onDragLeave={() => hover(false)}
          onDrop={(e) => {
            hover(false);
            const name = e.dataTransfer.getData("text/postspell");
            const box = e.currentTarget
              .querySelector(".paper")
              ?.getBoundingClientRect();
            if (!name || !box) return;
            e.preventDefault();
            add(
              name,
              clamp(((e.clientX - box.left) / box.width) * 100, 5, 95),
              clamp(((e.clientY - box.top) / box.height) * 100, 5, 95),
            );
          }}
        >
          <Stage
            card={card}
            active={active}
            select={(n) => {
              stamp.current = 0;
              select(n);
            }}
            move={(i, x, y) => edit(i, { x, y })}
          />
          {current ? (
            <div className="dock" role="toolbar" aria-label="Cutout tools">
              <img src={source(current.src)} alt="" />
              <button
                className="icon"
                title="Smaller (-)"
                aria-label="Smaller"
                onClick={() =>
                  edit(active, { size: clamp(current.size - 3, 7, 70) })
                }
              >
                <Minus />
              </button>
              <button
                className="icon"
                title="Bigger (+)"
                aria-label="Bigger"
                onClick={() =>
                  edit(active, { size: clamp(current.size + 3, 7, 70) })
                }
              >
                <Plus />
              </button>
              <i className="sep" />
              <button
                className="icon"
                title="Rotate left ([)"
                aria-label="Rotate left"
                onClick={() =>
                  edit(active, { angle: clamp(current.angle - 15, -180, 180) })
                }
              >
                <RotateCcw />
              </button>
              <button
                className="icon"
                title="Rotate right (])"
                aria-label="Rotate right"
                onClick={() =>
                  edit(active, { angle: clamp(current.angle + 15, -180, 180) })
                }
              >
                <RotateCw />
              </button>
              <i className="sep" />
              <button
                className="icon"
                title="Bring forward"
                aria-label="Bring forward"
                disabled={active === card.items.length - 1}
                onClick={() => reorder(active, 1)}
              >
                <ChevronUp />
              </button>
              <button
                className="icon"
                title="Send backward"
                aria-label="Send backward"
                disabled={active === 0}
                onClick={() => reorder(active, -1)}
              >
                <ChevronDown />
              </button>
              <button
                className="icon"
                title="Duplicate (Ctrl+D)"
                aria-label="Duplicate"
                onClick={() => duplicate(active)}
              >
                <Copy />
              </button>
              <button
                className="icon danger"
                title="Delete (Del)"
                aria-label="Delete cutout"
                onClick={() => remove(active)}
              >
                <Trash2 />
              </button>
              <button
                className="icon ok"
                title="Done (Esc)"
                aria-label="Deselect"
                onClick={() => select(-1)}
              >
                <Check />
              </button>
            </div>
          ) : (
            <p className="hint">
              Tip: click a cutout to edit it · drag to move · drop stickers from
              the tray
            </p>
          )}
        </section>
        <div className="panel">
          {current && (
            <fieldset className="inspector">
              <div className="legend">
                <img src={source(current.src)} alt="" /> Editing{" "}
                {label(current)}
              </div>
              <label>
                <span>
                  Size <output>{current.size}%</output>
                </span>
                <input
                  type="range"
                  min="7"
                  max="70"
                  value={current.size}
                  onChange={(e) => edit(active, { size: +e.target.value })}
                />
              </label>
              <label>
                <span>
                  Rotation <output>{current.angle}°</output>
                </span>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={current.angle}
                  onChange={(e) => edit(active, { angle: +e.target.value })}
                />
              </label>
              <label className="secret">
                <span>
                  🎁 Hidden note · revealed when tapped
                  <Counter value={current.secret} max={130} />
                </span>
                <input
                  placeholder="Write a tiny surprise…"
                  maxLength={130}
                  value={current.secret}
                  onChange={(e) => edit(active, { secret: e.target.value })}
                />
              </label>
              <div className="split">
                <a
                  className="chip"
                  download={
                    library[current.src] ? current.src + ".png" : "photo.webp"
                  }
                  href={source(current.src)}
                >
                  <Download /> Export
                </a>
                <button
                  className="chip"
                  aria-label="Done editing"
                  onClick={() => select(-1)}
                >
                  <Check /> Done
                </button>
              </div>
            </fieldset>
          )}

          <div className="sheet" key={tab}>
            <header>
              <small>
                Step {index + 1} of {steps.length}
              </small>
              <h2>{steps[index][3]}</h2>
            </header>

            {tab === "scene" && (
              <>
                <div className="head">
                  <h4>Quick looks</h4>
                  <button className="chip small" onClick={surprise}>
                    <Dices /> Surprise me
                  </button>
                </div>
                <div className="looks">
                  {themes.map((t) => {
                    const on = Object.entries(t.style).every(
                      ([k, v]) => card[k as keyof Card] === v,
                    );
                    return (
                      <button
                        key={t.name}
                        aria-pressed={on}
                        onClick={() => update(t.style)}
                        style={
                          {
                            backgroundImage:
                              backgrounds[t.style.background] +
                              "," +
                              tables[t.style.table][1],
                            "--ink": bindings[t.style.color][1],
                          } as React.CSSProperties
                        }
                      >
                        <span>{t.name}</span>
                      </button>
                    );
                  })}
                </div>
                <h4>Card backdrop</h4>
                <div className="swatches">
                  {backgrounds.map((bg, i) => (
                    <button
                      key={bg}
                      aria-label={backgroundNames[i]}
                      aria-pressed={card.background === i}
                      onClick={() => update({ background: i })}
                    >
                      <span style={{ backgroundImage: bg }} />
                      {backgroundNames[i]}
                    </button>
                  ))}
                </div>
                <h4>Tabletop</h4>
                <div className="swatches">
                  {tables.map(([name, paint], i) => (
                    <button
                      key={name}
                      aria-label={name + " tabletop"}
                      aria-pressed={card.table === i}
                      onClick={() => update({ table: i })}
                    >
                      <span style={{ backgroundImage: paint }} />
                      {name}
                    </button>
                  ))}
                </div>
                <h4>Paper shape</h4>
                <div className="segmented">
                  {shapes.map((s, i) => (
                    <button
                      key={s}
                      aria-pressed={card.shape === i}
                      onClick={() => update({ shape: i })}
                    >
                      <i className={"glyph shape" + i} />
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}

            {tab === "stickers" && (
              <>
                <p className="note">Click to add, or drag onto the card.</p>
                <div className="tray">
                  {Object.entries(library).map(([name, src]) => (
                    <button
                      key={name}
                      draggable
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/postspell", name)
                      }
                      onClick={() => add(name)}
                    >
                      <img src={src} alt={name} draggable={false} />
                      <span>{name}</span>
                    </button>
                  ))}
                  <label className="upload">
                    <ImagePlus />
                    <span>Your photo</span>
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
                </div>
                <div className="head">
                  <h4>Layers</h4>
                  <span className="count">{card.items.length}/24</span>
                </div>
                {card.items.length ? (
                  <ol className="layers">
                    {card.items
                      .map((item, i) => ({ item, i }))
                      .reverse()
                      .map(({ item, i }) => (
                        <li
                          key={i}
                          className={active === i ? "on" : ""}
                          onClick={() => select(i)}
                        >
                          <img src={source(item.src)} alt="" />
                          <span>
                            {label(item)}
                            {item.secret && <em> · 🎁 note</em>}
                          </span>
                          <button
                            className="icon"
                            aria-label={"Bring " + label(item) + " forward"}
                            disabled={i === card.items.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              reorder(i, 1);
                            }}
                          >
                            <ChevronUp />
                          </button>
                          <button
                            className="icon"
                            aria-label={"Send " + label(item) + " backward"}
                            disabled={i === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              reorder(i, -1);
                            }}
                          >
                            <ChevronDown />
                          </button>
                          <button
                            className="icon danger"
                            aria-label={"Remove " + label(item)}
                            onClick={(e) => {
                              e.stopPropagation();
                              remove(i);
                            }}
                          >
                            <Trash2 />
                          </button>
                        </li>
                      ))}
                  </ol>
                ) : (
                  <p className="note">
                    The stage is empty. Add a cutout above.
                  </p>
                )}
                <details className="keys">
                  <summary>Keyboard shortcuts</summary>
                  <p>
                    <kbd>←↑↓→</kbd> nudge (<kbd>Shift</kbd> for more) ·{" "}
                    <kbd>+</kbd>/<kbd>-</kbd> size · <kbd>[</kbd>/<kbd>]</kbd>{" "}
                    rotate · <kbd>Ctrl D</kbd> duplicate · <kbd>Del</kbd> remove
                    · <kbd>Ctrl Z</kbd> undo · <kbd>Esc</kbd> deselect
                  </p>
                </details>
              </>
            )}

            {tab === "words" && (
              <>
                <label className="field">
                  <span>
                    Greeting <Counter value={card.note} max={48} />
                  </span>
                  <input
                    maxLength={48}
                    value={card.note}
                    onChange={(e) => update({ note: e.target.value })}
                  />
                </label>
                <div className="pills">
                  {greetings.map((g) => (
                    <button
                      key={g}
                      aria-pressed={card.note === g}
                      onClick={() => update({ note: g })}
                    >
                      {g}
                    </button>
                  ))}
                </div>
                <label className="field">
                  <span>
                    Signature <Counter value={card.from} max={26} />
                  </span>
                  <input
                    maxLength={26}
                    value={card.from}
                    onChange={(e) => update({ from: e.target.value })}
                  />
                </label>
                <div className="pills">
                  {signatures.map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        const name = card.from
                          .split(",")
                          .slice(1)
                          .join(",")
                          .trim();
                        update({
                          from: (name ? g + ", " + name : g).slice(0, 26),
                        });
                      }}
                    >
                      {g}…
                    </button>
                  ))}
                </div>
                <label className="field">
                  <span>
                    Cover inscription <Counter value={card.title} max={36} />
                  </span>
                  <input
                    maxLength={36}
                    placeholder="For you"
                    value={card.title}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                </label>
                <p className="note">
                  Want secret messages? Select any cutout and fill in its hidden
                  note.
                </p>
              </>
            )}

            {tab === "opening" && (
              <>
                <h4>Binding colour · {bindings[card.color][0]}</h4>
                <div className="inks">
                  {bindings.map(([name, ink], i) => (
                    <button
                      key={name}
                      title={name}
                      aria-label={name}
                      aria-pressed={card.color === i}
                      style={{ "--ink": ink } as React.CSSProperties}
                      onClick={() => update({ color: i })}
                    >
                      <span />
                      {name}
                    </button>
                  ))}
                </div>
                <h4>Atmosphere</h4>
                <div className="segmented">
                  {[
                    ["Still", Wind],
                    ["Snow", Snowflake],
                    ["Fireflies", Sparkles],
                  ].map(([name, Icon], i) => {
                    const I = Icon as typeof Wind;
                    return (
                      <button
                        key={i}
                        aria-pressed={card.weather === i}
                        onClick={() => update({ weather: i })}
                      >
                        <I />
                        {name as string}
                      </button>
                    );
                  })}
                </div>
                <h4>Opening speed</h4>
                <div className="segmented">
                  {[0.65, 1, 1.5].map((speed, i) => (
                    <button
                      key={speed}
                      aria-pressed={card.speed === speed}
                      onClick={() => update({ speed })}
                    >
                      <span className="speed">{"›".repeat(i + 1)}</span>
                      {["Slow", "Classic", "Quick"][i]}
                    </button>
                  ))}
                </div>
                <button className="chip wide" onClick={() => play(true)}>
                  <Eye /> Watch it unfold
                </button>
              </>
            )}

            {tab === "magic" && (
              <Designer
                card={card}
                used={used}
                apply={apply}
                reset={() => {
                  apply(structuredClone(sample), false);
                  count(0);
                }}
              />
            )}

            <footer className="stepper">
              <button
                className="chip"
                disabled={index === 0}
                onClick={() => open(steps[index - 1][0])}
              >
                <ArrowLeft /> Back
              </button>
              {index < steps.length - 1 ? (
                <button
                  className="chip next"
                  onClick={() => open(steps[index + 1][0])}
                >
                  {steps[index + 1][1]} <ArrowRight />
                </button>
              ) : (
                <button className="gold" onClick={() => play(true)}>
                  <Eye /> Preview
                </button>
              )}
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
