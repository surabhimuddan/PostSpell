import { useEffect, useRef, useState } from "react";
import * as T from "three";
import gsap from "gsap";
import { tables, type Card } from "./card";
import { construct } from "./book";
import { X, RotateCcw, Mail, Minus, Plus, BookOpen } from "lucide-react";
import "./popup.css";

export default function PopBook({
  card: source,
  closed = false,
  edit,
  close,
  embedded = false,
}: {
  card: Card;
  closed?: boolean;
  edit?: {
    active: number;
    select: (i: number) => void;
    move: (i: number, p: { x: number; y: number; depth: number }) => void;
  };
  close?: () => void;
  embedded?: boolean;
}) {
  const [draft, setDraft] = useState(source);
  const card = embedded ? draft : source;
  const editing = useRef(edit);
  editing.current = edit;
  const focus = useRef<() => void>(() => {});
  useEffect(() => {
    focus.current();
  }, [edit?.active]);
  useEffect(() => {
    if (embedded) {
      const timer = setTimeout(() => setDraft(source), 95);
      return () => clearTimeout(timer);
    }
  }, [source, embedded]);
  const device = useRef<T.WebGLRenderer | null>(null);
  const view = useRef({ yaw: 0, pitch: 0, panX: 0, panY: 0, zoom: 1 });
  useEffect(
    () => () => {
      device.current?.dispose();
      device.current = null;
    },
    [],
  );

  const [found, mark] = useState<number[]>([]);
  const giftCount = card.items.filter((i) => i.kind === "gift").length;
  const redrawCard = useRef<(next: Card) => void>(() => {});
  const host = useRef<HTMLDivElement>(null);
  const controls = useRef({
    play: (_to: number) => {},
    seek: (_v: number) => {},
    orbit: (_angle: number, _zoom: number) => {},
    reset: () => {},
  });
  const [progress, set] = useState(0),
    [note, read] = useState(""),
    [failed, fail] = useState(false);
  useEffect(() => {
    const el = host.current!;
    fail(false);
    let renderer: T.WebGLRenderer;
    try {
      renderer = device.current ??= new T.WebGLRenderer({
        antialias: true,
        alpha: true,
      });
    } catch {
      fail(true);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = T.PCFShadowMap;
    el.appendChild(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-7, 7, 5, -5, 0.1, 100);
    scene.add(new T.HemisphereLight(0xfff6ef, 0xe1bec1, 1.91));
    const sun = new T.DirectionalLight(0xffebca, 2.05);
    sun.position.set(-5, 11, 6);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
      left: -8,
      right: 8,
      top: 8,
      bottom: -8,
      near: 0.1,
      far: 38,
    });
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = 0.013;
    sun.shadow.bias = -0.00025;
    scene.add(sun);
    const ground = new T.Mesh(
      new T.PlaneGeometry(70, 70),
      new T.ShadowMaterial({ opacity: 0.29 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const pose = { v: embedded && !closed ? 1 : 0 };
    let disposed = false,
      frame = 0;
    let { yaw, pitch, zoom, panX, panY } = view.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    reduced.addEventListener("change", refresh);
    function draw() {
      frame = 0;
      if (disposed) return;
      const aspect = el.clientWidth / Math.max(1, el.clientHeight);
      const t = Math.min(1, pose.v * 1.45),
        a = 0.14 + t * 0.26 + yaw,
        b = Math.max(0.12, Math.min(1.54, 1.05 - 0.55 * t + pitch));
      const half = Math.max(4.8 + 0.5 * t, (3.7 + 2.61 * t) / aspect) / zoom;
      camera.left = -half * aspect;
      camera.right = half * aspect;
      camera.top = half;
      camera.bottom = -half;
      camera.updateProjectionMatrix();
      const y = 0.25 + 1.17 * t;
      camera.position.set(
        21 * Math.sin(a) * Math.cos(b),
        y + 21 * Math.sin(b),
        21 * Math.cos(a) * Math.cos(b),
      );
      camera.lookAt(0, y, 0);
      camera.translateX(panX);
      camera.translateY(panY);
      window.clearTimeout(timer);
      if (
        book.tick(reduced.matches ? 0 : performance.now() / 1000, pose.v) &&
        !reduced.matches
      )
        timer = window.setTimeout(refresh, 17);
      renderer.render(scene, camera);
    }
    function refresh() {
      if (!frame && !disposed) frame = requestAnimationFrame(draw);
    }
    const book = construct(scene, card, refresh);

    const selection = new T.Box3Helper(new T.Box3(), 0xec9232);
    selection.visible = false;
    if (embedded) scene.add(selection);
    function highlight() {
      const piece = book.pieces.find(
        (p) => p.userData.index === editing.current?.active,
      );
      selection.visible = !!piece && !closed;
      if (piece) {
        book.root.updateMatrixWorld(true);
        selection.box.setFromObject(piece).expandByScalar(0.045);
      }
      refresh();
    }
    focus.current = highlight;
    function update() {
      book.pose(pose.v);
      renderer.shadowMap.needsUpdate = true;
      set(pose.v);
      refresh();
    }
    function seek(v: number) {
      gsap.killTweensOf(pose);
      pose.v = v;
      update();
    }
    function play(v: number) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        return seek(v);
      gsap.to(pose, {
        overwrite: true,
        v,
        duration: (Math.abs(pose.v - v) * 3.65) / card.speed,
        ease: "power1.inOut",
        onUpdate: update,
      });
    }
    function orbit(angle: number, delta: number) {
      yaw += angle;
      zoom = T.MathUtils.clamp(zoom + delta, 0.58, 4.5);
      refresh();
    }
    controls.current = {
      play,
      seek,
      orbit,
      reset() {
        panX = panY = yaw = pitch = 0;
        zoom = 1;
        refresh();
      },
    };
    const resize = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      refresh();
    });
    resize.observe(el);
    let drag: { x: number; y: number; distance: number } | null = null;
    const pointers = new Map<number, T.Vector2>();
    const distance = () => {
      const [a, b] = [...pointers.values()];
      return a.distanceTo(b);
    };

    function cast(e: PointerEvent) {
      const rect = el.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - rect.left) * 2) / rect.width - 1,
          1 - ((e.clientY - rect.top) * 2) / rect.height,
        ),
        camera,
      );
      return ray;
    }
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -0.28);
    let moving: { piece: T.Group; offset: T.Vector3 } | null = null;
    el.onpointerdown = (e) => {
      if (
        embedded &&
        !closed &&
        editing.current &&
        !e.shiftKey &&
        pointers.size === 0
      ) {
        const ray = cast(e);
        const hit = ray.intersectObjects(book.pieces, true)[0];
        let target: T.Object3D | undefined = hit?.object;
        while (target && target.userData.index === undefined)
          target = target.parent ?? undefined;
        editing.current.select(target?.userData.index ?? -1);
        if (target) {
          const point = ray.ray.intersectPlane(plane, new T.Vector3());
          if (point)
            moving = {
              piece: target as T.Group,
              offset: target.position.clone().sub(point),
            };
        }
      }
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
      drag = {
        x: e.clientX,
        y: e.clientY,
        distance: pointers.size > 1 ? 10 : 0,
      };
    };
    function pan(dx: number, dy: number, factor = 1) {
      const scale = (factor * camera.top * 2) / el.clientHeight;
      panX = T.MathUtils.clamp(panX - dx * scale, -5, 5);
      panY = T.MathUtils.clamp(panY + dy * scale, -4, 4);
    }
    el.onpointermove = (e) => {
      if (!drag || !pointers.has(e.pointerId)) return;
      if (pointers.size > 1) {
        if (moving) {
          moving = null;
          book.pose(pose.v);
          highlight();
        }
        const before = distance();
        const last = pointers.get(e.pointerId)!;
        pan(e.clientX - last.x, e.clientY - last.y, 0.5);
        pointers.get(e.pointerId)!.set(e.clientX, e.clientY);
        orbit(0, (distance() - before) * 0.006);
        return;
      }
      pointers.get(e.pointerId)!.set(e.clientX, e.clientY);
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (moving) {
        const point = cast(e).ray.intersectPlane(plane, new T.Vector3());
        if (point) {
          point.add(moving.offset);
          moving.piece.position.x = T.MathUtils.clamp(point.x, -4.25, 4.25);
          moving.piece.position.z = T.MathUtils.clamp(point.z, -2.37, 2.37);
          highlight();
        }
      } else if (e.shiftKey) pan(dx, dy);
      else {
        yaw -= dx * 0.009;
        pitch = T.MathUtils.clamp(pitch + dy * 0.007, -0.4, 1);
      }
      drag = {
        x: e.clientX,
        y: e.clientY,
        distance: drag.distance + Math.abs(dx) + Math.abs(dy),
      };
      refresh();
    };
    el.onpointerup = (e) => {
      pointers.delete(e.pointerId);

      if (moving) {
        const { piece } = moving;
        if (drag && drag.distance >= 2) {
          const index = piece.userData.index,
            z = piece.position.z - index * 0.002;
          const depth = T.MathUtils.clamp(Math.round(z / 1.18 + 1.5), 0, 3);
          editing.current?.move(index, {
            x: Math.round(50 + piece.position.x / 0.085),
            depth,
            y: T.MathUtils.clamp(
              Math.round(50 + (z - (depth - 1.5) * 1.18) / 0.012),
              0,
              100,
            ),
          });
        }
        moving = null;
      }
      if (!embedded && drag && drag.distance < 6) {
        if (pose.v === 0) play(1);
        else {
          const rect = el.getBoundingClientRect(),
            ray = new T.Raycaster();
          ray.setFromCamera(
            new T.Vector2(
              ((e.clientX - rect.left) / rect.width) * 2 - 1,
              1 - ((e.clientY - rect.top) / rect.height) * 2,
            ),
            camera,
          );
          for (const gift of book.gifts)
            if (ray.intersectObject(gift, true).length) {
              mark((previous) =>
                previous.includes(gift.userData.index)
                  ? previous
                  : [...previous, gift.userData.index],
              );
              read(gift.userData.note);
              break;
            }
        }
      }
      drag = null;
    };
    el.onpointercancel = () => {
      moving = null;
      book.pose(pose.v);
      highlight();
      drag = null;
      pointers.clear();
    };
    el.onwheel = (e) => {
      e.preventDefault();
      orbit(0, -e.deltaY * 0.001);
    };

    let items = card.items,
      ink = card.ink;

    redrawCard.current = (next) => {
      if (items === next.items && ink === next.ink) return;
      items = next.items;
      ink = next.ink;
      book.decorate(items, ink);
      update();
      highlight();
    };
    update();
    highlight();
    return () => {
      view.current = { yaw, pitch, zoom, panX, panY };
      selection.dispose();
      focus.current = () => {};
      disposed = true;
      window.clearTimeout(timer);
      reduced.removeEventListener("change", refresh);
      cancelAnimationFrame(frame);
      gsap.killTweensOf(pose);
      resize.disconnect();
      el.onpointercancel =
        el.onpointerdown =
        el.onpointermove =
        el.onpointerup =
        el.onwheel =
          null;
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      sun.shadow.dispose();
      redrawCard.current = () => {};
      renderer.renderLists.dispose();
      renderer.domElement.remove();
    };
  }, [
    card.structure,
    card.shape,
    card.bg,
    card.bgA,
    card.bgB,
    card.bgImg,
    card.cover,
    card.coverArt,
    card.coverFont,
    card.coverColor,
    card.title,
    card.paper,
    card.life,
    card.speed,
    embedded,
    closed,
  ]);
  useEffect(() => {
    redrawCard.current(card);
  }, [card]);
  return (
    <div className="paperWorld" style={{ background: tables[card.table][1] }}>
      <div ref={host} className="worldCanvas" />
      {!embedded &&
        (close ? (
          <button className="exit" onClick={close}>
            <X /> Back to editing
          </button>
        ) : (
          <a className="exit" href="/">
            <Mail /> Make yours
          </a>
        ))}
      {card.weather !== 0 && progress === 1 && (
        <div className={"weather w" + card.weather}>
          {Array.from({ length: 23 }, (_, i) => (
            <span
              key={i}
              style={{
                left: ((i * 71) % 100) + "%",
                animationDuration: 8 + (i % 6) + "s",
                animationDelay: -i * 0.8 + "s",
                background:
                  card.weather === 3
                    ? ["#cc4547", "#f2bd51", "#7eab88"][i % 3]
                    : undefined,
              }}
            >
              {card.weather === 4 ? "♥" : ""}
            </span>
          ))}
        </div>
      )}
      {failed ? (
        <div className="overlay">
          <article className="slip">
            This book needs WebGL 2. Try a browser with hardware acceleration
            enabled.<a href="/">Home</a>
          </article>
        </div>
      ) : embedded ? null : (
        <>
          {progress === 0 ? (
            <button
              className="openBook front"
              aria-label="Open card"
              onClick={() => controls.current.play(1)}
            >
              <b>{card.title}</b>Open the book ✦
            </button>
          ) : (
            <>
              <div className="orbitBar">
                <button
                  aria-label="Zoom out"
                  onClick={() => controls.current.orbit(0, -0.2)}
                >
                  <Minus />
                </button>
                <button onClick={() => controls.current.reset()}>
                  Reset view
                </button>
                <button
                  aria-label="Zoom in"
                  onClick={() => controls.current.orbit(0, 0.2)}
                >
                  <Plus />
                </button>
              </div>
              <div className="bookTools">
                <small>
                  {giftCount > 0 && (
                    <>
                      {found.length} of {giftCount} gifts found ·{" "}
                    </>
                  )}
                  Drag to rotate · Pinch to zoom
                </small>
                <div>
                  <button
                    onClick={() =>
                      controls.current.play(progress === 1 ? 0 : 1)
                    }
                  >
                    <RotateCcw />
                    {progress === 1 ? "Fold up" : "Open"}
                  </button>
                  <input
                    aria-label="Unfold book"
                    type="range"
                    min="0"
                    max="1000"
                    value={Math.round(progress * 1000)}
                    onChange={(e) =>
                      controls.current.seek(+e.target.value / 1000)
                    }
                  />
                  <button onClick={() => read(card.inside || card.title)}>
                    <BookOpen /> Letter
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}
      {note && (
        <div className="overlay" onClick={() => read("")}>
          <div className="slip letterNote">
            <button aria-label="Close letter">
              <X />
            </button>
            {note}
          </div>
        </div>
      )}
    </div>
  );
}
