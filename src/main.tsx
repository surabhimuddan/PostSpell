import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  Play,
  Palette,
  Camera,
  Sticker,
  LayoutTemplate,
} from "lucide-react";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/fraunces/latin-400.css";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/fraunces/latin-400-italic.css";
import "@fontsource/caveat/latin-400.css";
import "@fontsource/caveat/latin-700.css";
import "./card.css";
import "./style.css";
import Studio from "./Studio";
import Viewer from "./Viewer";
import { Stage, Plane, Art } from "./Stage";
import { sample, readCard, templates, shapes, type Card } from "./card";
import { present } from "./art";

const received = readCard();

/** The starry painting, its sky slowly churning and its stars breathing. */
/** The swirls in the painting turn: a disc of the painting spins around each star
 *  and spiral, its centre faster than its rim, so the brush strokes curl like a whirlpool.
 *  Each disc is its own layer, so the browser only has to rotate it, not repaint it. */
const W = 1672,
  H = 941;
const swirls: [number, number, number][] = [
  [440, 515, 170],
  [905, 598, 92],
  [232, 74, 100],
  [44, 186, 62],
  [214, 304, 52],
  [618, 24, 64],
  [1072, 40, 74],
  [1316, 40, 64],
  [1598, 392, 72],
  [1494, 170, 150],
];
function disc(
  x: number,
  y: number,
  r: number,
  seconds: number,
  reverse: boolean,
) {
  const d = 2 * r;
  return {
    left: ((x - r) / W) * 100 + "%",
    top: ((y - r) / H) * 100 + "%",
    width: (d / W) * 100 + "%",
    backgroundSize: (W / d) * 100 + "% auto",
    backgroundPosition: `${((x - r) / (W - d)) * 100}% ${((y - r) / (H - d)) * 100}%`,
    animationDuration: seconds + "s",
    animationDirection: reverse ? "reverse" : "normal",
  } as React.CSSProperties;
}
function LivingPainting() {
  return (
    <div className="painting" aria-hidden>
      <div className="paint">
        {swirls.map(([x, y, r], i) =>
          // The moon keeps still; only the sky around it turns.
          i === swirls.length - 1 ? (
            <i
              key={i}
              className="vortex moonRing"
              style={disc(x, y, r * 1.6, 90, false)}
            />
          ) : (
            <span key={i}>
              <i
                className="vortex"
                style={disc(x, y, r, 70 + i * 6, i % 3 === 1)}
              />
              <i
                className="vortex"
                style={disc(x, y, r * 0.55, 28 + i * 3, i % 3 === 1)}
              />
            </span>
          ),
        )}
        <svg viewBox={`0 0 ${W} ${H}`}>
          {swirls.slice(2).map(([x, y, r], i) => (
            <g
              key={i}
              className="halo"
              style={{ "--d": -i * 1.3 + "s" } as React.CSSProperties}
              transform={`translate(${x} ${y})`}
            >
              <circle r={r * 0.62} />
              <circle r={r * 0.85} />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function Snow() {
  return (
    <div className="snow" aria-hidden>
      {Array.from({ length: 40 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 61) % 100) + "%",
            animationDelay: -i * 0.6 + "s",
            animationDuration: 9 + (i % 7) + "s",
            width: 3 + (i % 3) * 2,
            height: 3 + (i % 3) * 2,
          }}
        />
      ))}
    </div>
  );
}

/** A small tunnel book that breathes open and shut, built from a real template. */
function Tunnel({ card }: { card: Card }) {
  const ratio = shapes[card.shape].ratio;
  return (
    <div className="demoTunnel" style={{ aspectRatio: ratio }}>
      {[0, 1, 2, 3].map((d) => (
        <div
          key={d}
          className="dplane"
          style={{ "--d": d } as React.CSSProperties}
        >
          <Plane card={card} depth={d}>
            {card.items.map((item, i) =>
              item.depth !== d ? null : (
                <div
                  key={i}
                  className={"item k-" + item.kind}
                  style={{
                    left: item.x + "%",
                    top: item.y + "%",
                    width: item.kind === "text" ? undefined : item.size + "%",
                    rotate: item.angle + "deg",
                  }}
                >
                  <Art item={item} card={card} />
                </div>
              ),
            )}
          </Plane>
        </div>
      ))}
    </div>
  );
}

function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && ref.current?.classList.add("in"),
      { threshold: 0.2 },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={"reveal " + className}>
      {children}
    </div>
  );
}

