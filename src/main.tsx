import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import {
  Mail,
  Sparkles,
  ArrowRight,
  Play,
  Wand2,
  MousePointerClick,
  Send,
  Gift,
} from "lucide-react";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import "./card.css";
import "./style.css";
import Studio from "./Studio";
import Viewer, { Stage } from "./Viewer";
import { sample, readCard, themes, type Card } from "./card";

const received = readCard();
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Glittering trail that follows the mouse on the home page. */
function Trail() {
  useEffect(() => {
    if (calm() || matchMedia("(pointer: coarse)").matches) return;
    let last = 0;
    const glyphs = ["✦", "✧", "❄", "⋆", "✶"];
    function spawn(e: PointerEvent) {
      const now = performance.now();
      if (now - last < 28) return;
      last = now;
      const s = document.createElement("span");
      s.className = "trail";
      s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      s.style.left = e.clientX + "px";
      s.style.top = e.clientY + "px";
      s.style.setProperty("--dx", (Math.random() - 0.5) * 60 + "px");
      s.style.setProperty("--hue", Math.floor(Math.random() * 60) + "deg");
      document.body.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    }
    addEventListener("pointermove", spawn);
    return () => removeEventListener("pointermove", spawn);
  }, []);
  return null;
}

/** Headline whose letters wobble in a wave and bounce on hover. */
function Wiggle({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <span className="wiggle" aria-label={text}>
      {[...text].map((ch, i) => (
        <span
          key={i}
          aria-hidden
          style={{ "--i": i + offset } as React.CSSProperties}
        >
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}

function Stamp() {
  return (
    <svg className="stamp" viewBox="0 0 200 200" aria-hidden>
      <defs>
        <path
          id="ring"
          d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"
        />
      </defs>
      <circle cx="100" cy="100" r="96" />
      <text>
        <textPath href="#ring">
          ✦ POP-UP CARDS ✦ NO LOGIN ✦ ONE MAGIC LINK ✦ MADE BY YOU
        </textPath>
      </text>
      <text x="100" y="116" textAnchor="middle" className="core">
        ✉
      </text>
    </svg>
  );
}

/** The sample card floating in 3D, tilting toward the pointer. */
function HeroCard({ onOpen }: { onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (calm()) return;
    const el = ref.current!;
    function tilt(e: PointerEvent) {
      const x = e.clientX / innerWidth - 0.5,
        y = e.clientY / innerHeight - 0.5;
      el.style.setProperty("--rx", -y * 18 + "deg");
      el.style.setProperty("--ry", x * 26 + "deg");
    }
    addEventListener("pointermove", tilt);
    return () => removeEventListener("pointermove", tilt);
  }, []);
  return (
    <button
      ref={ref}
      className="heroCard"
      onClick={onOpen}
      aria-label="Open the sample card"
    >
      <div className="float">
        <Stage card={sample} />
        <span className="ticket">
          <Play size={14} /> tap to unfold
        </span>
      </div>
      <Stamp />
    </button>
  );
}

function Marquee() {
  const words = [
    "Merry",
    "Jolly",
    "Snowed in",
    "Cocoa",
    "Mistletoe",
    "Sparkle",
    "Pop!",
    "Fa la la",
    "Twinkle",
    "Ho ho ho",
  ];
  const line = (
    <div>
      {words.concat(words).map((w, i) => (
        <span key={i}>
          {w} <b>✦</b>
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" aria-hidden>
      <div className="lane">{line}</div>
      <div className="lane reverse">{line}</div>
    </div>
  );
}

function App() {
  const [page, set] = useState(location.hash === "#studio" ? "studio" : "home");
  const [preset, choose] = useState<Partial<Card>>();
  function go(next: string, style?: Partial<Card>) {
    choose(style);
    set(next);
    scrollTo(0, 0);
    history.replaceState(null, "", next === "studio" ? "#studio" : "/");
  }
  if (received === false)
    return (
      <div className="lost">
        <h2>This card got lost in the snow.</h2>
        <a href="/">Back to PostSpell</a>
      </div>
    );
  if (received) return <Viewer card={received} />;
  if (page === "studio")
    return <Studio preset={preset} home={() => go("home")} />;
  if (page === "demo") return <Viewer card={sample} close={() => go("home")} />;
  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  return (
    <main className="home">
      <Trail />
      <div className="sky" />
      <div className="aurora" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <div className="grain" aria-hidden />
      <div className="topbar">
        <button className="brand" onClick={() => scrollTo({ top: 0 })}>
          <span>
            <Mail />
            <Sparkles size={15} />
          </span>
          PostSpell
        </button>
        <nav>
          <button onClick={() => jump("vibes")}>Vibes</button>
          <button onClick={() => jump("how")}>How it works</button>
          <button onClick={() => go("demo")}>Sample</button>
        </nav>
        <button className="ghost" onClick={() => go("studio")}>
          Start <ArrowRight />
        </button>
      </div>

      <section className="hero">
        <div className="pitch">
          <p className="kicker">
            <span>✦</span> The Christmas collection · 2026
          </p>
          <h1>
            <Wiggle text="Send a" />
            <br />
            <em>
              <Wiggle text="little magic" offset={6} />
            </em>
            <br />
            <Wiggle text="by link." offset={17} />
          </h1>
          <p className="lede">
            Build a pop-up paper theatre with cutouts, secret notes and falling
            snow. Your friend opens one link and watches it unfold.
          </p>
          <div className="actions">
            <button className="gold" onClick={() => go("studio")}>
              <Wand2 /> Create a card
            </button>
            <button className="ghost" onClick={() => go("demo")}>
              <Play /> Watch a sample
            </button>
          </div>
          <ul className="perks">
            <li>No sign-up</li>
            <li>Free forever</li>
            <li>Works on phones</li>
          </ul>
        </div>
        <HeroCard onOpen={() => go("demo")} />
      </section>

      <Marquee />

      <section id="vibes" className="vibes">
        <h2>
          Pick a vibe. <em>Then make it yours.</em>
        </h2>
        <p className="sub">
          Every look is a starting point. Everything can be changed in the
          studio.
        </p>
        <div className="vibeGrid">
          {themes.map((t, i) => (
            <button
              key={t.name}
              className="vibe"
              style={
                { "--tilt": (i % 2 ? 3 : -3) + "deg" } as React.CSSProperties
              }
              onClick={() => go("studio", t.style)}
            >
              <div className="mini">
                <Stage card={{ ...sample, ...t.style }} />
              </div>
              <strong>{t.name}</strong>
              <span>{t.blurb}</span>
              <b className="go">
                Use this <ArrowRight size={14} />
              </b>
            </button>
          ))}
        </div>
      </section>

      <section id="how" className="how">
        <h2>
          Three steps. <em>Zero glue sticks.</em>
        </h2>
        <div className="stamps">
          {[
            [
              MousePointerClick,
              "Arrange",
              "Pick a scene, then drag trees, snowmen and your own photos onto the stage.",
            ],
            [
              Gift,
              "Hide surprises",
              "Tuck secret notes behind any cutout. They sparkle when tapped.",
            ],
            [
              Send,
              "Send the spell",
              "Copy one link or share to WhatsApp. It opens as a 3D pop-up card.",
            ],
          ].map(([Icon, title, text], i) => {
            const I = Icon as typeof Send;
            return (
              <div className="postage" key={i}>
                <div>
                  <small>No. {i + 1}</small>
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
        <h2>
          <Wiggle text="Go on," /> <em>cast it.</em>
        </h2>
        <button className="gold huge" onClick={() => go("studio")}>
          <Sparkles /> Open the studio
        </button>
        <p className="fine">
          Made with paper, pixels and a pinch of stardust. No music, no login.
        </p>
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
