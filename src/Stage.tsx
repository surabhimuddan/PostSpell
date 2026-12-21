import { Scenery } from "./Scenery";
import { useRef } from "react";
import {
  sticker,
  present,
  tintsByOverlay,
  windowMask,
  grain,
  stickerName,
} from "./art";
import { backdrop, fonts, shapes, type Card, type Layer } from "./card";

export const insets = [0, 2.5, 4.5, 7];

export function Art({ item, card }: { item: Layer; card: Card }) {
  if (item.kind === "text")
    return (
      <span
        className={"words" + (item.frame === 1 ? " note" : "")}
        style={{
          fontFamily: fonts[item.font ?? 0].css,
          fontSize: item.size + "cqw",
          color: item.tint || card.ink,
        }}
      >
        {item.src || " "}
      </span>
    );
  if (item.kind === "gift") {
    const [box, lid] = present(item.src, item.tint);
    return (
      <span className="gift">
        <img src={box} alt="" draggable={false} />
        <img className="lid" src={lid} alt="" draggable={false} />
      </span>
    );
  }
  if (item.kind === "photo") {
    const shots =
      item.frame === 4
        ? [item.src, ...(item.more ?? [])].slice(0, 3)
        : [item.src];
    return (
      <span
        className={"photo f" + (item.frame ?? 1)}
        style={{ "--frame": item.tint || undefined } as React.CSSProperties}
      >
        {shots.map((s, i) => (
          <img key={i} src={s} alt="Photo" draggable={false} />
        ))}
        {item.frame === 4 &&
          Array.from({ length: 3 - shots.length }, (_, i) => (
            <i key={i} className="slot" />
          ))}
        {item.frame === 1 && <b>{item.caption}</b>}
      </span>
    );
  }
  const overlay = item.tint && tintsByOverlay(item.src);
  const src = sticker(item.src, overlay ? "" : item.tint);
  return (
    <span className="art">
      <img src={src} alt={stickerName(item.src)} draggable={false} />
      {overlay && (
        <i
          className="tint"
          style={{
            background: item.tint,
            maskImage: `url(${src})`,
            WebkitMaskImage: `url(${src})`,
          }}
        />
      )}
    </span>
  );
}

/** One paper layer of the tunnel book. Layer 0 carries the backdrop. */
export function Plane({
  card,
  depth,
  children,
}: {
  card: Card;
  depth: number;
  children?: React.ReactNode;
}) {
  const ratio = shapes[card.shape].ratio;
  return (
    <>
      {depth === 0 && <div className="backdrop" style={backdrop(card)} />}
      <Scenery card={card} depth={depth} />
      {depth > 0 && card.window > 0 && card.mode !== "stage" && (
        <div className="cutout">
          <div
            style={{
              backgroundColor: card.paper,
              backgroundImage: grain,
              maskImage: windowMask(card.window, ratio, insets[depth]),
              WebkitMaskImage: windowMask(card.window, ratio, insets[depth]),
            }}
          />
        </div>
      )}
      {children}
    </>
  );
}

type Edit = {
  active: number;
  select: (n: number) => void;
  change: (n: number, c: Partial<Layer>) => void;
};
/** The whole card drawn flat, as the editor and previews show it. */
export function Stage({ card, edit }: { card: Card; edit?: Edit }) {
  const drag = useRef({ dx: 0, dy: 0 });
  const order = card.items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => a.item.depth - b.item.depth);
  const box = (el: Element) => el.closest(".card")!.getBoundingClientRect();
  return (
    <div className="card" style={{ aspectRatio: shapes[card.shape].ratio }}>
      {[0, 1, 2, 3].map((d) => (
        <Plane key={d} card={card} depth={d}>
          {order
            .filter(({ item }) => item.depth === d)
            .map(({ item, i }) => (
              <div
                key={i}
                className={
                  "item k-" +
                  item.kind +
                  (edit?.active === i ? " selected" : "")
                }
                style={{
                  left: item.x + "%",
                  top: item.y + "%",
                  width: item.kind === "text" ? undefined : item.size + "%",
                  rotate: item.angle + "deg",
                  scale: item.flip ? "-1 1" : undefined,
                }}
                onPointerDown={(e) => {
                  if (!edit) return;
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const r = e.currentTarget.getBoundingClientRect();
                  drag.current = {
                    dx: e.clientX - (r.left + r.width / 2),
                    dy: e.clientY - (r.top + r.height / 2),
                  };
                  edit.select(i);
                }}
                onPointerMove={(e) => {
                  if (!edit || !e.currentTarget.hasPointerCapture(e.pointerId))
                    return;
                  const b = box(e.currentTarget);
                  const clamp = (v: number) => Math.max(0, Math.min(100, v));
                  edit.change(i, {
                    x: clamp(
                      ((e.clientX - drag.current.dx - b.left) / b.width) * 100,
                    ),
                    y: clamp(
                      ((e.clientY - drag.current.dy - b.top) / b.height) * 100,
                    ),
                  });
                }}
              >
                <Art item={item} card={card} />
                {item.kind === "gift" && edit && (
                  <em className="badge">secret</em>
                )}
                {edit?.active === i && (
                  <>
                    <Handle
                      kind="size"
                      onMove={(e, start) => {
                        const r = start.rect;
                        const cx = r.left + r.width / 2,
                          cy = r.top + r.height / 2;
                        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
                        const next = start.size * (d / start.dist);
                        edit.change(i, {
                          size:
                            Math.round(
                              Math.max(
                                3,
                                Math.min(item.kind === "text" ? 24 : 80, next),
                              ) * 10,
                            ) / 10,
                        });
                      }}
                      size={item.size}
                    />
                    <Handle
                      kind="spin"
                      onMove={(e, start) => {
                        const r = start.rect;
                        const cx = r.left + r.width / 2,
                          cy = r.top + r.height / 2;
                        let a =
                          (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) /
                            Math.PI +
                          90;
                        if (a > 180) a -= 360;
                        if (Math.abs(a % 45) < 4) a = Math.round(a / 45) * 45;
                        edit.change(i, { angle: Math.round(a) });
                      }}
                      size={item.size}
                    />
                  </>
                )}
              </div>
            ))}
        </Plane>
      ))}
    </div>
  );
}

function Handle({
  kind,
  size,
  onMove,
}: {
  kind: string;
  size: number;
  onMove: (
    e: React.PointerEvent,
    start: { rect: DOMRect; dist: number; size: number },
  ) => void;
}) {
  const start = useRef({ rect: new DOMRect(), dist: 1, size });
  return (
    <span
      className={"handle " + kind}
      aria-hidden
      onPointerDown={(e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        const rect = e.currentTarget.parentElement!.getBoundingClientRect();
        start.current = {
          rect,
          size,
          dist:
            Math.hypot(
              e.clientX - (rect.left + rect.width / 2),
              e.clientY - (rect.top + rect.height / 2),
            ) || 1,
        };
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          onMove(e, start.current);
      }}
    />
  );
}
