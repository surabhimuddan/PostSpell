import * as T from "three";
import { fonts, type Layer, type Card } from "./card";
import { scenes, sticker, patterns } from "./art";

function surface(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return { ctx, map };
}
function load(
  map: T.CanvasTexture,
  url: string,
  paint: (img: HTMLImageElement) => void,
  refresh: () => void,
) {
  const img = new Image();
  const cancel = () => {
    img.onload = null;
  };
  map.addEventListener("dispose", cancel);
  img.onload = () => {
    map.removeEventListener("dispose", cancel);
    paint(img);
    map.needsUpdate = true;
    refresh();
  };
  img.src = url;
}
function crop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.width, h / img.height);
  ctx.drawImage(
    img,
    (img.width - w / scale) / 2,
    (img.height - h / scale) / 2,
    w / scale,
    h / scale,
    x,
    y,
    w,
    h,
  );
}
// One continuous illustration across the spine, clipped into two page textures.
export function stationery(card: Card, refresh: () => void) {
  const { ctx, map } = surface(1200, 792);
  const [kind, id] = card.bg.split(":");
  const a = card.bgA,
    b = card.bgB;
  ctx.fillStyle = a;
  if (kind === "g") {
    const grad = ctx.createLinearGradient(0, 0, 180, 792);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    ctx.fillStyle = grad;
  }
  ctx.fillRect(0, 0, 1200, 792);
  if (kind === "img" || kind === "s") {
    const url =
      kind === "img"
        ? card.bgImg
        : scenes.find((s) => s.id === id)?.css.match(/^url\("?(.+?)"?\)$/)?.[1];
    if (url) load(map, url, (img) => crop(ctx, img, 0, 0, 1200, 792), refresh);
  }
  if (kind === "t") {
    ctx.fillStyle = "#42230922";
    for (let j = 0; j < 25000; j++)
      ctx.fillRect(
        Math.random() * 1200,
        Math.random() * 792,
        id === "kraft" ? 9 : 1,
        id === "felt" ? 6 : 1,
      );
    if (id === "linen")
      for (let j = 0; j < 1200; j += 5) {
        ctx.fillRect(j, 0, 1, 792);
        ctx.fillRect(0, j, 1200, 1);
      }
  }
  if (kind === "p") {
    ctx.fillStyle = b;
    if (id === "dots") {
      for (let y = 0; y < 800; y += 40)
        for (let x = 0; x < 1200; x += 40) {
          ctx.beginPath();
          ctx.arc(x + (y % 80) / 2, y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
    } else if (id === "gingham" || id === "plaid") {
      ctx.globalAlpha = 0.42;
      for (let j = 0; j < 1200; j += 56)
        for (const k of id === "plaid" ? [20, 4] : [28]) {
          ctx.fillRect(j + k, 0, k, 792);
          ctx.fillRect(0, j + k, 1200, k);
        }
    } else if (id === "stripes") {
      ctx.save();
      ctx.rotate(-Math.PI / 4);
      for (let i = -800; i < 1200; i += 56) ctx.fillRect(i, 0, 25, 1600);
      ctx.restore();
    } else {
      const url = patterns
        .find((p) => p.id === id)
        ?.css(a, b)[0]
        .split('"')[1];
      if (url)
        load(
          map,
          url,
          (img) => {
            for (let x = 0; x < 1200; x += 104)
              for (let y = 0; y < 792; y += 104)
                ctx.drawImage(img, x, y, 104, 104);
          },
          refresh,
        );
    }
  }
  return map;
}
export function printPiece(item: Layer, ink: string, refresh: () => void) {
  const strip = item.kind === "photo" && item.frame === 4;
  const pics = [item.src, ...(item.more ?? [])];
  const note = item.kind === "text" && item.frame === 1;
  const h =
    item.kind === "text"
      ? note
        ? 440
        : 180
      : strip
        ? pics.length * 420 + 40
        : item.frame === 1
          ? 640
          : 540;
  const { ctx, map } = surface(540, h);
  if (item.kind === "text") {
    ctx.fillStyle = "#fff5de";
    ctx.fillRect(0, 0, 540, h);
    ctx.fillStyle = item.tint || ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lines: string[] = [];
    for (const line of item.src.split("\n"))
      lines.push(...(line.match(note ? /.{1,25}/gu : /.{1,19}/gu) || [""]));
    const step = Math.min(85, (h - 18) / lines.length);
    ctx.font = "600 " + step * 0.86 + "px " + fonts[item.font ?? 0].css;
    lines.forEach((line, i) =>
      ctx.fillText(line, 270, h / 2 + (i - (lines.length - 1) / 2) * step, 505),
    );
  } else if (item.kind === "sticker") {
    load(
      map,
      sticker(item.src, item.tint),
      (img) => {
        ctx.drawImage(img, 0, 0, 540, 540);
        if (item.tint && item.src.startsWith("px:")) {
          ctx.globalCompositeOperation = "source-atop";
          ctx.fillStyle = item.tint + "80";
          ctx.fillRect(0, 0, 540, 540);
        }
      },
      refresh,
    );
  } else {
    const frame = item.frame || 0;
    ctx.fillStyle = item.tint || (strip ? "#30282c" : "#fff7e7");
    if (frame === 3) {
      ctx.beginPath();
      ctx.arc(270, 270, 270, 0, Math.PI * 2);
      ctx.fill();
    } else if (frame === 6) {
      ctx.beginPath();
      ctx.roundRect(0, 0, 540, 540, [250, 250, 0, 0]);
      ctx.fill();
    } else if (frame !== 0) ctx.fillRect(0, 0, 540, h);
    if (frame === 5 || strip) {
      ctx.fillStyle = "#fff4d9";
      ctx.globalCompositeOperation = strip ? "source-over" : "destination-out";
      for (let j = 0; j < h; j += 36)
        for (const x of [0, 540]) {
          if (strip) ctx.fillRect(x === 0 ? 12 : 506, j, 22, 23);
          else
            for (const [a, b] of [
              [x, j],
              [j, x],
            ]) {
              ctx.beginPath();
              ctx.arc(a, b, 10, 0, Math.PI * 2);
              ctx.fill();
            }
        }
      ctx.globalCompositeOperation = "source-over";
    }
    if (frame === 1) {
      ctx.fillStyle = "#4f3331";
      ctx.textAlign = "center";
      ctx.font = "bold 61px Caveat, cursive";
      ctx.fillText(item.caption || "", 270, 594, 485);
    }
    (strip ? pics : [item.src]).forEach((src, i) =>
      load(
        map,
        src,
        (img) => {
          ctx.save();
          if (!frame) {
            const scale = 540 / Math.max(img.width, img.height);
            ctx.drawImage(
              img,
              (540 - img.width * scale) / 2,
              540 - img.height * scale,
              img.width * scale,
              img.height * scale,
            );
          } else if (strip) crop(ctx, img, 50, 40 + 420 * i, 440, 380);
          else {
            if (frame === 3 || frame === 6) {
              ctx.beginPath();
              if (frame === 3) ctx.arc(270, 270, 242, 0, Math.PI * 2);
              else ctx.roundRect(28, 28, 484, 484, [228, 228, 0, 0]);
              ctx.clip();
            }
            crop(ctx, img, 28, 28, 484, 484);
            if (frame === 2) {
              ctx.fillStyle = "#dbab67cd";
              for (const x of [10, 380]) ctx.fillRect(x, 2, 150, 55);
            }
          }
          ctx.restore();
        },
        refresh,
      ),
    );
  }
  return { map, ratio: h / 540 };
}
