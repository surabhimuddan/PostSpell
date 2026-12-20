import { useState, useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { backgrounds, source, type Card } from "./card";
import { Minus, Plus, RotateCcw, X } from "lucide-react";
export function Stage({
  card,
  active,
  select,
  move,
}: {
  card: Card;
  active?: number;
  select?: (n: number) => void;
  move?: (index: number, x: number, y: number) => void;
}) {
  return (
    <div
      className={"paper shape" + card.shape}
      style={{ backgroundImage: backgrounds[card.background] }}
    >
      <h3>{card.note}</h3>
      <footer>{card.from}</footer>
      {card.items.map((item, index) => (
        <div
          key={index}
          className={"piece " + (active === index ? "selected" : "")}
          style={{
            left: item.x + "%",
            top: item.y + "%",
            width: item.size + "%",
            rotate: item.angle + "deg",
          }}
          onPointerDown={(e) => {
            if (select) {
              e.currentTarget.setPointerCapture(e.pointerId);
              select(index);
            }
          }}
          onPointerMove={(e) => {
            if (!move || !e.currentTarget.hasPointerCapture(e.pointerId))
              return;
            const box = e.currentTarget.parentElement!.getBoundingClientRect();
            const percent = (value: number) =>
              Math.max(5, Math.min(95, value * 100));
            move(
              index,
              percent((e.clientX - box.left) / box.width),
              percent((e.clientY - box.top) / box.height),
            );
          }}
        >
          <img
            draggable={false}
            alt={item.src.length > 15 ? "Custom cutout" : item.src}
            src={source(item.src)}
            style={{ animationDelay: -index * 0.55 + "s" }}
          />
        </div>
      ))}
    </div>
  );
}
export default function Viewer({
  card,
  close,
}: {
  card: Card;
  close?: () => void;
}) {
  const [open, set] = useState(false),
    [zoom, scale] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const ctx = gsap.context(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.from(".book", { opacity: 0, duration: 0.3 });
        return;
      }
      gsap
        .timeline()
        .from(".paper", {
          rotateX: -88,
          transformOrigin: "bottom",
          duration: 1,
        })
        .from(
          ".piece",
          {
            rotateX: 90,
            z: 0,
            transformOrigin: "bottom",
            stagger: 0.045,
            duration: 0.72,
            ease: "back.out(1.5)",
          },
          0.45,
        )
        .from("h3,footer", { opacity: 0, duration: 0.5 }, 0.95);
    }, root);
    return () => ctx.revert();
  }, [open]);
  return (
    <div ref={root} className="viewer">
      {close && (
        <button className="exit" onClick={close}>
          <X /> Back
        </button>
      )}
      <div className="viewport">
        {open ? (
          <div
            className="book"
            style={{ width: "min(" + 82 * zoom + "vw," + 52 * zoom + "svh)" }}
          >
            <Stage card={card} />
          </div>
        ) : (
          <button className="cover" onClick={() => set(true)}>
            ✦<br />A Christmas
            <br />
            wish for you<small>Tap to open</small>
          </button>
        )}
      </div>
      <div className="tools">
        {open && (
          <>
            <button
              aria-label="Zoom out"
              onClick={() => scale(Math.max(1, zoom - 0.5))}
            >
              <Minus />
            </button>
            <button
              aria-label="Zoom in"
              onClick={() => scale(Math.min(3, zoom + 0.5))}
            >
              <Plus />
            </button>
            <button
              onClick={() => {
                set(false);
                scale(1);
              }}
            >
              <RotateCcw /> Replay
            </button>
          </>
        )}
        {!close && <a href="/">Make your own</a>}
      </div>
    </div>
  );
}
