import { backdrop, fonts, type Card } from "./card";
import { sticker, grain } from "./art";
export const covers = [
  "Porthole",
  "Winter gilt",
  "Garden party",
  "Airmail",
  "Stargazer",
];
export const emblems = [
  "Castle",
  "Cake",
  "Roses",
  "Valentine",
  "Dollhouse",
  "Garden",
  "Balloons",
  "Parcel",
  "Moon",
  "Deer",
];
export function Cover({
  card,
  open,
  disabled,
}: {
  card: Card;
  open?: () => void;
  disabled?: boolean;
}) {
  const kind = card.cover ?? 0;
  const ink = card.coverColor || card.paper;
  const art =
    card.coverArt ||
    "px:" + ["Moon", "Castle", "Cake", "Valentine", "Moon"][kind];
  const style =
    kind === 0
      ? { backgroundImage: grain }
      : kind === 3
        ? { background: "#fff2d9", color: ink }
        : backdrop({
            bg: ["", "p:snow", "p:gingham", "", "p:stars"][kind],
            bgA: kind === 2 ? "#ffefda" : ink,
            bgB: kind === 2 ? ink : "#ffffff22",
          });
  return (
    <button
      type="button"
      aria-label="Open card"
      className={"front design" + kind}
      disabled={disabled}
      onClick={open}
      style={{ backgroundColor: ink, ...style }}
    >
      {kind === 0 ? (
        <span className="peep" />
      ) : (
        <>
          <span className="rim" />
          <span className="emblem">
            <img src={sticker(art)} alt="" />
          </span>
        </>
      )}
      <b
        style={{
          fontFamily: fonts[card.coverFont ?? 0].css,
          fontSize: (card.title.length > 23 ? 5 : 7) + "cqw",
        }}
      >
        {card.title || "For you"}
      </b>
      <small>Tap to open</small>
    </button>
  );
}
