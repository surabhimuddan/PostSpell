import { createRoot } from "react-dom/client";
import { useState } from "react";
import {
  Mail,
  Sparkles,
  ArrowRight,
  Play,
  X,
  Snowflake,
  Pause,
  ChevronDown,
} from "lucide-react";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import "./style.css";
import Studio from "./Studio";
import Viewer from "./Viewer";
import { sample, readCard } from "./card";

const received = readCard();
function App() {
  const [page, set] = useState(location.hash === "#studio" ? "studio" : "home");
  const [panel, show] = useState("");
  const [still, pause] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  function go(next: string) {
    show("");
    set(next);
    history.replaceState(null, "", next === "studio" ? "#studio" : "/");
  }
  if (received === false)
    return (
      <center>
        We couldn't read this card. <a href="/">Home</a>
      </center>
    );
  if (received) return <Viewer card={received} />;
  if (page === "studio") return <Studio home={() => go("home")} />;
  if (page === "demo") return <Viewer card={sample} close={() => go("home")} />;
  return (
    <main className={still ? "still" : ""}>
      <div className="sky" />
      <div className="stars">
        {Array.from({ length: 54 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 71) % 100) + "%",
              top: ((i * 37) % 96) + "%",
              animationDelay: -i * 0.43 + "s",
              fontSize: i % 4 ? 10 : 22,
            }}
          >
            ✦
          </i>
        ))}
      </div>
      <header>
        <button className="brand" onClick={() => show("")}>
          <span>
            <Mail />
            <Sparkles size={15} />
          </span>
          PostSpell
        </button>
        <nav>
          <button onClick={() => show("cards")}>
            Cards <ChevronDown />
          </button>
          <button onClick={() => show("how")}>How it works</button>
        </nav>
        <button className="outlineBtn" onClick={() => show("cards")}>
          Create a card <ArrowRight />
        </button>
      </header>
      <section className="hero">
        <small>✦　 THE CHRISTMAS COLLECTION　 ✦</small>
        <h1>
          A little magic,
          <br />
          <em>sent by you.</em>
        </h1>
        <p>
          Design a pop-up Christmas card with photos, stickers
          <br className="hidden sm:block" /> and a personal note. Send it with a
          single link.
        </p>
        <div className="actions">
          <button className="gold" onClick={() => go("studio")}>
            <Sparkles /> Create a card
          </button>
          <button onClick={() => go("demo")}>
            <Play /> See a sample
          </button>
        </div>
      </section>
      <button
        className="motion"
        aria-label={still ? "Play animation" : "Pause animation"}
        onClick={() => pause(!still)}
      >
        {still ? <Play /> : <Pause />}
      </button>
      {panel && (
        <div className="overlay" onClick={() => show("")}>
          <article onClick={(e) => e.stopPropagation()}>
            <button
              className="float-right"
              aria-label="Close"
              onClick={() => show("")}
            >
              <X />
            </button>
            {panel === "how" ? (
              <>
                <h2>How it works</h2>
                <p>1. Pick a Christmas backdrop and paper shape.</p>
                <p>
                  2. Drag cutouts into place, add a note and preview the pop-up.
                </p>
                <p>
                  3. Copy the link and send it to a friend. They can open it
                  without an account.
                </p>
              </>
            ) : (
              <>
                <h2>Choose a card</h2>
                <p>Our first collection</p>
              </>
            )}
            <button className="gold" onClick={() => go("studio")}>
              <Snowflake /> Christmas <ArrowRight />
            </button>
          </article>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
