import { useState, useRef, useLayoutEffect, useEffect } from "react";
import gsap from "gsap";
import { X, Gift, BookOpen, RotateCcw, Mail } from "lucide-react";
import { tables, shapes, fonts, type Card } from "./card";
import { Plane, Art } from "./Stage";
import { grain } from "./art";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function useSize(ratio: number) {
  const measure = () => {
    const wide = innerWidth / innerHeight > 1.05 && innerWidth > 760;
    const w = wide
      ? Math.min(innerWidth * 0.4, innerHeight * 0.7 * ratio)
      : Math.min(innerWidth * 0.84, innerHeight * 0.6 * ratio);
    return { wide, w };
  };
  const [size, set] = useState(measure);
  useEffect(() => {
    const on = () => set(measure());
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  });
  return size;
}

export default function Viewer({
  card,
  close,
}: {
  card: Card;
  close?: () => void;
}) {
  const ratio = shapes[card.shape].ratio;
  const { wide, w } = useSize(ratio);
  const h = w / ratio;
  const gap = w * 0.1;
  const root = useRef<HTMLDivElement>(null),
    book = useRef<HTMLDivElement>(null),
    tl = useRef<gsap.core.Timeline | null>(null);
  const [state, setState] = useState<"closed" | "opening" | "open">("closed");
  const [found, setFound] = useState<number[]>([]);
  const [note, show] = useState<{ text: string; n: number } | null>(null);
  const [letter, read] = useState(false);
  const gifts = card.items
    .map((it, i) => (it.kind === "gift" ? i : -1))
    .filter((i) => i >= 0);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const spread = { g: 0 };
      const apply = () => {
        root.current!.querySelectorAll<HTMLElement>(".plane").forEach((p) => {
          p.style.transform = `translateZ(${+p.dataset.d! * spread.g}px)`;
        });
        root.current!.querySelectorAll<HTMLElement>(".wall").forEach((el) => {
          const k = +el.dataset.k!;
          el.style.width = spread.g + "px";
          el.style.transform = `translateZ(${(k + 1) * spread.g}px) rotateY(${el.classList.contains("east") ? -90 : 90}deg)`;
        });
      };
      apply();
      gsap.set(".book", { rotationX: 24, y: "4%" });
      gsap.set(".cover", { z: 1 });
      const t = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.inOut" },
        onComplete: () => setState("open"),
        onReverseComplete: () => setState("closed"),
      });
      tl.current = t;
      if (calm()) {
        t.set(".cover", { rotationY: -178, autoAlpha: wide ? 1 : 0 })
          .set(".spread", { x: wide ? w / 2 : 0 })
          .set(spread, { g: gap, onUpdate: apply })
          .to(".weather", { opacity: 1, duration: 0.2 });
        return;
      }
      t.to(".book", { rotationX: 4, y: 0, duration: 0.7 }, 0)
        .to(".cover", { rotationY: -178, duration: 1.5 }, 0.15)
        .to(".spread", { x: wide ? w / 2 : 0, duration: 1.3 }, 0.25)
        .to(
          spread,
          { g: gap, duration: 1.4, ease: "back.out(1.5)", onUpdate: apply },
          0.85,
        )
        .from(
          ".plane .item",
          {
            scale: 0.4,
            opacity: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: "back.out(2)",
          },
          1.15,
        )
        .to(".weather", { opacity: 1, duration: 1 }, 1.6);
      if (!wide) t.to(".cover", { autoAlpha: 0, duration: 0.3 }, 1.4);
      t.timeScale(card.speed);
    }, root);
    return () => ctx.revert();
  }, [card, wide, w, gap]);

  function open() {
    setState("opening");
    tl.current?.play();
    const DO = (
      window as unknown as {
        DeviceOrientationEvent?: { requestPermission?: () => Promise<string> };
      }
    ).DeviceOrientationEvent;
    DO?.requestPermission?.().catch(() => {});
  }
  function fold() {
    read(false);
    gsap.to(book.current, { rotationY: 0, rotationX: 4, duration: 0.4 });
    setState("opening");
    tl.current?.reverse();
  }
  // Tilt to peek behind the layers.
  useEffect(() => {
    if (state !== "open" || calm()) return;
    const el = book.current!;
    const idle = gsap.to(el, {
      rotationY: -12,
      duration: 2.6,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.6 }),
      rx = gsap.quickTo(el, "rotationX", { duration: 0.6 });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !e.buttons) return;
      idle.kill();
      ry((e.clientX / innerWidth - 0.5) * 34);
      rx(4 - (e.clientY / innerHeight - 0.5) * 18);
    };
    const tilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      idle.kill();
      ry(Math.max(-20, Math.min(20, e.gamma)));
      rx(4 - Math.max(-10, Math.min(10, e.beta - 45)) * 0.6);
    };
    addEventListener("pointermove", move);
    addEventListener("deviceorientation", tilt);
    return () => {
      idle.kill();
      removeEventListener("pointermove", move);
      removeEventListener("deviceorientation", tilt);
    };
  }, [state]);

  function unwrap(i: number, el: HTMLElement) {
    if (state !== "open") return;
    const first = !found.includes(i);
    const next = first ? [...found, i] : found;
    if (first) {
      setFound(next);
      if (!calm()) {
        gsap.to(el.querySelector(".lid"), {
          y: "-60%",
          x: "18%",
          rotation: 24,
          duration: 0.55,
          ease: "back.out(2)",
        });
        gsap.fromTo(
          el,
          { rotation: -6 },
          { rotation: 0, duration: 0.5, ease: "elastic.out(2,0.3)" },
        );
        for (let n = 0; n < 14; n++) {
          const bit = document.createElement("i");
          bit.className = "bit";
          bit.style.background = ["#9e2a35", "#f2c48d", "#2f5d50", "#f6eedf"][
            n % 4
          ];
          el.appendChild(bit);
          gsap.to(bit, {
            x: (Math.random() - 0.5) * 140,
            y: -40 - Math.random() * 80,
            rotation: Math.random() * 360,
            duration: 0.9,
            ease: "power2.out",
            onComplete: () => bit.remove(),
          });
        }
      }
    }
    setTimeout(
      () =>
        show({
          text: card.items[i].secret || "A little present, just for you.",
          n: next.length,
        }),
      first && !calm() ? 450 : 0,
    );
  }

  const coverTitle = card.title || "For you";
  return (
    <div
      ref={root}
      className={"viewer " + state + (wide ? " wide" : "")}
      style={
        {
          background: tables[card.table][1],
          "--paper": card.paper,
          "--w": w + "px",
          "--h": h + "px",
        } as React.CSSProperties
      }
    >
      {close && (
        <button className="exit" onClick={close}>
          <X /> Back to editing
        </button>
      )}
      <div className="viewport">
        <div className="spread">
          <div className="book" ref={book}>
            <div className="tunnel">
              {[0, 1, 2, 3].map((d) => (
                <div key={d} className="plane" data-d={d}>
                  <Plane card={card} depth={d}>
                    {card.items.map((item, i) =>
                      item.depth !== d ? null : (
                        <div
                          key={i}
                          className={
                            "item k-" +
                            item.kind +
                            (item.kind === "gift"
                              ? found.includes(i)
                                ? " opened"
                                : " sealed"
                              : "")
                          }
                          role={item.kind === "gift" ? "button" : undefined}
                          tabIndex={item.kind === "gift" ? 0 : undefined}
                          aria-label={
                            item.kind === "gift" ? "Hidden present" : undefined
                          }
                          onClick={(e) =>
                            item.kind === "gift" && unwrap(i, e.currentTarget)
                          }
                          onKeyDown={(e) => {
                            if (item.kind === "gift" && e.key === "Enter")
                              unwrap(i, e.currentTarget);
                          }}
                          style={{
                            left: item.x + "%",
                            top: item.y + "%",
                            width:
                              item.kind === "text"
                                ? undefined
                                : item.size + "%",
                            rotate: item.angle + "deg",
                            scale: item.flip ? "-1 1" : undefined,
                          }}
                        >
                          <Art item={item} card={card} />
                        </div>
                      ),
                    )}
                  </Plane>
                </div>
              ))}
              {[0, 1, 2].flatMap((k) =>
                ["west", "east"].map((side) => (
                  <div key={side + k} className={"wall " + side} data-k={k} />
                )),
              )}
            </div>
            <div className="cover">
              <button
                className="front"
                disabled={state !== "closed"}
                onClick={open}
                style={{ backgroundImage: grain }}
              >
                <span className="peep" />
                <b>{coverTitle}</b>
                <small>Tap to open</small>
              </button>
              <div className="letter" style={{ fontFamily: fonts[1].css }}>
                {card.inside}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={"weather w" + card.weather} style={{ opacity: 0 }}>
        {card.weather !== 0 &&
          Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              style={{
                left: ((i * 71) % 100) + "%",
                animationDelay: -i * 0.79 + "s",
                animationDuration: 7 + (i % 6) + "s",
                background:
                  card.weather === 3
                    ? ["#9e2a35", "#f2c48d", "#7fa38f", "#e8a2a0"][i % 4]
                    : undefined,
              }}
            >
              {card.weather === 4 ? "♥" : ""}
            </span>
          ))}
      </div>
      {state === "open" && (
        <div className="tools">
          <button onClick={fold}>
            <RotateCcw /> Fold up
          </button>
          {gifts.length > 0 && (
            <span className="hunt">
              <Gift />
              {found.length === gifts.length ? (
                "All found!"
              ) : (
                <span>
                  {found.length} of {gifts.length}{" "}
                  <span className="lbl">presents </span>found
                </span>
              )}
            </span>
          )}
          {!wide && (
            <button onClick={() => read(true)}>
              <BookOpen /> Letter
            </button>
          )}
          {!close && (
            <a href="/" aria-label="Make your own card">
              <Mail /> <span className="lbl">Make your own</span>
            </a>
          )}
        </div>
      )}
      {state === "open" &&
        gifts.length > found.length &&
        found.length === 0 && (
          <p className="nudge">
            Presents are hidden in this card. Tilt or drag to peek behind
            things.
          </p>
        )}
      {letter && (
        <div className="overlay" onClick={() => read(false)}>
          <div className="slip letterNote" style={{ fontFamily: fonts[1].css }}>
            <button aria-label="Close letter" onClick={() => read(false)}>
              <X />
            </button>
            {card.inside}
          </div>
        </div>
      )}
      {note && (
        <div className="overlay" onClick={() => show(null)}>
          <div className="slip giftNote" onClick={(e) => e.stopPropagation()}>
            <button aria-label="Close note" onClick={() => show(null)}>
              <X />
            </button>
            <small>
              Present {note.n} of {gifts.length}
            </small>
            <p style={{ fontFamily: fonts[1].css }}>{note.text}</p>
            {note.n === gifts.length && <em>You found every present ✶</em>}
          </div>
        </div>
      )}
    </div>
  );
}
