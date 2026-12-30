import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
import Share from "./demos/Share";
import { projectHash, parseProject, slugs } from "./demos/routes.mjs";
import projects from "./projects";
import "./style.css";
import { Lab, demoName } from "./demos/Lab";
import { Mark, Loader, Brand } from "./Orbit";
import Portrait from "./Portrait";
import Expertise from "./Expertise";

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
const scene = import("./scene");
function Hero({ paused, toggle, still, loading, finishIntro, explore }) {
  const canvas = useRef(),
    skip = useRef();
  useEffect(() => {
    let alive = true,
      cleanup,
      done = false;
    const intro = gsap.timeline({ paused: document.hidden });
    const visibility = () => intro.paused(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    const count = { n: 0 },
      meter = document.querySelector(".meter");
    if (!reduced)
      intro
        .from(
          ".seal .orbit",
          { scale: 0.2, opacity: 0, duration: 1.15, ease: "power3.out" },
          0,
        )
        .from(".inscription", { opacity: 0, duration: 1.1 }, 0)
        .to(
          count,
          {
            n: 88,
            duration: 2.6,
            ease: "sine.out",
            onUpdate: () => (meter.textContent = num(Math.round(count.n))),
          },
          0,
        );
    function reveal() {
      if (done || !alive) return;
      done = true;
      if (reduced) {
        intro.set(".meter", { textContent: "100" }).call(finishIntro, [], 1.2);
        return;
      }
      intro
        .to(count, {
          n: 100,
          duration: 0.45,
          onUpdate: () => (meter.textContent = Math.round(count.n)),
        })
        .to(".inscription,.load-count,.seal .initials", {
          delay: 0.4,
          opacity: 0,
          duration: 0.25,
        })
        .to(".seal", { scale: 4.5, duration: 0.84, ease: "power3.inOut" }, "<")
        .to(
          ".loader",
          {
            opacity: 0,
            duration: 0.72,
            ease: "power4.inOut",
          },
          "<.17",
        )
        .call(finishIntro)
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
    skip.current = () => {
      reveal();
      intro.progress(1, false);
    };
    const escape = (e) => {
      if (
        e.key === "Escape" &&
        document.querySelector(".loader") &&
        intro.progress() < 1
      )
        skip.current();
    };
    window.addEventListener("keydown", escape);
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
      window.removeEventListener("keydown", escape);
      document.removeEventListener("visibilitychange", visibility);
      intro.kill();
    };
  }, []);
  return (
    <section className="hero" id="home">
      {loading &&
        createPortal(<Loader skip={() => skip.current?.()} />, document.body)}
      <div className="sky">
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      <header>
        <Brand still={still} />
        <nav>
          <a href="#work">
            Work<sup>06</sup>
          </a>
          <a href="#about">About</a>
          <button aria-haspopup="dialog" onClick={explore}>
            Expertise
          </button>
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
        <div className="name-track" aria-hidden="true">
          <b />
        </div>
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
          <span>Backend systems · Applied AI · Developer tools</span>
        </div>
      </div>
      <div className="hero-bottom">
        <Time />
        <a className="scroll" href="#work">
          <Arrow deg={90} />
          Explore 6 projects
        </a>
        <Socials />
      </div>
    </section>
  );
}
function Work({ paused, loading }) {
  const [demo, launch] = useState(false);
  const [active, set] = useState(0),
    canvas = useRef(),
    studio = useRef(),
    current = useRef(0);
  const [name, area, stack, summary, details, metric, conditions] =
    projects[active];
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
  useEffect(() => {
    function restore() {
      const route = parseProject(location.hash);
      launch(route?.open ?? false);
      if (!route) return;
      selectProject(route.index);
      document.getElementById("work").scrollIntoView({ behavior: "instant" });
    }
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);
  function choose(i, open = false, replace = false) {
    const next = (i + projects.length) % projects.length;
    const hash = projectHash(next, open);
    if (location.hash !== hash)
      history[replace ? "replaceState" : "pushState"](null, "", hash);
    selectProject(next);
    launch(open);
  }
  function selectProject(i) {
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
      {demo && !loading && (
        <Lab
          index={active}
          next={() => choose(active + 1, true, true)}
          close={() => choose(active, false, true)}
        />
      )}
      <div className="section-head">
        <small>01 / Selected work</small>
        <Share key={active} index={active} />
      </div>
      <div className="index" role="group" aria-label="Select a project">
        {projects.map(([n], i) => (
          <button aria-pressed={i === active} key={n} onClick={() => choose(i)}>
            <sup>{num(i + 1)}</sup>
            {n}
          </button>
        ))}
      </div>
      <div className="exhibit">
        <div className="object">
          <button
            className="quick-demo"
            onClick={() => choose(active, true)}
            aria-label={"Open " + name + " demo"}
            aria-haspopup="dialog"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path fill="currentColor" d="M2 1L11 6L2 11Z" />
            </svg>{" "}
            Try demo
          </button>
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
            {metric && (
              <div className="benchmark">
                <strong>{metric}</strong>
                <span>{conditions}</span>
                <a
                  className="proof"
                  href={"./results/" + slugs[active] + ".txt"}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View test report ↗
                </a>
              </div>
            )}
            <p>{details}</p>
            <small>{stack}</small>
          </article>
          <div className="pager">
            <button
              className="launch"
              onClick={() => choose(active, true)}
              aria-haspopup="dialog"
            >
              {demoName(active)} <Arrow />
            </button>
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
    </section>
  );
}
function App() {
  const [expert, setExpert] = useState(false);
  const opener = useRef(null);
  function openExpertise(event) {
    opener.current = event.currentTarget;
    setExpert(true);
  }
  const [loading, setLoading] = useState(true);
  const paused = useRef(reduced),
    [still, set] = useState(reduced);
  function toggle() {
    set((value) => !value);
  }
  useEffect(() => {
    // Freeze the background WebGL scenes while the sculpture is in view.
    paused.current = still || expert;
    if (!expert && opener.current) {
      opener.current.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [still, expert]);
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
    <main inert={loading} className={still ? "still" : ""}>
      <Hero
        paused={paused}
        still={still}
        toggle={toggle}
        loading={loading}
        explore={openExpertise}
        finishIntro={() => setLoading(false)}
      />
      <Work paused={paused} loading={loading} />
      <Portrait still={still} />
      {expert && <Expertise still={still} close={() => setExpert(false)} />}
      <section id="profile">
        <div className="section-head">
          <small>Profile</small>
          <Time />
        </div>
        <div className="bio">
          <div className="bio-heading">
            <h2>
              Engineer <br />
              <em>in practice</em>
            </h2>
            <ul className="bio-highlights">
              <li>Hyderabad, India</li>
              <li>Software &amp; AI systems</li>
              <li>Open to roles and collaborations</li>
            </ul>
          </div>
          <div className="bio-copy">
            <p>
              I’m Ramcharan, a Software and AI Engineer based in Hyderabad,
              India. I’m naturally curious about how things work, why they work
              the way they do, and how they could be improved.
            </p>
            <p>
              I enjoy working through complex problems, understanding different
              perspectives, and turning ideas into practical, reliable solutions.
              My interests span software engineering, artificial intelligence,
              system design, and the intersection of technology and human
              experience.
            </p>
            <p>
              I’m constantly exploring new technologies, questioning my
              assumptions, and refining the way I approach engineering. I value
              simplicity, attention to detail, and the ability to build something
              genuinely useful.
            </p>
            <button
              className="expert-launch"
              aria-haspopup="dialog"
              onClick={openExpertise}
            >
              Explore my expertise <span aria-hidden="true">↗</span>
            </button>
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
          <p>What’s one thing you wish your software did better?</p>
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