function App() {
  const [page, set] = useState(location.hash === "#studio" ? "studio" : "home");
  const [category, filter] = useState("All");
  const [start, choose] = useState<Card>();
  function go(next: string, card?: Card) {
    choose(card);
    set(next);
    scrollTo(0, 0);
    const url = next === "studio" ? "#studio" : "/";
    if (location.hash !== (next === "studio" ? "#studio" : ""))
      history.pushState(null, "", url);
  }
  useEffect(() => {
    const back = () => set(location.hash === "#studio" ? "studio" : "home");
    addEventListener("popstate", back);
    addEventListener("hashchange", back);
    return () => (
      removeEventListener("popstate", back),
      removeEventListener("hashchange", back)
    );
  }, []);
  if (received === false)
    return (
      <div className="lost">
        <h2>This card got lost in the post.</h2>
        <a href="/">Back to PostSpell</a>
      </div>
    );
  if (received) return <Viewer card={received} />;
  if (page === "studio")
    return <Studio start={start} home={() => go("home")} />;
  if (page === "demo") return <Viewer card={sample} close={() => go("home")} />;
  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const [gb, gl] = present("berry");
  return (
    <main className="home">
      <section className="hero">
        <LivingPainting />
        <Snow />
        <div className="topbar">
          <button
            className="brand"
            onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
          >
            <span className="seal">P</span>
            PostSpell
          </button>
          <nav>
            <button onClick={() => jump("unfold")}>How it opens</button>
            <button onClick={() => jump("presents")}>Hidden presents</button>
            <button onClick={() => jump("templates")}>Templates</button>
          </nav>
          <button className="paperBtn" onClick={() => go("studio")}>
            Make a card <ArrowRight />
          </button>
        </div>
        <div className="pitch">
          <p className="hand">a little paper world, sent by link</p>
          <h1>
            Cards that <em>unfold</em>
            <br />
            into a whole scene.
          </h1>
          <p className="lede">
            Make a pop-up scene or a tunnel book with paper and stickers. Hide
            presents with secret notes. Send one link and watch it open.
          </p>
          <div className="actions">
            <button className="berry big" onClick={() => go("studio")}>
              Start making <ArrowRight />
            </button>
            <button className="paperBtn big" onClick={() => go("demo")}>
              <Play /> Open the 3D castle
            </button>
          </div>
        </div>
        <svg
          className="torn"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path d="M0 60V28l40-8 30 10 55-14 40 12 60-18 35 10 50-6 45 14 70-16 40 8 55-10 30 12 60-14 45 10 50-8 40 12 65-16 35 8 55-6 40 12 60-14 45 8 50-10 40 14 40-8 45 10 60-12 50 8L1200 26V60Z" />
        </svg>
      </section>

      <section id="unfold" className="kraft split">
        <Reveal className="copy">
          <p className="hand">how it opens</p>
          <h2>
            Not two flaps. <em>A whole world.</em>
          </h2>
          <p>
            Open a pop-up stage and watch the scenery stand up. Or choose a
            tunnel book and peek through four layers of paper joined by
            accordion folds.
          </p>
          <p>
            Put the moon on the back wall, the trees in the middle and the fox
            right at the front. Drag to rotate the card and look between the
            layers.
          </p>
        </Reveal>
        <Reveal className="art">
          <Tunnel
            card={templates.find((t) => t.name === "Snowy pines")!.card}
          />
        </Reveal>
      </section>

      <section id="presents" className="cream split flip">
        <Reveal className="art">
          <div className="presentDemo">
            <span className="giftPair">
              <img src={gb} alt="" />
              <img className="lid" src={gl} alt="" />
            </span>
            <div className="paperNote">
              <small>present 1 of 3</small>
              Coffee date when you're back. My treat.
            </div>
          </div>
        </Reveal>
        <Reveal className="copy">
          <p className="hand">a treasure hunt inside</p>
          <h2>
            Hide little presents <em>anywhere.</em>
          </h2>
          <p>
            Wrap a present, write a secret message inside and tuck it behind a
            snowman, under a tree or on the very back layer. Your friend sees a
            counter like “1 of 3 presents found” and taps each one to unwrap it.
          </p>
          <button className="berry" onClick={() => go("studio")}>
            Hide your first present <ArrowRight />
          </button>
        </Reveal>
      </section>

      <section id="templates" className="kraft">
        <Reveal>
          <p className="hand center">start from something lovely</p>
          <h2 className="center">
            Templates for every <em>occasion.</em>
          </h2>
          <p className="center sub">
            Christmas, New Year, birthdays, love notes and thank-yous. Every
            piece can be moved, recoloured or swapped.
          </p>
        </Reveal>
        <div className="pills editions">
          {[
            "All",
            "Christmas",
            "Birthday",
            "Love",
            "New Year",
            "Thank you",
          ].map((o) => (
            <button
              key={o}
              aria-pressed={category === o}
              onClick={() => filter(o)}
            >
              {o === "Love" ? "Love letters" : o}
            </button>
          ))}
        </div>
        <div className="shelf">
          {templates
            .filter(
              (t) =>
                t.occasion !== "Blank" &&
                (category === "All" || t.occasion === category),
            )
            .map((t, i) => (
              <button
                key={t.name}
                className="pinned"
                style={
                  {
                    "--tilt": [-3, 2, -1.5, 3, -2.5, 1.5, -2][i % 7] + "deg",
                  } as React.CSSProperties
                }
                onClick={() => go("studio", t.card)}
              >
                <span className="pin" />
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
      </section>

      <section className="cream">
        <Reveal>
          <h2 className="center">
            Everything is <em>yours to change.</em>
          </h2>
        </Reveal>
        <div className="stamps">
          {[
            [
              Palette,
              "Any colour",
              "A colour wheel for backgrounds, paper, text and sticker tints.",
            ],
            [
              Camera,
              "Your photos",
              "From your gallery or files, in polaroids, lockets, stamps or film strips.",
            ],
            [
              Sticker,
              "Sticker shelves",
              "Watercolour, scrapbook and doodle stickers, plus your own.",
            ],
            [
              LayoutTemplate,
              "Real card shapes",
              "Portrait 5×7, postcard or square, on paper, patterns or scenes.",
            ],
          ].map(([Icon, title, text], i) => {
            const I = Icon as typeof Palette;
            return (
              <div className="postage" key={i}>
                <div>
                  <I />
                  <h3>{title as string}</h3>
                  <p>{text as string}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="finale">
        <div>
          <h2>
            Somebody would love <em>a little paper world.</em>
          </h2>
          <button className="berry big" onClick={() => go("studio")}>
            Make yours <ArrowRight />
          </button>
          <p className="fine">No sign-up. Free. Works on phones.</p>
        </div>
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
