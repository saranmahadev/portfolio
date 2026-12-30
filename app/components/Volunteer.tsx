"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import styles from "./Volunteer.module.css";

const volunteering = [
    { title: "GCES Coderz Club", role: "Founder & Lead", items: ["Founded a student-led technical ecosystem.", "Organized workshops and seminars.", "Guided 150+ students."], image: "/assets/images/volunteer-1.webp" },
    { title: "Youth Red Cross", role: "GCE Secretary", items: ["Served as overall GCE secretary.", "Organized YRC Day 2022.", "Coordinated World Water Day competitions."], image: "/assets/images/volunteer-2.webp" },
    { title: "ELITE '22", role: "Event Manager", items: ["Introduced the college technical clubs.", "Managed inter-department events."], image: "/assets/images/volunteer-3.webp" },
    { title: "ZERONZ '22", role: "Overall Head", items: ["Led a national-level symposium.", "Managed an event for 500+ participants."], image: "/assets/images/volunteer-4.webp" },
];

const AUTOPLAY_MS = 3800;
const two = (n: number) => String(n).padStart(2, "0");

export default function Volunteer() {
    const reduceMotion = useReducedMotion();
    const track = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const [progress, setProgress] = useState(0);
    const [dragging, setDragging] = useState(false);
    // Autoplay waits while the visitor is pointing at, focusing or moving the cards.
    const hold = useRef({ until: 0, hover: false, seen: false });
    const drag = useRef<{ x: number; left: number } | null>(null);

    const pause = (ms = 5000) => { hold.current.until = Date.now() + ms; };
    const cards = () => Array.from(track.current!.querySelectorAll<HTMLElement>("article"));
    const leftOf = (card: HTMLElement) => card.offsetLeft + card.offsetWidth / 2 - track.current!.clientWidth / 2;
    const nearest = () => {
        const list = cards();
        const x = track.current!.scrollLeft;
        return list.reduce((best, card, i) => (Math.abs(leftOf(card) - x) < Math.abs(leftOf(list[best]) - x) ? i : best), 0);
    };
    const show = (i: number) => track.current!.scrollTo({ left: leftOf(cards()[i]), behavior: "smooth" });

    const onScroll = () => {
        const el = track.current!;
        setProgress(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth));
        setActive(nearest());
    };

    useEffect(() => {
        const el = track.current!;
        const state = hold.current;
        const observer = new IntersectionObserver(([entry]) => { state.seen = entry.isIntersecting; }, { threshold: 0.5 });
        observer.observe(el);
        const timer = window.setInterval(() => {
            if (reduceMotion || !state.seen || state.hover || drag.current || Date.now() < state.until || el.contains(document.activeElement)) return;
            show((nearest() + 1) % volunteering.length);
        }, AUTOPLAY_MS);
        return () => { observer.disconnect(); window.clearInterval(timer); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reduceMotion]);

    const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
        pause();
        // Touch screens already swipe natively.
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        drag.current = { x: e.clientX, left: track.current!.scrollLeft };
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
    };
    const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (drag.current) track.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
    };
    const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
        const g = drag.current;
        if (!g) return;
        drag.current = null;
        setDragging(false);
        pause();
        // A short flick moves on to the neighbouring card.
        const dx = e.clientX - g.x;
        let i = nearest();
        if (Math.abs(dx) > 60 && i === active) i = Math.min(volunteering.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1)));
        requestAnimationFrame(() => show(i));
    };

    return (
        <section id="volunteer" className="section-shell min-h-screen overflow-hidden bg-[var(--background)] py-24">
            <div className="section-grid" aria-hidden="true" />
            <div className="section-glow left-1/2 top-1/3" aria-hidden="true" />

            <div className="section-heading relative z-10 mx-auto mb-10 max-w-4xl px-6 text-center">
                <motion.p initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="section-kicker">{"//"} COMMUNITY</motion.p>
                <motion.h2 initial={reduceMotion ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }} className="section-title">VOLUNTEER <span>EXPERIENCE</span></motion.h2>
                <motion.p initial={reduceMotion ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: reduceMotion ? 0 : 0.25 }} className="section-readout">04 INITIATIVES · 500+ PARTICIPANTS · 150+ MENTORED</motion.p>
                <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[var(--foreground-muted)] md:text-base">Building communities where curiosity becomes confidence, leadership, and shared technical momentum.</p>
            </div>

            <div
                ref={track}
                className={`${styles.track} ${dragging ? styles.dragging : ""}`}
                tabIndex={0}
                role="region"
                aria-label="Volunteer highlights"
                onScroll={onScroll}
                onWheel={() => pause()}
                onTouchStart={() => pause(1e9)}
                onTouchEnd={() => pause()}
                onTouchCancel={() => pause()}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
            >
                {volunteering.map((vol, i) => (
                    <article
                        key={vol.title}
                        className={`${styles.card} ${i === active ? styles.active : ""}`}
                        onPointerEnter={(e) => { if (e.pointerType === "mouse") hold.current.hover = true; }}
                        onPointerLeave={() => { hold.current.hover = false; }}
                    >
                        <span className={styles.halo} aria-hidden="true" />
                        <Image src={vol.image} alt="" fill sizes="(max-width: 768px) 84vw, 760px" draggable={false} className={styles.photo} />
                        <div className={styles.shade} />
                        <span className={styles.number} aria-hidden="true">{two(i + 1)}</span>
                        <div className={styles.body}>
                            <span className={styles.role}>{vol.role.toUpperCase()}</span>
                            <h3 className={styles.title}>{vol.title}</h3>
                            <ul className={styles.points}>
                                {vol.items.map((item, k) => <li key={item} style={{ "--i": k } as CSSProperties}>{item}</li>)}
                            </ul>
                        </div>
                    </article>
                ))}
            </div>

            <div className="relative z-10 mx-auto mt-4 max-w-3xl px-6">
                <div className="flex justify-between gap-4 font-mono text-[11px] tracking-[0.2em] text-[var(--foreground)]">
                    <span>{two(active + 1)} / {two(volunteering.length)} · {volunteering[active].title}</span>
                    <span className="hidden text-[var(--text-muted)] sm:inline">DRAG TO EXPLORE · HOVER TO PAUSE</span>
                </div>
                <input
                    type="range"
                    min="0"
                    max="1000"
                    value={Math.round(progress * 1000)}
                    aria-label="Position in volunteer experience"
                    className={styles.range}
                    style={{ "--p": `${progress * 100}%` } as CSSProperties}
                    onChange={(e) => {
                        pause();
                        const el = track.current!;
                        el.style.scrollSnapType = "none";
                        el.scrollLeft = (Number(e.target.value) / 1000) * (el.scrollWidth - el.clientWidth);
                    }}
                    onPointerUp={() => { track.current!.style.scrollSnapType = ""; show(nearest()); }}
                    onKeyUp={() => { track.current!.style.scrollSnapType = ""; }}
                />
            </div>
        </section>
    );
}
