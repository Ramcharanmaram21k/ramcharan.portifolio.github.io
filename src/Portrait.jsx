import "./portrait.css";
import React, { useLayoutEffect, useRef } from "react";

const caption = [
  "Hi, I’m Ramcharan, a software engineer based in Hyderabad.",
  "I like figuring out why a simple task feels hard",
  "and building a better way to do it.",
];
const ease = (value) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};

export default function Portrait({ still }) {
  const track = useRef(null);
  // Fragment navigation can run before React mounts the anchor.
  useLayoutEffect(() => {
    if (location.hash === "#about") {
      document.getElementById("about").scrollIntoView({ behavior: "instant" });
    }
  }, []);

  useLayoutEffect(() => {
    const section = track.current;
    const stage = section.querySelector(".portrait-stage");
    const photo = section.querySelector("img");
    const letters = [...section.querySelectorAll(".portrait-caption span")];
    const link = section.querySelector("a");
    let previous, frame;
    // Align the orbit with the portrait even when the caption wraps.
    let origins = [];
    const measure = () => {
      const center = stage.clientWidth / 2;
      const baseline = stage.clientHeight / 2;
      origins = letters.map((el) => {
        const line = el.parentElement.parentElement;
        const box = line.parentElement;
        return [
          center - box.offsetLeft - el.offsetLeft - el.offsetWidth / 2,
          baseline -
            box.offsetTop +
            box.offsetHeight / 2 -
            el.offsetTop -
            el.offsetHeight / 2,
        ];
      });
      previous = undefined;
      draw();
    };
    const draw = () => {
      const { top, height } = section.getBoundingClientRect();
      const h = stage.offsetHeight;
      const progress = still
        ? 1
        : Math.max(0, Math.min(1, -top / Math.max(1, height - h)));
      if (progress === previous) return;
      previous = progress;
      // Hold the thumbnail at center, then enlarge and lift it in one pass.
      const growth = ease((progress - 0.13) / 0.79);
      const lift = stage.clientHeight / 2 - photo.offsetTop;
      photo.style.transform = `translate3d(-50%, -50%, 0) translateY(${(1 - growth) * lift}px) scale(${0.3 + 0.7 * growth})`;
      link.style.opacity = ease((progress - 0.68) / 0.28);
      link.inert = progress < 0.72;
      const radius = Math.min(stage.clientWidth * 0.29, h * 0.24);
      const horizontalRadius = radius * 1.22;
      letters.forEach((el, i) => {
        const phase = i * 2.39996;
        const t = ease((progress - 0.15 - (i % 13) * 0.015) / 0.65);
        const orbit = phase + 2.7 * (1 - t);
        const spread = 0.55 + (i % 19) / 34;
        const [x, y] = origins[i];
        el.style.opacity = ease((progress - (i % 17) * 0.012) / 0.22);
        el.style.transform =
          t === 1
            ? "none"
            : `translate3d(${(1 - t) * (x + horizontalRadius * spread * Math.cos(orbit))}px,${(1 - t) * (y + radius * spread * Math.sin(orbit))}px,0)`;
      });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(section.querySelector(".portrait-caption"));
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [still]);
  return (
    <section
      ref={track}
      className={still ? "portrait static" : "portrait"}
      aria-label="About Ramcharan"
    >
      <div id="about" />
      <div className="portrait-stage">
        <small className="portrait-label">02 / About</small>
        <img
          src="./ramcharan.png"
          width="1086"
          height="1448"
          alt="Ramcharan Maram"
          loading="lazy"
          decoding="async"
        />
        <div className="portrait-caption">
          <div className="portrait-sr">{caption.join(" ")}</div>
          {caption.map((line) => (
            <div key={line} aria-hidden="true">
              {line.split(" ").map((word, j) => (
                <React.Fragment key={j}>
                  <b>
                    {[...word].map((char, i) => (
                      <span key={i}>{char}</span>
                    ))}
                  </b>{" "}
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
        <a href="#profile">About me ↓</a>
      </div>
    </section>
  );
}
