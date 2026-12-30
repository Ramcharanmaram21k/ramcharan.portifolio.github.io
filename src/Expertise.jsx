import React, { useEffect, useRef, useState } from "react";
import { budgetHash, projectHash } from "./demos/routes.mjs";
import projects from "./projects";
import "./expertise.css";

const fields = [
  {
    title: ["Problem", "solving"],
    idea: "Find the real bottleneck.",
    copy: "I look for the step someone keeps doing by hand. If comparing two loan offers means reopening six emails, I start by putting the terms side by side.",
    action: "Compare offers",
    project: 5,
  },
  {
    title: ["Software", "engineering"],
    idea: "Design for the second attempt.",
    copy: "I think through what happens when a request runs twice, a worker disappears or a delayed result comes back. Then I decide which guarantees belong in the database.",
    action: "Crash a worker",
    project: 0,
  },
  {
    title: ["AI", "engineering"],
    idea: "Make the answer easy to check.",
    copy: "I work backwards from the evidence a person needs. For a financial figure, that means preserving the source, year and units as the data moves from a PDF to an answer.",
    action: "Check a citation",
    project: 3,
  },
  {
    title: ["Product", "thinking"],
    idea: "Make the next step obvious.",
    copy: "I ask what someone can do with the information on screen. A score tells you how an interview went. A practice plan tells you what to work on tomorrow.",
    action: "Try a study session",
    project: 4,
  },
  {
    title: ["Continuous", "improvement"],
    idea: "Change one condition. Test again.",
    copy: "Once something works, I get curious about its limits. What happens when 50 requests hit the same budget at once? I measure the result and use it to decide what to change.",
    action: "Run a burst test",
    project: 1,
    href: budgetHash,
  },
];

export default function Expertise({ close, still }) {
  const dialog = useRef(),
    track = useRef(),
    canvas = useRef(),
    model = useRef();
  const [index, setIndex] = useState(0),
    [offline, fallback] = useState(false);
  const last = fields.length - 1;
  function go(i) {
    const el = track.current;
    el.scrollTo({
      top: el.children[1 + Math.max(0, Math.min(last, i))].offsetTop,
      behavior: still ? "instant" : "smooth",
    });
  }
  useEffect(() => {
    const el = dialog.current,
      scroller = track.current;
    el.showModal();
    let alive = true,
      progress = 0;
    const slides = [...scroller.querySelectorAll(".expert-copy")];
    function sync() {
      const y = scroller.scrollTop;
      // Account for extra reading space on short displays and at large text sizes.
      const stops = slides.map((s) => s.offsetTop);
      const end = stops.findIndex((top) => top > y);
      progress =
        end < 0
          ? last
          : Math.max(0, end - 1) +
            Math.max(0, 1 - (stops[end] - y) / scroller.clientHeight);
      if (end === 0) progress = 0;
      setIndex(Math.round(progress));
      model.current?.seek(progress);
      el.style.setProperty("--read", (1 + progress) / fields.length);
      slides.forEach((s, i) => {
        const distance = Math.min(1, Math.abs(progress - i));
        s.style.setProperty("--distance", still ? 0 : distance);
      });
    }
    const observer = new ResizeObserver(sync);
    slides.forEach((s) => observer.observe(s));
    scroller.addEventListener("scroll", sync, { passive: true });
    sync();
    import("./filaments")
      .then(({ filaments }) => {
        if (!alive) return;
        model.current = filaments(canvas.current, still);
        model.current.seek(progress);
      })
      .catch(() => {
        if (alive) fallback(true);
      });
    return () => {
      alive = false;
      observer.disconnect();
      scroller.removeEventListener("scroll", sync);
      model.current?.dispose();
      el.close();
    };
  }, [still, last]);

  function handleKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const el = track.current;
    const slide = el.children[index + 1];
    if (
      slide.offsetHeight > el.clientHeight + 1 &&
      /^(Page|Arrow)(Up|Down)$/.test(e.key)
    ) {
      const down = e.key.endsWith("Down");
      const offset = el.scrollTop - slide.offsetTop;
      if (
        down ? offset + el.clientHeight < slide.offsetHeight - 1 : offset > 1
      ) {
        e.preventDefault();
        el.scrollBy({
          top: (down ? 1 : -1) * el.clientHeight * 0.45,
          behavior: still ? "instant" : "smooth",
        });
        return;
      }
    }
    const target = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      PageDown: index + 1,
      PageUp: index - 1,
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: last,
    }[e.key];
    if (target != null) {
      e.preventDefault();
      go(target);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="expertise"
      data-lenis-prevent=""
      aria-label="Engineering expertise"
      onCancel={close}
      onKeyDown={handleKey}
    >
      <div className="expert-layout">
        <div className="expert-top">
          <small>RM &nbsp; / &nbsp; Expertise</small>
          <button onClick={close}>
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <div
          className="expert-track"
          tabIndex={0}
          role="region"
          aria-label="Scroll through five areas of expertise"
          ref={track}
        >
          <div className="expert-stage">
            <div className="expert-art">
              {offline ? (
                <img src="./mark.svg" alt="" />
              ) : (
                <>
                  <canvas
                    ref={canvas}
                    aria-label="Interactive particle sculpture. Drag horizontally to rotate."
                  />
                  <small aria-hidden="true">↔ &nbsp; Drag to rotate</small>
                </>
              )}
            </div>
          </div>
          {fields.map((f, i) => (
            <section
              key={f.idea}
              className="expert-copy"
              aria-label={f.title.join(" ")}
            >
              <div>
                <small>0{i + 1} &nbsp; / &nbsp; 05</small>
                <h2>
                  {f.title[0]} <em>{f.title[1]}</em>
                </h2>
                <strong>{f.idea}</strong>
                <p>{f.copy}</p>
                <a
                  href={f.href ?? projectHash(f.project, true)}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) close();
                  }}
                >
                  {f.action} · {projects[f.project][0]}{" "}
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </section>
          ))}
        </div>
        <div className="expert-foot">
          <small aria-live="polite">
            0{index + 1} / 05 &nbsp; {fields[index].title.join(" ")}
          </small>
          <button onClick={() => go(index === last ? 0 : index + 1)}>
            {index === last ? "Back to start ↑" : "Scroll to explore ↓"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
