// Behaviour of the journey track: autoplay, drag, slider, year tabs, card tilt.
// Returns a cleanup function.

const SPEED = 0.045; // px per ms on wide screens
const STEP = 3800; // ms per card on phones

export function startJourney(root: HTMLElement) {
  const find = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const track = find(".track");
  const range = find<HTMLInputElement>(".range");
  const readout = find(".readout");
  const cards = Array.from(track.querySelectorAll<HTMLElement>(".slot[data-n]"));
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>(".yrs button"));
  const phone = matchMedia("(max-width: 760px)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const abort = new AbortController();
  const on = <E extends Event>(el: EventTarget, type: string, fn: (e: E) => void, opts: AddEventListenerOptions = {}) =>
    el.addEventListener(type, fn as EventListener, { ...opts, signal: abort.signal });

  let raf = 0, fling = 0, pos = 0, last = 0, endAt = 0, stepAt = 0, current = -1;
  let until = performance.now() + 1500;
  let hover = false, focus = false, sliding = false, moved = false, seen = false;
  let drag: { x: number; left: number; lx: number; lt: number; v: number } | null = null;

  const hold = (ms: number) => { until = performance.now() + ms; stepAt = 0; };
  const centre = (card: HTMLElement) => card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2;

  const nearest = () => {
    const mid = track.scrollLeft + (phone.matches ? track.clientWidth / 2 : Math.min(track.clientWidth / 2, 260 + track.scrollLeft));
    let best = 0, distance = Infinity;
    cards.forEach((card, i) => {
      const d = Math.abs(card.offsetLeft + (phone.matches ? card.offsetWidth / 2 : 210) - mid);
      if (d < distance) { distance = d; best = i; }
    });
    return best;
  };

  // Keep the slider, counter and year tabs in step with the track.
  const sync = () => {
    const f = Math.min(1, track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth));
    if (!sliding) range.value = String(Math.round(f * 1000));
    range.style.setProperty("--p", `${f * 100}%`);
    const i = f > 0.999 ? cards.length - 1 : nearest();
    if (i === current) return;
    current = i;
    const card = cards[i];
    readout.textContent = `${String(i + 1).padStart(2, "0")} / ${cards.length} · ${card.dataset.n} · ${card.dataset.y}`;
    cards.forEach((x, k) => x.classList.toggle("on", k === i));
    tabs.forEach((tab) => {
      const active = tab.dataset.year === card.dataset.y;
      tab.classList.toggle("on", active);
      tab.setAttribute("aria-pressed", String(active));
      if (active && phone.matches) {
        const bar = tab.parentElement!;
        bar.scrollTo({ left: tab.offsetLeft - bar.offsetLeft - bar.clientWidth / 2 + tab.offsetWidth / 2, behavior: "smooth" });
      }
    });
  };

  // A flipped card that is still on screen is being read.
  const reading = () => {
    const box = track.getBoundingClientRect();
    return Array.from(track.querySelectorAll("input:checked")).some((input) => {
      const r = input.parentElement!.getBoundingClientRect();
      return r.right > box.left + 40 && r.left < box.right - 40;
    });
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(50, now - (last || now));
    last = now;
    const max = track.scrollWidth - track.clientWidth;
    const playing = seen && !calm.matches && !hover && !focus && !drag && !sliding && now > until && !reading();
    root.classList.toggle("playing", playing);
    if (!playing) { pos = track.scrollLeft; stepAt = 0; endAt = 0; return; }
    if (track.scrollLeft >= max - 2) {
      if (!endAt) endAt = now + 2500;
      else if (now > endAt) { endAt = 0; hold(2500); track.scrollTo({ left: 0, behavior: "smooth" }); }
      return;
    }
    if (phone.matches) {
      if (!stepAt) stepAt = now + STEP;
      else if (now > stepAt) {
        stepAt = now + STEP;
        track.scrollTo({ left: centre(cards[Math.min(cards.length - 1, nearest() + 1)]), behavior: "smooth" });
      }
      return;
    }
    if (Math.abs(pos - track.scrollLeft) > 4) pos = track.scrollLeft;
    pos += dt * SPEED;
    track.scrollLeft = pos;
  };

  const tilt = (e: PointerEvent) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>(".card");
    if (!card || e.pointerType === "touch" || calm.matches) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
    card.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
  };

  const release = (e: PointerEvent) => {
    const g = drag;
    if (!g) return;
    drag = null;
    track.classList.remove("dragging");
    hold(3000);
    let v = e.timeStamp - g.lt < 80 ? g.v : 0;
    const glide = () => {
      if (Math.abs(v) < 0.05) return;
      track.scrollLeft += v * 16;
      v *= 0.93;
      hold(3000);
      fling = requestAnimationFrame(glide);
    };
    if (moved && !calm.matches) glide();
  };

  on(track, "scroll", sync, { passive: true });
  on(track, "wheel", () => hold(3000), { passive: true });
  on<PointerEvent>(track, "pointerdown", (e) => {
    moved = false;
    hold(3000);
    cancelAnimationFrame(fling);
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: track.scrollLeft, lx: e.clientX, lt: e.timeStamp, v: 0 };
  });
  on<PointerEvent>(track, "pointermove", (e) => {
    if (!drag) return tilt(e);
    if (e.buttons === 0) return release(e);
    const dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) < 6) return;
    if (!moved) { moved = true; track.setPointerCapture(e.pointerId); track.classList.add("dragging"); }
    track.scrollLeft = drag.left - dx;
    const span = e.timeStamp - drag.lt;
    if (span > 0) drag.v = (drag.lx - e.clientX) / span;
    drag.lx = e.clientX;
    drag.lt = e.timeStamp;
  });
  on(track, "pointerup", release);
  on(track, "pointercancel", release);
  // A drag must not flip the card it started on.
  on(track, "click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, { capture: true });
  on<PointerEvent>(track, "pointerover", (e) => { if (e.pointerType === "mouse") hover = !!(e.target as HTMLElement).closest(".card"); });
  on<PointerEvent>(track, "pointerout", (e) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>(".card");
    if (e.pointerType !== "mouse" || !card || card.contains(e.relatedTarget as Node | null)) return;
    hover = false;
    hold(900);
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
  on(track, "touchstart", () => hold(1e9), { passive: true });
  on(track, "touchend", () => hold(5000), { passive: true });
  on(track, "touchcancel", () => hold(5000), { passive: true });
  on(root, "focusin", (e) => { focus = (e.target as HTMLElement).matches(":focus-visible"); });
  on(root, "focusout", () => { focus = false; });
  on(range, "input", () => {
    sliding = true;
    hold(4000);
    track.style.scrollSnapType = "none";
    track.scrollLeft = (Number(range.value) / 1000) * (track.scrollWidth - track.clientWidth);
  });
  on(range, "change", () => {
    sliding = false;
    hold(4000);
    track.style.scrollSnapType = "";
    if (phone.matches) track.scrollTo({ left: centre(cards[nearest()]), behavior: "smooth" });
  });
  tabs.forEach((tab) => on(tab, "click", () => {
    hold(5000);
    const year = tab.dataset.year!;
    const left = phone.matches ? centre(cards.find((c) => c.dataset.y === year)!) : find(`[data-start="${year}"]`).offsetLeft;
    track.scrollTo({ left, behavior: "smooth" });
  }));

  // Only play, and only animate cards, while they are actually visible.
  const section = new IntersectionObserver(([entry]) => {
    seen = entry.intersectionRatio >= 0.4;
    root.classList.toggle("seen", entry.isIntersecting);
  }, { threshold: [0, 0.4] });
  section.observe(root);
  const slots = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("live", e.isIntersecting)), { root: track, rootMargin: "0px 100px" });
  cards.forEach((card) => slots.observe(card));

  sync();
  raf = requestAnimationFrame(tick);

  return () => {
    abort.abort();
    section.disconnect();
    slots.disconnect();
    cancelAnimationFrame(raf);
    cancelAnimationFrame(fling);
  };
}
