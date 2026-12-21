import { lazy, Suspense } from "react";
const MiniBook = lazy(() => import("./PopBook"));
import { Cover, covers, emblems } from "./Cover";
import { BookOpen, Layers } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import {
  Eye,
  Send,
  ArrowLeft,
  ArrowRight,
  LayoutTemplate,
  Image as ImageIcon,
  Sticker,
  Camera,
  Gift,
  Type,
  StickyNote,
  PackageCheck,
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
  FlipHorizontal2,
  Check,
  X,
  FolderOpen,
  Images,
} from "lucide-react";
import {
  tables,
  shapes,
  templates,
  frames,
  fonts,
  depths,
  weathers,
  layer,
  blank,
  photo,
  link,
  hasLocalImages,
  backdrop,
  type Card,
  type Layer,
} from "./card";
import {
  stickerSets,
  sticker,
  wraps,
  present,
  textures,
  patterns,
  scenes,
  windowShapes,
  windowMask,
  stickerName,
  isSticker,
} from "./art";
import { Stage } from "./Stage";
import Viewer from "./Viewer";
import ColorWheel from "./ColorWheel";

const steps = [
  ["start", "Start", LayoutTemplate, "Choose a shape & template"],
  ["cover", "Cover", BookOpen, "Design the cover"],
  ["backdrop", "Backdrop", ImageIcon, "Paint the background"],
  ["stickers", "Stickers", Sticker, "Decorate"],
  ["photos", "Photos", Camera, "Add your pictures"],
  ["presents", "Presents", Gift, "Hide little presents"],
  ["words", "Words", Type, "Write something"],
  ["layers", "Layers", Layers, "Arrange the layers"],
  ["finish", "Finish", PackageCheck, "Wrap it up"],
] as const;
type Step = (typeof steps)[number][0];
const phrases = [
  "Merry Christmas",
  "Happy New Year",
  "Happy Birthday!",
  "Thank you",
  "Love you",
  "Thinking of you",
  "Cheers!",
  "xoxo",
];
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
const label = (item: Layer) =>
  item.kind === "text"
    ? "“" +
      (item.src.length > 16 ? item.src.slice(0, 15) + "…" : item.src) +
      "”"
    : item.kind === "gift"
      ? "Present"
      : item.kind === "photo"
        ? "Photo"
        : stickerName(item.src);
const thumb = (item: Layer) =>
  item.kind === "gift"
    ? present(item.src, item.tint)[0]
    : item.kind === "photo"
      ? item.src
      : item.kind === "sticker"
        ? sticker(item.src, item.tint)
        : "";
const KEY = "postspell-draft-v2";

function Counter({ value, max }: { value: string; max: number }) {
  return (
    <span className={"count" + (value.length > max * 0.85 ? " near" : "")}>
      {value.length}/{max}
    </span>
  );
}

