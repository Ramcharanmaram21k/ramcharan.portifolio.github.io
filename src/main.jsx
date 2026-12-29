import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
import projects from "./projects";
import "./style.css";

gsap.registerPlugin(ScrollTrigger);
const github = "https://github.com/Ramcharanmaram21k";
const linkedin = "https://www.linkedin.com/in/ramcharan-maram-996b022aa/";
const email = "ramcharan.maram26@gmail.com";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const num = (n) => String(n).padStart(2, "0");
function Arrow({ deg = -45 }) {
  return (
    <svg
      aria-hidden="true"
      width="1.2em"
      height="1.2em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      style={{ transform: "rotate(" + deg + "deg)" }}
    >
      <path d="M2 12H22M13 3L22 12L13 21" />
    </svg>
  );
}
function Time() {
  const now = () =>
    new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
  const [time, set] = useState(now);
  useEffect(() => {
    const timer = setInterval(() => set(now()), 10000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="clock">
      <i />
      Hyderabad, IN &nbsp; {time} IST
    </span>
  );
}
function Socials() {
  return (
    <div className="social">
      <a href={github}>
        GitHub <Arrow />
      </a>
      <a href={linkedin}>
        LinkedIn <Arrow />
      </a>
    </div>
  );
}
function Mark() {
  return (
    <svg
      aria-hidden="true"
      width="51"
      height="28"
      viewBox="0 0 58 28"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M0 26V2H16Q27 2 24 13L20 17L26 26H17L10 15V26ZM10 8V13H14Q19 10 15 8ZM26 26V2H34L40 12L46 2H54V26H46V14L40 23L34 14V26Z"
      />
    </svg>
  );
}
const scene = import("./scene");
function Hero({ paused, toggle, still }) {
  const canvas = useRef();
  useEffect(() => {
    let alive = true,
      cleanup,
      done = false;
    const intro = gsap.timeline();
    const count = { n: 0 },
      meter = document.querySelector(".meter");
    if (!reduced)
      intro.to(count, {
        n: 88,
        duration: 0.75,
        ease: "power2.out",
        onUpdate: () => (meter.textContent = num(Math.round(count.n))),
      });
    function reveal() {
      if (done || !alive) return;
      done = true;
      if (reduced) return;
      intro
        .to(count, {
          n: 100,
          duration: 0.23,
          onUpdate: () => (meter.textContent = Math.round(count.n)),
        })
        .to(".loader", {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.72,
          ease: "power4.inOut",
        })
        .set(".loader", { display: "none" })
        .from(
          ".sky",
          { scale: 1.45, opacity: 0, duration: 1.55, ease: "power3.out" },
          "-=.57",
        )
        .from(
          ".title span",
          {
            rotate: 18,
            yPercent: 115,
            stagger: 0.028,
            duration: 1,
            ease: "power4.out",
          },
          "<.08",
        )
        .from(
          "header,.role,.hero-bottom,.ticks",
          { opacity: 0, duration: 0.75, stagger: 0.06 },
          "<.52",
        );
    }
    const limit = setTimeout(reveal, 1900);
    Promise.allSettled([
      scene.then(({ mount }) => {
        if (alive) cleanup = mount(canvas.current, paused);
      }),
      document.fonts.ready,
    ]).then(reveal);
    return () => {
      alive = false;
      clearTimeout(limit);
      cleanup?.();
      intro.kill();
    };
  }, []);
  return (
    <section className="hero" id="home">
      {!reduced && (
        <div className="loader" aria-hidden="true">
          <Mark />
          <div className="dial">
            <span className="meter">00</span>
            <small>%</small>
          </div>
          <small>Ramcharan Maram &nbsp; / &nbsp; Portfolio</small>
        </div>
      )}
      <div className="sky">
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      <header>
        <a className="brand" href="#home" aria-label="Ramcharan Maram home">
          <Mark />
          <i />
        </a>
        <nav>
          <a href="#work">
            Work<sup>06</sup>
          </a>
          <a href="#about">About</a>
          <a href="#contact">
            Contact <Arrow />
          </a>
        </nav>
        <button
          className="motion"
          aria-label="Motion"
          onClick={toggle}
          aria-pressed={!still}
        >
          <span className="wave">
            {[9, 16, 7, 13, 19, 10].map((h, i) => (
              <b
                key={i}
                style={{ height: h, animationDelay: -i * 0.16 + "s" }}
              />
            ))}
          </span>
          Motion {still ? "off" : "on"}
        </button>
      </header>
      <div className="ticks" aria-hidden="true">
        <span>+</span>
        <span>+</span>
      </div>
      <div className="identity">
        <h1 aria-label="Ramcharan Maram">
          {["Ramcharan", "Maram"].map((name) => (
            <div key={name} aria-hidden="true" className="title">
              {Array.from(name, (c, i) => (
                <span key={i}>{c}</span>
              ))}
            </div>
          ))}
        </h1>
        <div className="role">
          Software <em>&amp;</em> AI Engineer
        </div>
      </div>
      <div className="hero-bottom">
        <Time />
        <a className="scroll" href="#work">
          <Arrow deg={90} />
          Scroll to explore
        </a>
        <Socials />
      </div>
    </section>
  );
}
function Work({ paused }) {
  const [active, set] = useState(0),
    canvas = useRef(),
    studio = useRef(),
    current = useRef(0);
  const [name, area, stack, summary, details] = projects[active];
  useEffect(() => {
    let alive = true;
    scene
      .then((module) => {
        if (alive) {
          studio.current = module.studio(canvas.current, paused);
          studio.current.show(current.current);
        }
      })
      .catch(() => canvas.current?.classList.add("offline"));
    return () => {
      alive = false;
      studio.current?.dispose();
    };
  }, []);
  function choose(i) {
    const next = (i + projects.length) % projects.length;
    if (next === current.current) return;
    current.current = next;
    set(next);
    studio.current?.show(next);
    if (!paused.current)
      gsap.fromTo(
        canvas.current,
        { scale: 0.68, rotation: -12 },
        {
          scale: 1,
          rotation: 0,
          duration: 0.75,
          ease: "power3.out",
          overwrite: true,
        },
      );
  }
  return (
    <section id="work">
      <div className="section-head">
        <small>01 / Selected work</small>
        <span>({num(projects.length)})</span>
      </div>
      <div className="exhibit">
        <div className="object">
          <span>Fig. {num(active + 1)}</span>
          <canvas
            ref={canvas}
            aria-label={name + " sculpture, drag to rotate"}
          />
          <span>↔ Drag to rotate</span>
        </div>
        <div className="case">
          <article key={active} aria-live="polite">
            <small>{area}</small>
            <h2>{name}</h2>
            <h3>{summary}</h3>
            <p>{details}</p>
            <small>{stack}</small>
          </article>
          <div className="pager">
            <button
              aria-label="Previous project"
              onClick={() => choose(active - 1)}
            >
              <Arrow deg={180} />
            </button>
            {num(active + 1)} / 06
            <button
              aria-label="Next project"
              onClick={() => choose(active + 1)}
            >
              <Arrow deg={0} />
            </button>
          </div>
        </div>
      </div>
      <div className="index">
        {projects.map(([n], i) => (
          <button
            aria-pressed={i === active}
            key={n}
            onClick={() => {
              choose(i);
              document
                .querySelector(".exhibit")
                .scrollIntoView({
                  block: "center",
                  behavior: paused.current ? "instant" : "smooth",
                });
            }}
          >
            <sup>{num(i + 1)}</sup>
            {n}
          </button>
        ))}
      </div>
    </section>
  );
}
function App() {
  const paused = useRef(reduced),
    [still, set] = useState(reduced);
  function toggle() {
    paused.current = !paused.current;
    set(paused.current);
  }
  useEffect(() => {
    if (still) return;
    const lenis = new Lenis({ anchors: true, autoRaf: true });
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".identity", {
        yPercent: 47,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom 25%",
          scrub: true,
        },
      });
      gsap.utils
        .toArray(".section-head,.exhibit,.bio,.contact-title")
        .forEach((target) =>
          gsap.from(target, {
            y: 58,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: target, start: "top 96%", once: true },
          }),
        );
    });
    return () => {
      media.revert();
      lenis.destroy();
    };
  }, [still]);
  return (
    <main className={still ? "still" : ""}>
      <Hero paused={paused} still={still} toggle={toggle} />
      <Work paused={paused} />
      <section id="about">
        <div className="section-head">
          <small>02 / About</small>
          <Time />
        </div>
        <div className="bio">
          <h2>
            I build systems people can <em>inspect.</em>
          </h2>
          <div>
            <p>
              I’m Ramcharan Maram, a software engineer based in Hyderabad. I
              build backend services and AI applications with Python, Go,
              PostgreSQL and React.
            </p>
            <p>
              I want people to be able to check what an AI system tells them. In
              FinRAG, you can open the source behind a number. In PrepDeck, you
              can compare your first answer with a retry and see what changed.
            </p>
            <hr />
            <small>Experience</small>Software Engineer · Innomax IT Solutions
            <br />
            November 2025 – Present
            <small>Education</small>B.Tech in Information Technology
            <br />
            Bharath University · 2020 – 2024
          </div>
        </div>
      </section>
      <footer id="contact">
        <div className="section-head">
          <small>03 / Contact</small>
          <Mark />
        </div>
        <div className="contact-title">
          <a href={"mailto:" + email}>
            <h2>
              Let’s <em>talk</em> <Arrow />
            </h2>
            {email}
          </a>
        </div>
        <div className="base">
          <a href="#home">
            <Arrow deg={-90} />
            Back to top
          </a>
          <Socials />
        </div>
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
