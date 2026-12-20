import { useState, useEffect } from "react";
import { Sparkles, Undo2 } from "lucide-react";
import { design, interpret, mode, enableAI } from "./spells";
import { type Card } from "./card";

export default function Designer({
  card,
  used,
  apply,
  reset,
}: {
  card: Card;
  used: number;
  apply: (card: Card, charge: boolean) => void;
  reset: () => void;
}) {
  const [device, report] = useState("checking");
  useEffect(() => {
    mode().then(report);
  }, []);
  const [text, set] = useState(""),
    [feedback, say] = useState(""),
    [busy, wait] = useState(false);
  const [undo, save] = useState<{ before: Card; after: Card }>();
  async function cast() {
    if (!text.trim() || busy || used >= 5) return;
    wait(true);
    try {
      const { command, engine } = await interpret(text);
      let after = design(card, command);
      if (JSON.stringify(card) === JSON.stringify(after))
        after = design(card, text);
      const changes = Object.keys(card).filter(
        (k) =>
          JSON.stringify(card[k as keyof Card]) !==
          JSON.stringify(after[k as keyof Card]),
      );
      if (!changes.length) {
        apply(card, true);
        say(
          "No change. Try “Add a deer on the right” or “Make the tree bigger”. ",
        );
        return;
      }
      save({ before: card, after });
      apply(after, true);
      set("");
      say(
        engine +
          " · Updated " +
          changes
            .map(
              (k) =>
                ({
                  items: "stickers",
                  weather: "atmosphere",
                  color: "binding",
                  table: "tabletop",
                })[k] || k,
            )
            .join(", "),
      );
    } finally {
      wait(false);
    }
  }
  return (
    <form
      className="designer"
      onSubmit={(e) => {
        e.preventDefault();
        void cast();
      }}
    >
      <div>
        <strong>✦ Spellsmith</strong>
        <span>{5 - used} of 5 left</span>
      </div>
      <textarea
        aria-label="Design request"
        maxLength={300}
        rows={3}
        placeholder="Make it dreamy, add 3 stars and move the moon left…"
        value={text}
        disabled={busy || used >= 5}
        onChange={(e) => set(e.target.value)}
      />
      <div>
        {used < 5 ? (
          <button
            type="submit"
            className="gold"
            disabled={busy || !text.trim()}
          >
            <Sparkles />
            {busy ? "Designing…" : "Apply spell"}
          </button>
        ) : (
          <span>Manual editing is still open.</span>
        )}
        {undo && card === undo.after && (
          <button
            type="button"
            onClick={() => {
              apply(undo.before, false);
              save(undefined);
              say("Last edit undone.");
            }}
          >
            <Undo2 /> Undo
          </button>
        )}
      </div>
      <p role="status">
        {feedback ||
          (device === "available"
            ? "On-device AI ready"
            : "Local designer · use short commands")}
      </p>
      {device === "downloadable" && (
        <button
          type="button"
          className="fresh"
          disabled={busy}
          onClick={async () => {
            wait(true);
            say("Preparing on-device AI…");
            try {
              report(await enableAI());
              say("");
            } catch {
              say("Local commands remain available.");
            } finally {
              wait(false);
            }
          }}
        >
          Enable Chrome AI · large model download
        </button>
      )}
      <details>
        <summary>Try a prompt</summary>
        {[
          "Make it cozy, add a deer on the right",
          "Fireflies, plum binding, slow opening",
          "Title “For Mia”, greeting “Wish you were here”",
        ].map((t) => (
          <button type="button" key={t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </details>
      <button
        className="fresh"
        type="button"
        disabled={busy}
        onClick={() => {
          if (confirm("Replace this draft with a new Christmas card?")) {
            reset();
            set("");
            say("");
            save(undefined);
          }
        }}
      >
        Start a new card
      </button>
    </form>
  );
}
