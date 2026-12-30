"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { years, type Project } from "./data";
import { startJourney } from "./journey";
import Visual from "./Visual";
import "./projects.css";

const total = years.reduce((sum, y) => sum + y.projects.length, 0);
/** Number of the first project in each year, counting newest first. */
const firstNumber = years.map((_, i) => years.slice(0, i).reduce((sum, y) => sum + y.projects.length, 1));
const vars = (v: Record<string, string>) => v as CSSProperties;

function GitHubLink({ repo, label, name }: { repo: string; label: string; name: string }) {
  return (
    <a className="gh" href={`https://github.com/${repo}`} target="_blank" rel="noopener noreferrer" aria-label={`${name} on GitHub: ${label}`}>
      <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
      <span>{label}</span>
      <em aria-hidden="true">&#8599;</em>
    </a>
  );
}

function Card({ project: p, number, year, color }: { project: Project; number: number; year: string; color: string }) {
  const visual = <span className="scale"><Visual type={p.visual} text={p.visualText} color={color} /></span>;
  return (
    <div className={`slot ${number % 2 ? "top" : "bot"}`} data-n={p.name} data-y={year} style={vars({ "--c": color, "--d": `-${((number % 7) * 0.8).toFixed(1)}s` })}>
      <div className="stem" aria-hidden="true" />
      <div className="node" aria-hidden="true" />
      <div className="rise">
        <div className="bob">
          <label className="card">
            <input type="checkbox" aria-label={`Show details for ${p.name}`} />
            <span className="flip">
              <span className="face front">
                <span className="halo" />
                <span className="banner" aria-hidden="true">{visual}</span>
                <span className="body">
                  <span className="meta">
                    <span>{String(number).padStart(2, "0")} {"//"} {p.date.toUpperCase()}</span>
                    {!p.repo && <span className="lock">PRIVATE CODE</span>}
                  </span>
                  <span className="name">{p.name}</span>
                  <span className="p1">{p.summary}</span>
                  <span className="more">TAP FOR DETAILS &#8635;</span>
                </span>
              </span>
              <span className="face back">
                <span className="halo" />
                <span className="sweep" aria-hidden="true" />
                <span className="mini" aria-hidden="true">{visual}</span>
                <span className="body">
                  <span className="meta"><span className="how">&gt; HOW IT WORKS</span></span>
                  <span className="name shine">{p.name}</span>
                  <span className="scroll">
                    <span className="p2">
                      {p.details.split(" ").map((word, i) => (
                        <span key={i}><span className="w" style={{ animationDelay: `${(0.25 + i * 0.018).toFixed(2)}s` }}>{word}</span>{" "}</span>
                      ))}
                    </span>
                    <span className="points" role="list">
                      {p.highlights.map((point, i) => (
                        <span key={point} role="listitem" className="point" style={{ animationDelay: `${(0.6 + i * 0.12).toFixed(2)}s` }}>{point}</span>
                      ))}
                    </span>
                    <span className="chips">
                      {p.tech.map((t, i) => <span key={t} className="chip" style={{ animationDelay: `${(1 + i * 0.09).toFixed(2)}s` }}>{t}</span>)}
                    </span>
                  </span>
                  {!p.repo ? (
                    <span className="gh off">Private repository</span>
                  ) : p.extraRepo ? (
                    <span className="ghs">
                      <GitHubLink repo={p.repo} label="View on GitHub" name={p.name} />
                      <GitHubLink repo={p.extraRepo.repo} label={p.extraRepo.label} name={p.name} />
                    </span>
                  ) : (
                    <GitHubLink repo={p.repo} label="View on GitHub" name={p.name} />
                  )}
                </span>
              </span>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => startJourney(root.current!), []);

  return (
    <section id="projects" ref={root} className="pj" aria-label="Projects">
      <div className="bg" aria-hidden="true">
        <div className="blob" />
        {Array.from({ length: 34 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 61) % 100}%`, top: `${(i * 37) % 100}%`, animationDelay: `-${(i * 7) % 23}s`, animationDuration: `${14 + ((i * 5) % 16)}s` }} />
        ))}
      </div>

      <header className="hd" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
        <div>
          <p className="eyebrow">{"// PROJECTS"}</p>
          <h2 className="title">PROJECT <span>JOURNEY</span></h2>
          <p className="sub">{total} PROJECTS</p>
        </div>
        <nav className="yrs" aria-label="Project years">
          {years.map((y) => (
            <button key={y.year} type="button" className="tab" data-year={y.year} style={vars({ "--c": y.color })}>{y.year}</button>
          ))}
        </nav>
      </header>

      <div className="track">
        {years.map((y, k) => (
          <div key={y.year} style={{ display: "contents" }}>
            <div className="slot ys" data-start={y.year} style={vars({ "--c": y.color })}>
              <div className="ghost" aria-hidden="true">{y.year}</div>
              <div className="badge">
                <b>{y.year}</b>
                <span>{y.projects.length} PROJECT{y.projects.length > 1 ? "S" : ""}</span>
              </div>
            </div>
            {y.projects.map((p, i) => <Card key={p.name} project={p} number={firstNumber[k] + i} year={y.year} color={y.color} />)}
          </div>
        ))}
        <div className="slot end" aria-hidden="true" />
      </div>

      <footer className="ft">
        <div className="now">
          <span className="eq2" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="readout">01 / {total}</span>
          <span className="hint">
            <span className="d">DRAG TO EXPLORE · HOVER TO PAUSE · CLICK TO FLIP</span>
            <span className="m">SWIPE · TAP TO FLIP</span>
          </span>
        </div>
        <input className="range" type="range" min="0" max="1000" step="1" defaultValue="0" aria-label="Position in the project journey" />
      </footer>
    </section>
  );
}