export default function Studio({
  home,
  start,
}: {
  home: () => void;
  start?: Card;
}) {
  const [card, set] = useState<Card>(() => {
    if (start) return structuredClone(start);
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved?.v === 2) return saved;
    } catch {
      /* ignore */
    }
    return blank(0);
  });
  const [active, select] = useState(-1),
    [tab, open] = useState<Step>("start"),
    [preview, play] = useState(false),
    [url, share] = useState(""),
    [status, say] = useState(""),
    [occasion, filter] = useState("All"),
    [stickerSet, pickSet] = useState("px"),
    [frame, chooseFrame] = useState(1),
    [dropping, hover] = useState(false);
  const latest = useRef(card);
  latest.current = card;

  // History: bursts of edits (dragging, sliders, typing) merge into one undo step.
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

  function saveDraft() {
    try {
      localStorage.setItem(KEY, JSON.stringify(latest.current));
    } catch {
      say(
        "This draft is too big to save in the browser. Keep the tab open while you work.",
      );
    }
  }
  useEffect(() => {
    const timer = setTimeout(saveDraft, 180);
    return () => clearTimeout(timer);
  }, [card]);
  useEffect(() => {
    addEventListener("pagehide", saveDraft);
    return () => {
      removeEventListener("pagehide", saveDraft);
      saveDraft();
    };
  }, []);

  function update(change: Partial<Card>, force = false) {
    record(force);
    set((c) => ({ ...c, ...change }));
    share("");
  }
  function edit(index: number, changes: Partial<Layer>) {
    update({
      items: latest.current.items.map((item, i) =>
        i === index ? { ...item, ...changes } : item,
      ),
    });
  }
  function add(item: Layer) {
    if (latest.current.items.length >= 40)
      return say("Up to 40 things per card.");
    record(true);
    select(latest.current.items.length);
    update({ items: [...latest.current.items, item] });
  }
  const spot = (n = latest.current.items.length) => [
    26 + ((n * 23) % 48),
    34 + ((n * 17) % 40),
  ];
  function addSticker(src: string, x?: number, y?: number) {
    const [sx, sy] = spot();
    add(
      layer(
        "sticker",
        src,
        x ?? sx,
        y ?? sy,
        src.startsWith("sb:tape") ? 30 : 20,
      ),
    );
  }
  async function addPhotos(files: FileList | File[], x?: number, y?: number) {
    for (const f of [...files]
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, 6)) {
      try {
        const [sx, sy] = spot();
        const src = await photo(f);
        add(
          layer("photo", src, x ?? sx, y ?? sy, frame === 4 ? 16 : 26, {
            frame,
            caption: frame === 1 ? "" : undefined,
            angle: frame === 2 ? -4 : frame === 1 ? 3 : 0,
          }),
        );
      } catch {
        say("That picture couldn't be opened. Try a JPG or PNG.");
      }
    }
  }
  function addGift(src: string) {
    const [sx, sy] = spot();
    add(layer("gift", src, sx, sy, 13, { depth: 1, secret: "" }));
  }
  function addNote() {
    const [sx, sy] = spot();
    add(
      layer("text", "Write your note here…", sx, sy, 3.4, {
        depth: 2,
        font: 1,
        frame: 1,
        angle: -3,
      }),
    );
  }
  function addText(words = "Your words") {
    add(
      layer(
        "text",
        words,
        50,
        30 + ((latest.current.items.length * 11) % 40),
        8,
        {
          depth: 3,
          font: 1,
        },
      ),
    );
  }
  function remove(index: number) {
    record(true);
    update({ items: latest.current.items.filter((_, i) => i !== index) });
    select(-1);
  }
  function duplicate(index: number) {
    const item = latest.current.items[index];
    add({
      ...item,
      x: clamp(item.x + 6, 0, 100),
      y: clamp(item.y + 5, 0, 100),
    });
  }

  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files ?? [])];
      if (files.length && !(e.target as HTMLElement).closest("input,textarea"))
        addPhotos(files);
    };
    addEventListener("paste", paste);
    return () => removeEventListener("paste", paste);
  });

  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const t = e.target as HTMLElement;
    if (
      preview ||
      t.closest("input,textarea,select,[contenteditable],[role=dialog]")
    )
      return;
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
        x: clamp(item.x + dx, 0, 100),
        y: clamp(item.y + dy, 0, 100),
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
        size: clamp(item.size + (e.key === "-" ? -2 : 2), 3, 80),
      });
  };
  useEffect(() => {
    const listen = (e: KeyboardEvent) => keys.current(e);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  const picker = useRef<HTMLInputElement>(null);
  const order = card.items
    .map((_, i) => i)
    .sort((a, b) => card.items[b].depth - card.items[a].depth || b - a);
  function reorder(from: number, depth: number, to?: number) {
    if (!card.items[from] || from === to) return;
    const sorted = order.slice().reverse();
    const index = to === undefined ? sorted.length : sorted.indexOf(to);
    const items = sorted.filter((i) => i !== from).map((i) => card.items[i]);
    items.splice(index, 0, { ...card.items[from], depth });
    update({ items }, true);
    select(Math.min(index, items.length - 1));
  }
  const current = tab === "cover" ? undefined : card.items[active];
  const index = steps.findIndex((s) => s[0] === tab);
  const giftCount = card.items.filter((i) => i.kind === "gift").length;
  const quiet = card.items.filter(
    (i) => i.kind === "gift" && !i.secret?.trim(),
  ).length;
  const bgKind = card.bg.split(":")[0];
  const upload = (onFiles: (f: FileList) => void, multiple = true) => (
    <div className="pickers">
      <label className="pick">
        <Images />
        <span>
          <b>Photo gallery</b>
          <small>Camera roll & albums</small>
        </span>
        <input
          hidden
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={(e) => {
            if (e.target.files) onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <label className="pick">
        <FolderOpen />
        <span>
          <b>Files</b>
          <small>JPG, PNG, WebP, GIF</small>
        </span>
        <input
          hidden
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif"
          multiple={multiple}
          onChange={(e) => {
            if (e.target.files) onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );

  if (preview) return <Viewer card={card} close={() => play(false)} />;
  return (
    <div className="studio">
      <div className="bar">
        <button className="chip" onClick={home}>
          <ArrowLeft /> <span>Home</span>
        </button>
        <div className="title">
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
            className="berry"
            onClick={() => {
              const url = link(card);
              if (url.length > 15900)
                return say(
                  "This design is too large to share. Shorten a note or remove a few pieces.",
                );
              share(url);
              say(
                hasLocalImages(card)
                  ? "Photos stay on your device, so this link leaves them out."
                  : quiet
                    ? `${quiet} present${quiet > 1 ? "s have" : " has"} no message yet.`
                    : "",
              );
            }}
          >
            <Send /> Send
          </button>
        </div>
      </div>
      {(url || status) && (
        <div className="share">
          {url && (
            <>
              <strong>Your card is ready</strong>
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
                    say("Copied. Paste it in a message.");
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
          {steps.map(([id, name, Icon]) => (
            <button
              key={id}
              aria-current={tab === id ? "step" : undefined}
              onClick={() => {
                select(-1);
                open(id);
              }}
            >
              <Icon />
              <span>{name}</span>
            </button>
          ))}
        </nav>
        <section
          className={"canvas" + (dropping ? " dropping" : "")}
          style={{ background: tables[card.table][1] }}
          onPointerDown={(e) => {
            if (!(e.target as Element).closest(".item, .dock")) select(-1);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            hover(true);
          }}
          onDragLeave={() => hover(false)}
          onDrop={(e) => {
            e.preventDefault();
            hover(false);
            const box = e.currentTarget
              .querySelector(".card")
              ?.getBoundingClientRect();
            if (!box) return;
            const x = clamp(((e.clientX - box.left) / box.width) * 100, 0, 100),
              y = clamp(((e.clientY - box.top) / box.height) * 100, 0, 100);
            const id = e.dataTransfer.getData("text/postspell");
            if (id && isSticker(id)) addSticker(id, x, y);
            else if (e.dataTransfer.files.length)
              addPhotos(e.dataTransfer.files, x, y);
          }}
        >
          <div
            className={
              card.mode === "stage" && tab === "start" ? "fit liveBook" : "fit"
            }
            style={
              { "--ratio": shapes[card.shape].ratio } as React.CSSProperties
            }
          >
            {card.mode === "stage" && tab === "start" ? (
              <Suspense fallback={<p>Opening your book…</p>}>
                <MiniBook card={card} embedded />
              </Suspense>
            ) : tab === "cover" ? (
              <div
                className="coverDemo card"
                style={{ aspectRatio: shapes[card.shape].ratio }}
              >
                <Stage card={card} />
                <div className="cover">
                  <Cover card={card} open={() => play(true)} />
                </div>
              </div>
            ) : (
              <Stage
                card={card}
                edit={{
                  active,
                  select: (n) => {
                    stamp.current = 0;
                    select(n);
                  },
                  change: edit,
                }}
              />
            )}
          </div>
          {current ? (
            <div
              className="dock"
              role="toolbar"
              aria-label="Selected item tools"
            >
              <button
                className="icon"
                title="Smaller (-)"
                aria-label="Smaller"
                onClick={() =>
                  edit(active, { size: clamp(current.size - 2, 3, 80) })
                }
              >
                <Minus />
              </button>
              <button
                className="icon"
                title="Bigger (+)"
                aria-label="Bigger"
                onClick={() =>
                  edit(active, { size: clamp(current.size + 2, 3, 80) })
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
              <button
                className="icon"
                title="Flip"
                aria-label="Flip"
                onClick={() => edit(active, { flip: !current.flip })}
              >
                <FlipHorizontal2 />
              </button>
              <i className="sep" />
              <button
                className="icon"
                title="Nearer paper layer"
                aria-label="Move nearer"
                disabled={current.depth === 3}
                onClick={() => edit(active, { depth: current.depth + 1 })}
              >
                <ChevronUp />
              </button>
              <button
                className="icon"
                title="Further paper layer"
                aria-label="Move further back"
                disabled={current.depth === 0}
                onClick={() => edit(active, { depth: current.depth - 1 })}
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
                aria-label="Delete item"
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
              {tab === "start" && card.mode === "stage"
                ? "Drag to rotate · Preview to unfold"
                : tab === "cover"
                  ? "Tap the cover to preview"
                  : "Drag to move · corner dot resizes · top dot turns"}
            </p>
          )}
        </section>

        <div className="panel">
          {current && (
            <fieldset className="inspector">
              <div className="legend">
                {thumb(current) ? (
                  <img src={thumb(current)} alt="" />
                ) : (
                  <Type />
                )}
                <span>{label(current)}</span>
                <button
                  className="icon"
                  aria-label="Done editing"
                  onClick={() => select(-1)}
                >
                  <X />
                </button>
              </div>
              {current.kind === "text" && (
                <>
                  <textarea
                    aria-label="Text"
                    rows={2}
                    maxLength={current.frame === 1 ? 200 : 80}
                    value={current.src}
                    onChange={(e) => edit(active, { src: e.target.value })}
                  />
                  <div className="fonts">
                    {fonts.map((f, i) => (
                      <button
                        key={f.name}
                        aria-pressed={(current.font ?? 0) === i}
                        style={{ fontFamily: f.css }}
                        onClick={() => edit(active, { font: i })}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {current.kind === "gift" && (
                <>
                  <label className="field">
                    <span>
                      Secret message{" "}
                      <Counter value={current.secret ?? ""} max={200} />
                    </span>
                    <textarea
                      autoFocus={!current.secret}
                      rows={3}
                      maxLength={200}
                      placeholder="What's inside? e.g. “Coffee date on me”"
                      value={current.secret ?? ""}
                      onChange={(e) => edit(active, { secret: e.target.value })}
                    />
                  </label>
                  <div className="wraps small">
                    {wraps.map((w) => (
                      <button
                        key={w.id}
                        aria-pressed={current.src === w.id}
                        aria-label={w.name}
                        onClick={() => edit(active, { src: w.id })}
                      >
                        <img src={present(w.id)[0]} alt="" />
                        <img className="lid" src={present(w.id)[1]} alt="" />
                      </button>
                    ))}
                  </div>
                </>
              )}
              {current.kind === "photo" && (
                <>
                  <div className="frames">
                    {frames.map((f, i) => (
                      <button
                        key={f}
                        aria-pressed={(current.frame ?? 1) === i}
                        onClick={() => edit(active, { frame: i })}
                      >
                        <i className={"mini f" + i} />
                        {f}
                      </button>
                    ))}
                  </div>
                  <label className="chip">
                    Replace picture
                    <input
                      hidden
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f)
                          try {
                            edit(active, { src: await photo(f) });
                          } catch {
                            say("Unable to read that photo.");
                          }
                      }}
                    />
                  </label>
                  {current.frame === 1 && (
                    <label className="field">
                      <span>
                        Caption{" "}
                        <Counter value={current.caption ?? ""} max={30} />
                      </span>
                      <input
                        maxLength={30}
                        placeholder="Winter 2026"
                        value={current.caption ?? ""}
                        onChange={(e) =>
                          edit(active, { caption: e.target.value })
                        }
                      />
                    </label>
                  )}
                  {current.frame === 4 && (
                    <div className="strip">
                      {(current.more ?? []).map((m, n) => (
                        <button
                          key={n}
                          aria-label="Remove photo from strip"
                          onClick={() =>
                            edit(active, {
                              more: current.more!.filter((_, k) => k !== n),
                            })
                          }
                        >
                          <img src={m} alt="" />
                          <X />
                        </button>
                      ))}
                      {(current.more?.length ?? 0) < 2 && (
                        <label className="pick tiny">
                          <Plus /> Add to strip
                          <input
                            hidden
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              e.target.value = "";
                              if (f)
                                edit(active, {
                                  more: [
                                    ...(current.more ?? []),
                                    await photo(f, 600),
                                  ],
                                });
                            }}
                          />
                        </label>
                      )}
                    </div>
                  )}
                </>
              )}
              <div className="sliders">
                <label>
                  <span>
                    Size <output>{Math.round(current.size)}</output>
                  </span>
                  <input
                    type="range"
                    min="3"
                    max={current.kind === "text" ? 24 : 80}
                    step="0.5"
                    value={current.size}
                    onChange={(e) => edit(active, { size: +e.target.value })}
                  />
                </label>
                <label>
                  <span>
                    Turn <output>{current.angle}°</output>
                  </span>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={current.angle}
                    onChange={(e) => edit(active, { angle: +e.target.value })}
                  />
                </label>
              </div>
              <div className="depthPick" role="group" aria-label="Paper layer">
                <span>Paper layer</span>
                <div>
                  {depths.map((d, i) => (
                    <button
                      key={d}
                      aria-pressed={current.depth === i}
                      title={d}
                      onClick={() => edit(active, { depth: i })}
                    >
                      <i style={{ "--d": i } as React.CSSProperties} />
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <ColorWheel
                label={
                  current.kind === "text"
                    ? "Text colour"
                    : current.kind === "photo"
                      ? "Frame colour"
                      : current.kind === "gift"
                        ? "Wrapping colour"
                        : "Tint"
                }
                value={current.tint ?? ""}
                allowNone
                onChange={(tint) => edit(active, { tint })}
              />
            </fieldset>
          )}

          <div className="sheet" key={tab}>
            <header>
              <small>
                Step {index + 1} of {steps.length}
              </small>
              <h2>{steps[index][3]}</h2>
            </header>

            {tab === "cover" && (
              <>
                <h4>Cover design</h4>
                <div className="pills">
                  {covers.map((s, i) => (
                    <button
                      key={s}
                      aria-pressed={(card.cover ?? 0) === i}
                      onClick={() =>
                        update({ cover: i, coverArt: undefined }, true)
                      }
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <label className="field">
                  <span>Cover title</span>
                  <input
                    maxLength={40}
                    value={card.title}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                </label>
                <div className="pills">
                  {fonts.map((f, i) => (
                    <button
                      key={f.name}
                      style={{ fontFamily: f.css }}
                      aria-pressed={(card.coverFont ?? 0) === i}
                      onClick={() => update({ coverFont: i }, true)}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
                {Boolean(card.cover) && (
                  <>
                    <h4>Front illustration</h4>
                    <div className="tray">
                      {emblems.map((name) => (
                        <button
                          key={name}
                          onClick={() =>
                            update({ coverArt: "px:" + name }, true)
                          }
                        >
                          <img alt={name} src={sticker("px:" + name)} />
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <ColorWheel
                  label="Cover colour"
                  value={card.coverColor || card.paper}
                  onChange={(coverColor) => update({ coverColor })}
                />
              </>
            )}
            {tab === "layers" && (
              <>
                <p className="note">
                  Front pieces appear first. Drag to reorder or use the arrows.
                  Select a piece to edit it.
                </p>
                {!card.items.length && (
                  <p>Add a sticker, photo or note to begin.</p>
                )}
                {[3, 2, 1, 0].map((d) => (
                  <div
                    className="stack"
                    key={d}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      const from = e.dataTransfer.getData("layer");
                      if (from !== "") reorder(+from, d);
                    }}
                  >
                    <h4>{depths[d]}</h4>
                    {order
                      .filter((i) => card.items[i].depth === d)
                      .map((i) => (
                        <div
                          className={"stackRow " + (active === i ? "on" : "")}
                          key={i}
                          draggable
                          onDragStart={(e) =>
                            e.dataTransfer.setData("layer", String(i))
                          }
                          onDrop={(e) => {
                            e.stopPropagation();
                            const from = e.dataTransfer.getData("layer");
                            if (from !== "") reorder(+from, d, i);
                          }}
                        >
                          <button onClick={() => select(i)}>
                            {thumb(card.items[i]) ? (
                              <img src={thumb(card.items[i])} alt="" />
                            ) : (
                              <Type />
                            )}
                            {label(card.items[i])}
                          </button>
                          {[-1, 1].map((dir) => (
                            <button
                              key={dir}
                              aria-label={
                                dir < 0 ? "Bring forward" : "Send backward"
                              }
                              disabled={
                                order[order.indexOf(i) + dir] === undefined
                              }
                              onClick={() => {
                                const to = order[order.indexOf(i) + dir];
                                reorder(i, card.items[to].depth, to);
                              }}
                            >
                              {dir < 0 ? <ChevronUp /> : <ChevronDown />}
                            </button>
                          ))}
                          <button
                            aria-label="Delete layer"
                            onClick={() => remove(i)}
                          >
                            <Trash2 />
                          </button>
                        </div>
                      ))}
                  </div>
                ))}
              </>
            )}

            {tab === "start" && (
              <>
                <h4>Opening style</h4>
                <div className="pills">
                  {(["stage", "tunnel"] as const).map((mode) => (
                    <button
                      key={mode}
                      aria-pressed={(card.mode ?? "tunnel") === mode}
                      onClick={() =>
                        update({ mode, structure: card.structure ?? 0 }, true)
                      }
                    >
                      {mode === "stage" ? "3D pop-up book" : "Tunnel book"}
                    </button>
                  ))}
                </div>
                {card.mode === "stage" && (
                  <>
                    <h4>Paper structure</h4>
                    <div className="pills">
                      {[
                        "Winter castle",
                        "Christmas house",
                        "Birthday cake",
                        "Lantern garden",
                        "Love theatre",
                        "Rose pavilion",
                      ].map((name, i) => (
                        <button
                          key={name}
                          aria-pressed={(card.structure ?? 0) === i}
                          onClick={() => update({ structure: i }, true)}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                    <button className="chip" onClick={() => play(true)}>
                      Open 3D book
                    </button>
                    <p className="note">
                      Use Stickers, Photos or Presents to place extras. Return
                      here to see how they stand on the pages.
                    </p>
                  </>
                )}
                <h4>Card shape</h4>
                <div className="shapes">
                  {shapes.map((s, i) => (
                    <button
                      key={s.name}
                      aria-pressed={card.shape === i}
                      onClick={() => update({ shape: i }, true)}
                    >
                      <i style={{ aspectRatio: s.ratio }} />
                      {s.name}
                    </button>
                  ))}
                </div>
                <h4>Templates</h4>
                <div className="pills">
                  {[
                    "All",
                    "Christmas",
                    "New Year",
                    "Birthday",
                    "Love",
                    "Thank you",
                    "Blank",
                  ].map((o) => (
                    <button
                      key={o}
                      aria-pressed={occasion === o}
                      onClick={() => filter(o)}
                    >
                      {o === "Love" ? "Love letters" : o}
                    </button>
                  ))}
                </div>
                <div className="templates">
                  {templates
                    .filter(
                      (t) => occasion === "All" || t.occasion === occasion,
                    )
                    .map((t) => (
                      <button
                        key={t.name}
                        onClick={() => {
                          if (
                            card.items.length &&
                            !confirm(
                              `Replace your card with “${t.name}”? You can undo this.`,
                            )
                          )
                            return;
                          record(true);
                          set(structuredClone(t.card));
                          select(-1);
                          share("");
                        }}
                      >
                        <span
                          className="thumb"
                          style={
                            {
                              "--ratio": shapes[t.card.shape].ratio,
                            } as React.CSSProperties
                          }
                        >
                          {t.card.structure !== undefined ? (
                            <img
                              className="modelThumb"
                              src={"/structure-" + t.card.structure + ".jpg"}
                              alt=""
                              loading="lazy"
                            />
                          ) : (
                            <Stage card={t.card} />
                          )}
                        </span>
                        <b>{t.name}</b>
                        <small>{t.occasion}</small>
                      </button>
                    ))}
                </div>
                <p className="note">
                  Everything in a template can be moved, recoloured or deleted.
                </p>
              </>
            )}

            {tab === "backdrop" && (
              <>
                <div className="segmented wrap">
                  {[
                    ["c", "Colour"],
                    ["g", "Gradient"],
                    ["t", "Paper"],
                    ["p", "Pattern"],
                    ["s", "Scene"],
                    ["img", "My image"],
                  ].map(([k, name]) => (
                    <button
                      key={k}
                      aria-pressed={bgKind === k}
                      onClick={() =>
                        bgKind !== k &&
                        update(
                          {
                            bg:
                              k === "t"
                                ? "t:" + textures[0].id
                                : k === "p"
                                  ? "p:" + patterns[0].id
                                  : k === "s"
                                    ? "s:" + scenes[0].id
                                    : k,
                            ...(k === "t" ? { bgA: textures[0].base } : {}),
                            ...(k === "p"
                              ? { bgA: patterns[0].a, bgB: patterns[0].b }
                              : {}),
                          },
                          true,
                        )
                      }
                    >
                      {name}
                    </button>
                  ))}
                </div>
                {bgKind === "t" && (
                  <div className="tiles">
                    {textures.map((t) => (
                      <button
                        key={t.id}
                        aria-pressed={card.bg === "t:" + t.id}
                        onClick={() =>
                          update({ bg: "t:" + t.id, bgA: t.base }, true)
                        }
                      >
                        <span
                          style={backdrop({
                            bg: "t:" + t.id,
                            bgA: t.base,
                            bgB: "",
                          })}
                        />
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
                {bgKind === "p" && (
                  <div className="tiles">
                    {patterns.map((p) => (
                      <button
                        key={p.id}
                        aria-pressed={card.bg === "p:" + p.id}
                        onClick={() =>
                          update({ bg: "p:" + p.id, bgA: p.a, bgB: p.b }, true)
                        }
                      >
                        <span
                          style={backdrop({
                            bg: "p:" + p.id,
                            bgA: p.a,
                            bgB: p.b,
                          })}
                        />
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}
                {bgKind === "s" && (
                  <div className="tiles scenes">
                    {scenes.map((s) => (
                      <button
                        key={s.id}
                        aria-pressed={card.bg === "s:" + s.id}
                        onClick={() => update({ bg: "s:" + s.id }, true)}
                      >
                        <span
                          style={backdrop({
                            bg: "s:" + s.id,
                            bgA: "",
                            bgB: "",
                          })}
                        />
                        {s.name}
                      </button>
                    ))}
                  </div>
                )}
                {bgKind === "img" &&
                  upload(async (files) => {
                    try {
                      update({ bgImg: await photo(files[0], 1400) }, true);
                    } catch {
                      say("That picture couldn't be opened. Try a JPG or PNG.");
                    }
                  }, false)}
                {["c", "g", "t", "p"].includes(bgKind) && (
                  <div className="wheels">
                    <ColorWheel
                      label={
                        bgKind === "p"
                          ? "Base"
                          : bgKind === "g"
                            ? "Top"
                            : "Colour"
                      }
                      value={card.bgA}
                      onChange={(bgA) => update({ bgA })}
                    />
                    {(bgKind === "g" || bgKind === "p") && (
                      <ColorWheel
                        label={bgKind === "p" ? "Pattern" : "Bottom"}
                        value={card.bgB}
                        onChange={(bgB) => update({ bgB })}
                      />
                    )}
                  </div>
                )}
                {card.mode !== "stage" && (
                  <>
                    <h4>Paper layers</h4>
                    <p className="note">
                      Your card opens into layers of paper, one behind the
                      other. Choose the window cut into them.
                    </p>
                    <div className="windows">
                      {windowShapes.map((w, i) => (
                        <button
                          key={w}
                          aria-pressed={card.window === i}
                          onClick={() => update({ window: i }, true)}
                        >
                          <i
                            style={{
                              background: card.paper,
                              maskImage: i ? windowMask(i, 1, 14) : undefined,
                              WebkitMaskImage: i
                                ? windowMask(i, 1, 14)
                                : undefined,
                              opacity: i ? 1 : 0.25,
                            }}
                          />
                          {w}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <div className="wheels">
                  <ColorWheel
                    label="Paper & cover"
                    value={card.paper}
                    onChange={(paper) => update({ paper })}
                  />
                </div>
              </>
            )}

            {tab === "stickers" && (
              <>
                <div className="segmented">
                  {stickerSets.map((s) => (
                    <button
                      key={s.id}
                      aria-pressed={stickerSet === s.id}
                      onClick={() => pickSet(s.id)}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
                <p className="note">
                  Click to add, or drag onto the card. Recolour a sticker once
                  it's selected.
                </p>
                <div className="tray">
                  {stickerSets
                    .find((s) => s.id === stickerSet)!
                    .items.map((name) => {
                      const id = stickerSet + ":" + name;
                      return (
                        <button
                          key={id}
                          draggable
                          onDragStart={(e) =>
                            e.dataTransfer.setData("text/postspell", id)
                          }
                          onClick={() => addSticker(id)}
                          title={stickerName(id)}
                        >
                          <img
                            src={sticker(id)}
                            alt={stickerName(id)}
                            draggable={false}
                          />
                        </button>
                      );
                    })}
                </div>
                <h4>Make your own sticker</h4>
                <p className="note">
                  Pictures with a see-through background work best.
                </p>
                {upload(async (files) => {
                  try {
                    const [sx, sy] = spot();
                    add(
                      layer("photo", await photo(files[0], 600), sx, sy, 22, {
                        frame: 0,
                      }),
                    );
                  } catch {
                    say("That picture couldn't be opened. Try a JPG or PNG.");
                  }
                }, false)}
              </>
            )}

            {tab === "photos" && (
              <>
                <input
                  ref={picker}
                  hidden
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.length)
                      void addPhotos(Array.from(e.target.files));
                    e.target.value = "";
                  }}
                />
                <h4>Pick a frame to insert a picture</h4>
                <div className="frames">
                  {frames.map((f, i) => (
                    <button
                      key={f}
                      aria-pressed={frame === i}
                      onClick={() => {
                        chooseFrame(i);
                        picker.current?.click();
                      }}
                    >
                      <i className={"mini f" + i} />
                      {f}
                    </button>
                  ))}
                </div>
                <h4>Add photos</h4>
                {upload((files) => addPhotos(files))}
                <p className="note">
                  You can also drop pictures on the card or paste them.
                </p>
                <p className="note warm">
                  Photos stay on this device. Shared links leave them out for
                  now.
                </p>
              </>
            )}

            {tab === "presents" && (
              <>
                <div className="explain">
                  <span className="giftPair">
                    <img src={present("berry")[0]} alt="" />
                    <img className="lid" src={present("berry")[1]} alt="" />
                  </span>
                  <p>
                    Tuck little presents anywhere on the card, each with a
                    secret message. Hide one behind a tree or on a back layer.
                    Whoever opens your card hunts for them and taps to unwrap.
                  </p>
                </div>
                <h4>Pick a wrapping</h4>
                <div className="wraps">
                  {wraps.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => addGift(w.id)}
                      title={"Add " + w.name + " present"}
                    >
                      <img src={present(w.id)[0]} alt="" />
                      <img className="lid" src={present(w.id)[1]} alt="" />
                      <span>{w.name}</span>
                    </button>
                  ))}
                </div>
                <h4>
                  Hidden presents <span className="count">{giftCount}</span>
                </h4>
                {giftCount ? (
                  <ol className="layers">
                    {card.items.map((item, i) =>
                      item.kind !== "gift" ? null : (
                        <li
                          key={i}
                          className={active === i ? "on" : ""}
                          onClick={() => select(i)}
                        >
                          <img src={thumb(item)} alt="" />
                          <span>
                            {item.secret?.trim() ? (
                              "“" + item.secret + "”"
                            ) : (
                              <em>No message yet</em>
                            )}
                          </span>
                          <button
                            className="icon danger"
                            aria-label="Remove present"
                            onClick={(e) => {
                              e.stopPropagation();
                              remove(i);
                            }}
                          >
                            <Trash2 />
                          </button>
                        </li>
                      ),
                    )}
                  </ol>
                ) : (
                  <p className="note">
                    No presents yet. Pick a wrapping above.
                  </p>
                )}
              </>
            )}

            {tab === "words" && (
              <>
                <h4>On the card</h4>
                <div className="pills">
                  {phrases.map((p) => (
                    <button key={p} onClick={() => addText(p)}>
                      + {p}
                    </button>
                  ))}
                </div>
                <button className="chip wide" onClick={() => addText()}>
                  <Type /> Add your own text
                </button>
                <button className="chip wide noteBtn" onClick={addNote}>
                  <StickyNote /> Add a note anywhere
                </button>
                <p className="note">
                  Notes are little paper slips. Drag one wherever you like, or
                  put it on a back layer so it peeks out when the card opens.
                </p>
                <div className="wheels">
                  <ColorWheel
                    label="Text colour"
                    value={card.ink}
                    onChange={(ink) => update({ ink })}
                  />
                </div>
                <label className="field">
                  <span>
                    On the cover <Counter value={card.title} max={40} />
                  </span>
                  <input
                    maxLength={40}
                    placeholder="For you"
                    value={card.title}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span>
                    Letter inside <Counter value={card.inside} max={600} />
                  </span>
                  <textarea
                    className="letterInput"
                    rows={8}
                    maxLength={600}
                    value={card.inside}
                    onChange={(e) => update({ inside: e.target.value })}
                  />
                </label>
              </>
            )}

            {tab === "finish" && (
              <>
                <h4>Table it sits on</h4>
                <div className="tiles five">
                  {tables.map(([name, paint], i) => (
                    <button
                      key={name}
                      aria-label={name + " table"}
                      aria-pressed={card.table === i}
                      onClick={() => update({ table: i }, true)}
                    >
                      <span
                        style={{ background: paint, backgroundSize: "cover" }}
                      />
                      {name}
                    </button>
                  ))}
                </div>
                <h4>While it's open</h4>
                <div className="segmented wrap">
                  {weathers.map((w, i) => (
                    <button
                      key={w}
                      aria-pressed={card.weather === i}
                      onClick={() => update({ weather: i }, true)}
                    >
                      {w}
                    </button>
                  ))}
                </div>
                <h4>Unfolding speed</h4>
                <div className="segmented">
                  {[0.65, 1, 1.5].map((speed, i) => (
                    <button
                      key={speed}
                      aria-pressed={card.speed === speed}
                      onClick={() => update({ speed }, true)}
                    >
                      {["Slow", "Gentle", "Quick"][i]}
                    </button>
                  ))}
                </div>
                <div className="finishRow">
                  <button className="chip" onClick={() => play(true)}>
                    <Eye /> Watch it unfold
                  </button>
                  <button
                    className="chip"
                    onClick={() => {
                      if (
                        confirm(
                          "Start over with an empty card? You can undo this.",
                        )
                      ) {
                        record(true);
                        set(blank(card.shape));
                        select(-1);
                        open("start");
                      }
                    }}
                  >
                    Start over
                  </button>
                </div>
              </>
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
                <button className="berry" onClick={() => play(true)}>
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
