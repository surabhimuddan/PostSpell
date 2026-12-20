import { useState, useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { tables, backgrounds, source, type Card } from "./card";
import { Minus, Plus, Pause, Play, X } from "lucide-react";
export function Stage({
  card,
  active,
  select,
  reveal,
  move,
}: {
  card: Card;
  active?: number;
  select?: (n: number) => void;
  reveal?: (note: string) => void;
  move?: (index: number, x: number, y: number) => void;
}) {
  const offset = useRef({ x: 0, y: 0 });
  return (
    <div
      className={"paper shape" + card.shape}
      style={{ backgroundImage: backgrounds[card.background] }}
    >
      {card.background !== 4 && (
        <>
          <div className="drape leftWing" />
          <div className="drape rightWing" />
        </>
      )}
      <h3>{card.note}</h3>
      <footer>{card.from}</footer>
      {card.items.map((item, index) => (
        <div
          key={index}
          role={reveal ? "button" : undefined}
          tabIndex={reveal ? 0 : undefined}
          onClick={(e) => {
            if (reveal) {
              if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
                for (let n = 0; n < 10; n++) {
                  const mote = document.createElement("span");
                  mote.className = "glint";
                  mote.textContent = "✦";
                  e.currentTarget.appendChild(mote);
                  const a = (n * Math.PI) / 5;
                  gsap.to(mote, {
                    x: Math.cos(a) * 70,
                    y: Math.sin(a) * 65,
                    opacity: 0,
                    rotation: 120,
                    duration: 0.7,
                    onComplete: () => mote.remove(),
                  });
                }
              }
              gsap.fromTo(
                e.currentTarget.querySelector("img"),
                { scale: 1.25 },
                { scale: 1, duration: 0.5, ease: "back.out(3)" },
              );
              if (item.secret) reveal(item.secret);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.click();
          }}
          className={
            "piece " +
            (item.secret && reveal ? "surprise " : "") +
            (active === index ? "selected" : "")
          }
          style={{
            left: item.x + "%",
            top: item.y + "%",
            width: item.size + "%",
            rotate: item.angle + "deg",
          }}
          onPointerDown={(e) => {
            if (select) {
              e.currentTarget.setPointerCapture(e.pointerId);
              const rect = e.currentTarget.getBoundingClientRect();
              offset.current = {
                x: e.clientX - rect.left - rect.width / 2,
                y: e.clientY - rect.top - rect.height / 2,
              };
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
              percent((e.clientX - offset.current.x - box.left) / box.width),
              percent((e.clientY - offset.current.y - box.top) / box.height),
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
export const bindings = [
  ["Garnet", "#801733"],
  ["Peacock", "#075254"],
  ["Sapphire", "#112955"],
  ["Plum", "#512452"],
];
function Gates() {
  return (
    <>
      {["west", "east"].map((side) => (
        <div key={side} className={"gate " + side}>
          <div className="leaf">
            ✧<br />☾<br />✧
          </div>
          <div className="fold">
            <div className="leaf">
              ✦<br />❄<br />✦
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
export default function Viewer({
  card,
  close,
}: {
  card: Card;
  close?: () => void;
}) {
  const root = useRef<HTMLDivElement>(null),
    timeline = useRef<gsap.core.Timeline | null>(null);
  const [progress, seek] = useState(0),
    [playing, run] = useState(false),
    [zoom, scale] = useState(1),
    [note, reveal] = useState("");
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.inOut" },
        onUpdate: () => seek(tl.progress()),
        onComplete: () => run(false),
        onReverseComplete: () => run(false),
      });
      timeline.current = tl;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        tl.set(".hinge", { rotationX: -118 })
          .set(".cover", { autoAlpha: 0 })
          .set(".gate", { autoAlpha: 0 })
          .from(".book", { opacity: 0, duration: 0.25 });
        return;
      }
      tl.from(
        ".book",
        { rotationX: 31, rotationZ: -5, yPercent: 12, duration: 1.45 },
        0,
      )
        .to(".hinge", { rotationX: -118, duration: 1.9 }, 0.16)
        .from(
          ".rig",
          { rotationX: -24, transformOrigin: "bottom", duration: 1.5 },
          0.28,
        )
        .to(".west", { rotationY: -81, duration: 1.35 }, 1.52)
        .to(".east", { rotationY: 81, duration: 1.35 }, 1.52)
        .to(".west .fold", { rotationY: 162, duration: 1.15 }, 1.8)
        .to(".east .fold", { rotationY: -162, duration: 1.15 }, 1.8)

        .from(
          ".crest,.fan",
          { rotationX: 178, transformOrigin: "bottom", duration: 0.92 },
          2.24,
        )
        .from(
          ".piece",
          {
            rotationX: -92,
            transformOrigin: "bottom",
            opacity: 0,
            z: 0,
            duration: 0.87,
            stagger: { amount: 0.6 },
            ease: "back.out(1.35)",
          },
          2.38,
        )
        .from(".lower strong,.lower span", { opacity: 0, duration: 0.7 }, 3.1)
        .from(".weather", { opacity: 0, duration: 1 }, 3);
      tl.from(".rig", { autoAlpha: 0, duration: 0.12 }, 0.25);
      tl.timeScale(card.speed);
    }, root);
    return () => ctx.revert();
  }, [card]);
  function play() {
    timeline.current?.play();
    run(true);
  }
  return (
    <div
      ref={root}
      className="viewer"
      style={
        {
          backgroundImage: tables[card.table][1],
          "--ink": bindings[card.color][1],
        } as React.CSSProperties
      }
    >
      {close && (
        <button className="exit" onClick={close}>
          <X /> Back
        </button>
      )}
      <div className="viewport">
        <div
          className="book"
          onPointerMove={(e) => {
            if (
              progress !== 1 ||
              e.pointerType !== "mouse" ||
              matchMedia("(prefers-reduced-motion:reduce)").matches
            )
              return;
            const rect = e.currentTarget.getBoundingClientRect();
            const dx = (e.clientX - rect.left) / rect.width - 0.5;
            gsap.to(e.currentTarget, {
              rotationY: dx * 12,
              duration: 0.45,
              overwrite: "auto",
            });
          }}
          onPointerLeave={(e) => {
            if (progress === 1)
              gsap.to(e.currentTarget, { rotationY: 0, duration: 0.5 });
          }}
          style={{ width: "min(" + 92 * zoom + "vw," + 88 * zoom + "svh)" }}
        >
          <div className="rig">
            <div className="fan" />
            <div className="crest">✦　❄　✦</div>
            <Stage card={card} reveal={progress === 1 ? reveal : undefined} />
            <Gates />
          </div>
          <div className="hinge">
            <div className="lower">
              <strong>{card.note}</strong>
              <span>{card.from}</span>
            </div>
            <button className="cover" disabled={progress > 0} onClick={play}>
              <span>✦　 P O S T S P E L L　 ✦</span>
              <b>{card.title || "For you"}</b>
              <span className="wax">✦</span>
              <small>Tap to unfold</small>
            </button>
          </div>
        </div>
      </div>
      <div className={"weather w" + card.weather}>
        {card.weather !== 0 &&
          Array.from({ length: 42 }, (_, i) => (
            <span
              key={i}
              style={{
                left: ((i * 71) % 100) + "%",
                animationDelay: -i * 0.79 + "s",
                animationDuration: 6 + (i % 7) + "s",
              }}
            >
              {card.weather === 1 ? "•" : "✦"}
            </span>
          ))}
      </div>
      {progress > 0 && (
        <div className="tools">
          <button
            aria-label={playing ? "Pause" : progress === 1 ? "Fold up" : "Play"}
            onClick={() => {
              if (playing) {
                timeline.current?.pause();
                run(false);
              } else if (progress === 1) {
                scale(1);
                timeline.current?.reverse();
                run(true);
              } else play();
            }}
          >
            {playing ? <Pause /> : progress === 1 ? "Fold up" : <Play />}
          </button>
          <input
            aria-label="Unfold card"
            type="range"
            min={0}
            max={1000}
            value={Math.round(progress * 1000)}
            onChange={(e) => {
              run(false);
              timeline.current?.pause().progress(+e.target.value / 1000);
            }}
          />
          <button
            aria-label="Zoom out"
            onClick={() => scale(Math.max(1, zoom - 0.25))}
          >
            <Minus />
          </button>
          <button
            aria-label="Zoom in"
            onClick={() => scale(Math.min(2.5, zoom + 0.25))}
          >
            <Plus />
          </button>
          {!close && <a href="/">Make yours</a>}
        </div>
      )}
      {note && (
        <div className="overlay surpriseNote" onClick={() => reveal("")}>
          <article>
            <button aria-label="Close note" onClick={() => reveal("")}>
              <X />
            </button>
            <h2>{note}</h2>✦
          </article>
        </div>
      )}
    </div>
  );
}
