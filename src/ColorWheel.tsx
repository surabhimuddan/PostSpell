import { useEffect, useRef, useState } from "react";
import { Pipette, X } from "lucide-react";
import { cozy } from "./art";

function toHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255,
    g = ((n >> 8) & 255) / 255,
    b = (n & 255) / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    l = (max + min) / 2,
    d = max - min;
  if (!d) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h =
    max === r
      ? ((g - b) / d + 6) % 6
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}
function toHex(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c =
      l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return "#" + f(0) + f(8) + f(4);
}
const recent: string[] = [];

/** A swatch button that opens a hue wheel, lightness slider, presets and hex entry. */
export default function ColorWheel({
  label,
  value,
  onChange,
  allowNone,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  allowNone?: boolean;
}) {
  const [open, show] = useState(false);
  const [hsl, setHsl] = useState(() => toHsl(value || "#9e2a35"));
  const [typed, type] = useState(value);
  const pop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (value) {
      setHsl(toHsl(value));
      type(value);
    }
  }, [value]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!pop.current?.parentElement?.contains(e.target as Node)) close();
    };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  });
  function close() {
    show(false);
    if (value && !recent.includes(value)) {
      recent.unshift(value);
      recent.length = Math.min(recent.length, 6);
    }
  }
  function pick(h: number, s: number, l: number) {
    setHsl([h, s, l]);
    onChange(toHex(h, s, l));
  }
  function wheel(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    const h = ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360;
    const s = Math.min(100, (Math.hypot(x, y) / (r.width / 2)) * 100);
    pick(h, s, hsl[2] > 85 || hsl[2] < 10 ? 50 : hsl[2]);
  }
  const [h, s, l] = hsl;
  const dot = {
    left: 50 + Math.sin((h * Math.PI) / 180) * s * 0.5 + "%",
    top: 50 - Math.cos((h * Math.PI) / 180) * s * 0.5 + "%",
  };
  return (
    <div className="colour">
      <button
        type="button"
        className="swatch"
        aria-label={label + " colour"}
        aria-expanded={open}
        onClick={() => (open ? close() : show(true))}
      >
        <span
          style={{ background: value || "transparent" }}
          className={value ? "" : "none"}
        />
        {label}
      </button>
      {open && (
        <div
          className="wheelPop"
          ref={pop}
          role="dialog"
          aria-label={label + " colour picker"}
        >
          <div
            className="wheel"
            style={{ "--l": l + "%" } as React.CSSProperties}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              wheel(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) wheel(e);
            }}
          >
            <i style={{ ...dot, background: value || "#fff" }} />
          </div>
          <label className="light">
            <span>Light</span>
            <input
              type="range"
              min="5"
              max="95"
              value={Math.round(l)}
              style={{
                background: `linear-gradient(90deg,#000,${toHex(h, s, 50)},#fff)`,
              }}
              onChange={(e) => pick(h, s, +e.target.value)}
            />
          </label>
          <div className="presets">
            {[...recent, ...cozy.filter((c) => !recent.includes(c))]
              .slice(0, 14)
              .map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  style={{ background: c }}
                  aria-pressed={c === value}
                  onClick={() => {
                    setHsl(toHsl(c));
                    onChange(c);
                  }}
                />
              ))}
          </div>
          <div className="hexRow">
            <input
              aria-label="Hex colour"
              value={typed}
              maxLength={7}
              onChange={(e) => {
                type(e.target.value);
                if (/^#[0-9a-f]{6}$/i.test(e.target.value))
                  onChange(e.target.value.toLowerCase());
              }}
            />
            {"EyeDropper" in window && (
              <button
                type="button"
                className="icon"
                aria-label="Pick from screen"
                onClick={async () => {
                  try {
                    const ED = (
                      window as unknown as {
                        EyeDropper: new () => {
                          open: () => Promise<{ sRGBHex: string }>;
                        };
                      }
                    ).EyeDropper;
                    onChange((await new ED().open()).sRGBHex);
                  } catch {
                    /* cancelled */
                  }
                }}
              >
                <Pipette />
              </button>
            )}
            {allowNone && (
              <button
                type="button"
                className="chip small"
                onClick={() => onChange("")}
              >
                <X /> Original
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
