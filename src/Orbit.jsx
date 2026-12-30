import React from "react";
import "./orbit.css";

// A tilted orbit split at the horizon keeps the back arc behind the eclipse.
export function Mark() {
  return (
    <svg
      className="orbit"
      aria-hidden="true"
      viewBox="-64 -50 128 100"
      fill="none"
      stroke="currentColor"
    >
      <g className="plane">
        <ellipse rx="59" ry="25" strokeWidth="1.6" opacity=".68" />
      </g>
      <circle r="39" fill="black" stroke="#777" strokeWidth="1.4" />
      <path
        className="corona"
        fill="white"
        stroke="none"
        d="M-39 5A39.4 39.4 0 0 1 38 -11Q28 -40 0 -36Q-33 -34 -39 5"
      />
      <g className="plane">
        <path d="M-59 0A59 25 0 0 0 59 0" strokeWidth="2" />
        <g transform="scale(1 .424)">
          <g className="satellite">
            <g
              transform="translate(59 0) scale(1 2.36)"
              fill="white"
              stroke="none"
            >
              <circle r="4.1" />
              <path d="M0 -12Q1 -1 11 0Q1 1 0 12Q-1 1 -11 0Q-1 -1 0 -12" />
            </g>
          </g>
        </g>
      </g>
      <path
        className="initials"
        transform="translate(-28 -14)"
        fill="white"
        stroke="black"
        strokeWidth="3"
        paintOrder="stroke"
        fillRule="evenodd"
        d="M0 26V2H15Q26 2 24 13L19 17L26 26H17L9 15V26ZM9 8V13H14Q19 10 15 8ZM26 26V2H34L40 12L46 2H54V26H46V14L40 23L34 14V26Z"
      />
    </svg>
  );
}

export function Loader({ skip }) {
  return (
    <div className="loader" data-lenis-prevent="">
      <button className="skip" onClick={skip}>
        Skip intro ↗
      </button>
      <div className="seal" aria-hidden="true">
        <svg className="inscription" viewBox="-100 -100 200 200">
          <defs>
            <path
              id="name-ring"
              d="M0 -87a87 87 0 1 1 0 174a87 87 0 1 1 0 -174"
            />
          </defs>
          <text fill="white" fontSize="8" textLength="541">
            <textPath href="#name-ring" textLength="541">
              RAMCHARAN MARAM ✦ SOFTWARE &amp; AI ENGINEER ✦ RAMCHARAN MARAM ✦
              SOFTWARE &amp; AI ENGINEER ✦{" "}
            </textPath>
          </text>
        </svg>
        <Mark />
      </div>
      <div className="load-count" aria-hidden="true">
        <span className="meter">00</span> %
      </div>
    </div>
  );
}

export function Brand({ still }) {
  function steer(e) {
    if (still) return;
    const link = e.currentTarget;
    const rect = link.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    link.style.setProperty("--dx", x * 18 + "px");
    link.style.setProperty("--dy", y * 18 + "px");
    link.style.setProperty("--tilt", x * 38 - y * 54 - 22 + "deg");
  }
  function reset(e) {
    for (const key of ["--dx", "--dy", "--tilt"])
      e.currentTarget.style.removeProperty(key);
  }
  function sweep(e) {
    if (still) return;
    const hero = e.currentTarget.closest(".hero");
    const track = hero.querySelector(".name-track");
    for (const animation of track.getAnimations()) animation.cancel();
    track.animate(
      [
        { opacity: 0, transform: "rotate(-28deg) scale(.55)" },
        { opacity: 1, offset: 0.35 },
        { opacity: 0, transform: "rotate(-8deg) scale(1.12)" },
      ],
      { duration: 1450, easing: "ease-out" },
    );
    const star = track.firstElementChild;
    star.getAnimations().forEach((a) => a.cancel());
    star.animate([{ offsetDistance: "0%" }, { offsetDistance: "100%" }], {
      duration: 1300,
      easing: "ease-in-out",
    });
  }
  return (
    <a
      className="brand"
      href="#home"
      aria-label="Ramcharan Maram home"
      onPointerMove={steer}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerEnter={sweep}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) sweep(e);
      }}
      onClick={sweep}
    >
      <Mark />
    </a>
  );
}
