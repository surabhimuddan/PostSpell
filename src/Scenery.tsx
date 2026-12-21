import type { Card } from "./card";

/** Separate paper silhouettes on the back and middle sheets of a pop-up. */
export function Scenery({ card, depth }: { card: Card; depth: number }) {
  if (card.mode !== "stage" || !card.trim || depth > 2) return null;
  const winter = card.trim === 1,
    party = card.trim === 2;
  const ink = card.paper;
  const light = winter ? "#dee9e2" : party ? "#ffdbc4" : "#ffdce0";
  const gold = "#d89947";
  if (depth === 0)
    return (
      <svg
        className="scenery"
        viewBox="0 0 600 600"
        preserveAspectRatio="none"
        aria-hidden
      >
        <rect
          x="14"
          y="14"
          width="572"
          height="572"
          fill="none"
          stroke={gold}
          strokeWidth="2"
          rx="32"
        />
        {[false, true].map((right) => (
          <g
            key={String(right)}
            transform={right ? "translate(600 0) scale(-1 1)" : undefined}
          >
            <path
              d="M0 41 Q84 206 179 12"
              stroke={gold}
              strokeWidth="3"
              fill="none"
            />
            {Array.from({ length: 9 }, (_, i) => {
              const t = i / 9,
                x = 168 * t + 11 * t * t,
                y = 41 + 330 * t - 359 * t * t;
              return (
                <g
                  key={i}
                  transform={
                    "translate(" +
                    x +
                    " " +
                    y +
                    ") rotate(" +
                    (45 - 85 * t) +
                    ")"
                  }
                >
                  {party ? (
                    <path
                      d="M0 0h22L10 38Z"
                      fill={["#cb5968", "#55a39f", "#ffd68a"][i % 3]}
                      stroke="#fff7df"
                      strokeWidth="2"
                    />
                  ) : (
                    <>
                      <path
                        d={"M0 0v" + (i % 2 ? 44 : 16)}
                        stroke={gold}
                        strokeWidth="1.5"
                      />
                      <circle
                        cy={i % 2 ? 44 : 16}
                        r="6"
                        fill={i % 2 ? gold : light}
                        stroke="white"
                      />
                    </>
                  )}
                </g>
              );
            })}
            <path
              d="M0 403Q108 273 322 417V600H0Z"
              fill={winter ? "#6e96a8" : light}
            />
            <path
              d="M0 404Q108 273 322 417"
              fill="none"
              stroke="#fff9e0"
              strokeWidth="8"
            />
          </g>
        ))}
      </svg>
    );
  return (
    <svg
      className="scenery"
      viewBox="0 0 600 600"
      preserveAspectRatio="none"
      aria-hidden
    >
      {depth === 1 && (
        <path
          d="M0 424Q142 526 311 428T600 413V600H0Z"
          fill={winter ? "#b8d5d5" : "#a4b49b"}
          stroke="#fff2cf"
          strokeWidth="7"
        />
      )}
      {depth === 2 && (
        <path
          d="M0 505Q155 553 303 525T600 475V600H0Z"
          fill={light}
          stroke="#fff5e0"
          strokeWidth="8"
        />
      )}
      {[false, true].map((right) => (
        <g
          key={String(right)}
          transform={right ? "translate(600 0) scale(-1 1)" : undefined}
        >
          {winter ? (
            <path
              d="M58 240L8 349H30L2 426H23L0 496H131L95 422H114L85 348H103Z"
              fill={depth === 1 ? "#376060" : ink}
              stroke="#f5edd9"
              strokeWidth="6"
              transform={
                depth === 2 ? "translate(0 190) scale(.72)" : undefined
              }
            />
          ) : (
            <g
              transform={
                depth === 1
                  ? "translate(48 390) rotate(-4) scale(.8)"
                  : "translate(45 585) rotate(10) scale(.68)"
              }
            >
              <path
                d="M0 0Q-28 -101 56 -186"
                fill="none"
                stroke="#4e7258"
                strokeWidth="6"
              />
              {Array.from({ length: 6 }, (_, i) => (
                <g
                  key={i}
                  transform={
                    "translate(" +
                    (i * i * 2 - 10) +
                    " " +
                    -i * 33 +
                    ") rotate(" +
                    (i % 2 ? -50 : 46) +
                    ")"
                  }
                >
                  <ellipse
                    cy="-22"
                    ry="30"
                    rx="12"
                    fill={i % 2 ? "#54806b" : "#80a77c"}
                    stroke="#ffefce"
                    strokeWidth="2"
                  />
                  {i % 2 === 1 && (
                    <g transform="translate(0 -49)">
                      {[0, 72, 144, 216, 288].map((a) => (
                        <ellipse
                          key={a}
                          transform={"rotate(" + a + ")"}
                          cy="-13"
                          ry="15"
                          rx="9"
                          fill={i === 3 ? "#f29a91" : "#fff1ca"}
                        />
                      ))}
                      <circle r="8" fill={gold} />
                    </g>
                  )}
                </g>
              ))}
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
